import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import NoorAlarm, { alarmKitSupported } from '../../modules/noor-alarm';
import { ensurePermission } from './prayerNotifications';
import { loadJSON, saveJSON } from './helpers';
import { localDateKey, prayerMoment } from './calendarDate';

// Будильник на Фаджр на ближайшие утра: с Фаджра через выбранный интервал
// и последний звонок за 15 минут до восхода, пока человек не отметит в
// приложении «Я проснулся». Свайп или кнопка на экране будильника гасят только
// текущий звонок — iOS не даёт запретить их, поэтому цепочка просто идёт дальше.
//
// На iOS 26 это настоящие системные будильники (AlarmKit, модуль noor-alarm):
// звенят в беззвучном режиме и в фокусе «Сон». На старых iOS или без
// разрешения на будильники — уведомления: они такими правами не обладают, и
// мест для них меньше (см. NOTIF_FIRST_RINGS).

const TAG = 'fajr-alarm';
const KIT_IDS = 'fajrAlarmKitIds';
const SOUND = 'alarm.wav';

export async function getFajrAlarmSettings() {
  return { enabled: await loadJSON('fajrAlarmEnabled', false), interval: await loadJSON('fajrAlarmInterval', 5) };
}
export async function setFajrAlarmEnabled(value) { await saveJSON('fajrAlarmEnabled', value); }
export async function setFajrAlarmInterval(value) { await saveJSON('fajrAlarmInterval', value); }

async function cancelKit(filter = () => true) {
  if (!alarmKitSupported()) return;
  const saved = await loadJSON(KIT_IDS, []);
  const drop = saved.filter(filter);
  try { NoorAlarm.cancel(drop.map(a => a.id)); } catch { /* будильник уже прозвенел */ }
  await saveJSON(KIT_IDS, saved.filter(a => !drop.includes(a)));
}

export async function cancelFajrAlarm() {
  const all = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
  await Promise.allSettled(all.filter(n => n.content?.data?.tag === TAG).map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
  await cancelKit();
  // Будильники Noor в AlarmKit — только эти, поэтому снимаем и потерянные
  // (например, после переустановки, когда список id не сохранился).
  if (alarmKitSupported()) { try { NoorAlarm.cancelAll(); } catch { /* нечего снимать */ } }
}

// Что вышло при последнем планировании — для разбора, если будильник не придёт:
// сколько сигналов стоит, когда ближайший и почему нет ни одного.
const STATUS_KEY = 'fajrAlarmStatus';
async function saveStatus(status) { await saveJSON(STATUS_KEY, { ...status, at: Date.now() }); }
export function nextFajrRing(status, now = Date.now()) {
  return status?.rings?.find(([time]) => time > now) ?? [];
}
export async function getFajrAlarmStatus() { return loadJSON(STATUS_KEY, null); }

// Есть ли разрешение на системные будильники. Первый вызов показывает запрос iOS.
async function kitAuthorized() {
  return alarmKitSupported() && (await NoorAlarm.authorize()) === 'authorized';
}

// «Срочный» уровень пробивает фокус «Сон», но требует права от Apple. Если
// приложение переподписано без него, iOS отвергает такое уведомление целиком —
// тогда ставим обычное: пусть лучше придёт без привилегий, чем не придёт совсем.
async function scheduleNotification(content, date) {
  try {
    await Notifications.scheduleNotificationAsync({ content: { ...content, interruptionLevel: 'timeSensitive' },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date } });
    return 'timeSensitive';
  } catch {
    await Notifications.scheduleNotificationAsync({ content, trigger: { type: SchedulableTriggerInputTypes.DATE, date } });
    return 'active';
  }
}

// Последний звонок — за 15 минут до восхода: ещё успеть совершить намаз.
export const LAST_CALL_MIN = 15;
// Системных будильников на утро — не больше этого (интервал 3 мин на долгом окне).
const KIT_MAX_PER_MORNING = 30;
// Уведомлениям iOS даёт 64 места на приложение, 48 из них — напоминания о
// намазе. Поэтому без AlarmKit на утро ставятся первые четыре звонка и
// последний: 3 утра × 5 = 15 мест.
const NOTIF_FIRST_RINGS = 4;

