import AsyncStorage from '@react-native-async-storage/async-storage';
import { getPrayerTimes2 } from './prayerSource';
import { tablesVersion } from './officialTables';
import { localDateKey, atTime, prayerMoment } from './calendarDate';

export const PRAYER_ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
// Момент намаза в строке дня (с учётом Фаджра до полуночи и Иши после неё):
// живёт в calendarDate.js, чтобы его брал и будильник, не таща за собой расчёт.
export { prayerMoment };
const pending = new Map();
export function scheduleIdentity({ lat, lng, region, country, sourceId, school, tune }) {
  const identity = [lat, lng, sourceId, school, tune || {}, Intl.DateTimeFormat().resolvedOptions().timeZone];
  // Официальный график есть у источников «ДУМ КБР» и «Авто»: регион и страна
  // места решают, какое управление и какая таблица применимы, а версия
  // графиков нужна, чтобы день, сохранённый до новой или исправленной таблицы,
  // не остался посчитанным по-старому. У остальных источников ключ прежний.
  if (sourceId === 'russia' || sourceId === 'auto') identity.push(region || '', country || '', tablesVersion());
  return JSON.stringify(identity);
}

// All consumers share the same dated snapshot, including any offline fallback.
export function getPrayerDay(options, date = new Date()) {
  const key = 'prayerDay:v2:' + scheduleIdentity(options) + ':' + localDateKey(date);
  if (pending.has(key)) return pending.get(key);
  const task = loadDay(key, options, date).finally(() => pending.delete(key));
  pending.set(key, task);
  return task;
}
// День, посчитанный запасным способом без сети, хранится недолго: как только
// источник снова отвечает, его время заменяет приближённое. Иначе один офлайн-
// запуск оставлял запасной расчёт и плашку «нет связи» на все 9 дней окна.
export const FALLBACK_RETRY_MS = 30 * 60000;
async function loadDay(key, options, date) {
  let cached;
  try { cached = JSON.parse(await AsyncStorage.getItem(key)); } catch {}
  const staleFallback = cached?.offlineFallback && !(Date.now() - (cached.savedAt || 0) < FALLBACK_RETRY_MS);
  if (cached && !staleFallback) return cached;
  let offlineFallback = false;
  let raw;
  try {
    raw = await getPrayerTimes2({ ...options, date, onFallback: () => { offlineFallback = true; } });
  } catch (e) {
    // Повторная попытка не удалась совсем — прежний запасной расчёт лучше ошибки.
    if (cached) return cached;
    throw e;
  }
  const dateKey = localDateKey(date);
  const timings = Object.fromEntries(PRAYER_ORDER.map(name => {
    const time = raw[name]?.match(/^\d{2}:\d{2}/)?.[0];
    if (!atTime(dateKey, time)) throw new Error('Invalid prayer time: ' + name);
    return [name, time];
  }));
  const result = { date: dateKey, timings, sourceId: options.sourceId, offlineFallback,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone };
  if (offlineFallback) result.savedAt = Date.now();
  try { await AsyncStorage.setItem(key, JSON.stringify(result)); } catch {}
  return result;
}
export async function getPrayerWindow(options) {
  const dates = Array.from({ length: 9 }, (_, i) => {
    const date = new Date(); date.setDate(date.getDate() + i - 1); date.setHours(12, 0, 0, 0); return date;
  });
  const days = [];
  for (let i = 0; i < dates.length; i += 3) days.push(...await Promise.all(dates.slice(i, i + 3).map(d => getPrayerDay(options, d))));
  return days;
}
export function prayerEvents(days, now = new Date()) {
  const events = days.flatMap(day => PRAYER_ORDER.filter(name => name !== 'Sunrise').map(name => ({
    name, time: day.timings[name], date: prayerMoment(day, name),
  }))).filter(e => e.date).sort((a, b) => a.date - b.date);
  const upcoming = events.filter(e => e.date > now);
  const previous = events.filter(e => e.date <= now).pop();
  const next = upcoming[0];
  return { next, afterNext: upcoming[1], progress: previous && next ? Math.max(0, Math.min(1, (now - previous.date) / (next.date - previous.date))) : 0 };
}