// Моменты звонков одного утра: с Фаджра через интервал до последнего звонка
// (восход − 15 мин) и сам последний звонок. Если окно короче 15 минут
// (высокие широты), остаётся один звонок в момент Фаджра.
export function ringTimes(window, interval, kit) {
  const step = Math.max(1, interval) * 60000;
  const last = Math.max(window.from, window.to - LAST_CALL_MIN * 60000);
  const times = [];
  const limit = kit ? KIT_MAX_PER_MORNING - 1 : NOTIF_FIRST_RINGS;
  // Звонок ближе минуты к последнему не ставим: он слился бы с ним.
  for (let t = window.from; t < last - 60000 && times.length < limit; t += step) times.push(t);
  times.push(last);
  return times;
}

// Ограничение для будильника, не для расчёта молитв. Ошибочные 12:00
// или 22:00 при восходе в 07:30 иначе переносятся на предыдущие сутки.
// Оставляем короткие переходы через полночь в северных графиках.
export function validFajrWindow({ from, to }) {
  return Number.isFinite(from) && Number.isFinite(to) && to > from
    && to - from <= 6 * 3600000 && new Date(to).getHours() < 12;
}

function alarmTitle(title, time) {
  const d = new Date(time);
  const two = n => String(n).padStart(2, '0');
  return title + ' · ' + two(d.getDate()) + '.' + two(d.getMonth() + 1)
    + ' ' + two(d.getHours()) + ':' + two(d.getMinutes());
}

export async function scheduleFajrDays(days, labels) {
  const settings = await getFajrAlarmSettings();
  if (!settings.enabled) {
    await cancelFajrAlarm();
    await saveStatus({ count: 0, reason: 'off' });
    return 0;
  }
  let kit = false;
  let snapshot;
  let error = null;
  try {
    if (await kitAuthorized()) {
      if (typeof NoorAlarm.fixedTimes === 'function') {
        snapshot = NoorAlarm.fixedTimes() ?? null;
      } else {
        // Совместимость с версией модуля, у которой доступны только count/cancel.
        // Сверяем локальный реестр с числом системных звонков. Старые записи
        // без времени заменяем однократно после проверки нового графика.
        const saved = await loadJSON(KIT_IDS, []);
        const pending = saved.filter(a => a.time > Date.now());
        if (saved.every(a => Number.isFinite(a.time)) && NoorAlarm.count() === pending.length) {
          snapshot = Object.fromEntries(pending.map(a => [a.id, a.time]));
        }
      }
      if (snapshot !== undefined && (!snapshot || typeof snapshot !== 'object')) throw new Error('AlarmKit unavailable');
      kit = true;
    }
  } catch (e) {
    // Не удалять системные звонки при сбое чтения. Резервируем уведомления.
    error = String(e?.message || e);
  }
  const now = Date.now();
  const awakeDate = await loadJSON('fajrAwakeDate', null);
  // Окно начинается с момента Фаджра, а не с его часов на дате строки: в графике
  // высоких широт Фаджр строки D бывает записан как 23:54, то есть вечером D−1.
  // date при этом остаётся датой строки — по ней отмечается «я проснулся».
  const candidates = days.map(day => ({ date: day.date,
    from: prayerMoment(day, 'Fajr')?.getTime(),
    to: prayerMoment(day, 'Sunrise')?.getTime(),
  })).filter(w => w.to > now && w.date !== awakeDate)
    .sort((a, b) => a.from - b.from);
  const windows = candidates.filter(validFajrWindow);
  const invalid = candidates.length !== windows.length;
  const upcoming = windows.filter(w => Math.max(w.from, w.to - LAST_CALL_MIN * 60000) > now)
    .slice(0, kit ? 7 : 3);
  // При неполном графике не уничтожаем ранее поставленные сигналы.
  if (!upcoming.length) {
    await saveStatus({ count: 0, reason: invalid ? 'error' : 'none' });
    return 0;
  }
  const plan = upcoming.flatMap((w, index) => {
    const times = ringTimes(w, settings.interval, kit).filter(time => time > now);
    // В первую очередь защищаем начало каждого утра, затем последний
    // звонок. Частые повторы нужны прежде всего на ближайшие три утра.
    return times.map((time, i) => ({
      time, day: w.date, last: i === times.length - 1,
      priority: i === 0 ? 0 : i === times.length - 1 ? 1 : 2,
      backup: index < 3 && (i < NOTIF_FIRST_RINGS || i === times.length - 1),
    })).filter(r => index < 3 || r.priority < 2);
  }).sort((a, b) => a.priority - b.priority || a.time - b.time);

  const scheduled = new Map();
  if (kit) {
    // Читаем фактическое состояние iOS. Ошибка чтения не равна пустому списку.

    if (snapshot === undefined) {
      if (typeof NoorAlarm.fixedTimes === 'function') throw new Error('Empty AlarmKit response');
      NoorAlarm.cancelAll();
      snapshot = {};
    }
    const wanted = new Map(plan.map(r => [r.time, r.day]));
    const ids = [];
    const obsolete = [];
    for (const [id, time] of Object.entries(snapshot)) {
      const day = wanted.get(time);
      if (day && !scheduled.has(time)) {
        ids.push({ id, day, time });
        scheduled.set(time, 'alarmkit');
      } else if (time > now) obsolete.push(id);
      else {
        // При открытии Noor не гасим уже звучащий звонок.
        const current = windows.find(w => w.from <= time && now < w.to);
        if (current) ids.push({ id, day: current.date, time });
        else obsolete.push(id);
      }
    }
    if (obsolete.length) {
      try { NoorAlarm.cancel(obsolete); } catch (e) { error = String(e?.message || e); }
    }
    for (const { time, day, last } of plan) {
      if (scheduled.has(time) || time <= Date.now()) continue;
      try {
        const button = last ? labels.stop : (labels.snooze || labels.stop);
        const id = await NoorAlarm.schedule(time, alarmTitle(labels.title, time), button, SOUND);
        ids.push({ id, day, time });
        scheduled.set(time, 'alarmkit');
      } catch (e) { error = String(e?.message || e); }
    }
    await saveJSON(KIT_IDS, ids);
  }

  // Резервируем уведомления только для пропущенных сигналов, максимум 15.
  const backup = new Map(plan.filter(r => r.backup && !scheduled.has(r.time)).map(r => [r.time, r]));
  try {
    const permitted = !backup.size || await ensurePermission();
    const all = await Notifications.getAllScheduledNotificationsAsync();
    for (const n of [...all]) {
      const data = n.content?.data;
      if (data?.tag !== TAG) continue;
      if (permitted && backup.has(data.time) && backup.get(data.time).day === data.day) {
        scheduled.set(data.time, 'notification');
        backup.delete(data.time);
      } else await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
    if (backup.size && permitted) {
      for (const { time, day } of [...backup.values()].sort((a, b) => a.time - b.time)) {
        if (time <= Date.now()) continue;
        try {
          const level = await scheduleNotification({ title: alarmTitle(labels.title, time), body: labels.body, sound: SOUND,
            data: { tag: TAG, day, time } }, new Date(time));
          scheduled.set(time, level);
        } catch (e) { error = String(e?.message || e); }
      }
    }
  } catch (e) { error = String(e?.message || e); }
  const rings = [...scheduled].sort((a, b) => a[0] - b[0]);
  const next = rings[0]?.[0] ?? null;
  await saveJSON('fajrAlarmWindows', windows);
  await saveStatus({ count: scheduled.size, rings, next, level: scheduled.get(next) || null, error,
    partial: !!error || invalid || scheduled.size < plan.length || next !== plan[0]?.time,
    kitDenied: alarmKitSupported() && !kit,
    reason: scheduled.size ? null : (error || invalid ? 'error' : 'denied') });
  return scheduled.size;
}
// «Проснулся» помнится по дате строки окна, а не по календарной дате «сейчас»:
// окно строки D может начаться в 23:54 вечера D−1, и отметка, поставленная до
// полуночи, должна гасить именно его, а не вернуться баннером после неё.
export async function isInAlarmWindow() {
  const awakeDate = await loadJSON('fajrAwakeDate', null);
  const windows = await loadJSON('fajrAlarmWindows', []);
  return windows.some(w => w.date !== awakeDate && Date.now() >= w.from && Date.now() < w.to);
}
export async function markAwake() {
  const windows = await loadJSON('fajrAlarmWindows', []);
  const now = Date.now();
  const day = windows.find(w => now >= w.from && now < w.to)?.date || localDateKey();
  await saveJSON('fajrAwakeDate', day);
  const all = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
  await Promise.allSettled(all.filter(n => n.content?.data?.tag === TAG && n.content?.data?.day === day)
    .map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
  // Оставшиеся системные будильники этого утра больше не нужны.
  await cancelKit(a => a.day === day);
}
