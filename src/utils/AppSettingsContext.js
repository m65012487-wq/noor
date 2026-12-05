import React, { createContext, useContext, useEffect, useState } from 'react';
import { loadJSON, saveJSON } from './helpers';
import { useLang } from '../i18n/LanguageContext';
import { syncEveningAzkar } from './azkarReminder';
import { publishStreak } from './widgetBridge';

const AppSettingsContext = createContext(null);

const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// Default per-prayer reminder config: minutes before (0 = at time), enabled.
function defaultReminders() {
  const r = {};
  PRAYERS.forEach((p) => { r[p] = { minutesBefore: 0, enabled: true }; });
  return r;
}

export function AppSettingsProvider({ children }) {
  const { t } = useLang();
  const [adhanSound, setAdhanSound] = useState('alafasy');
  const [notifSound, setNotifSound] = useState('chime');
  const [adhanNotifSound, setAdhanNotifSound] = useState('bell');
  const [hijriOffset, setHijriOffset] = useState(-1);
  // Пятница: праздничный вид включён сразу, напоминание о суре аль-Кахф — по желанию.
  const [festiveFriday, setFestiveFriday] = useState(true);
  const [kahfReminder, setKahfReminder] = useState(false);
  const [azkarReminder, setAzkarReminder] = useState(false);
  const [azkarReminderReady, setAzkarReminderReady] = useState(null);
  const [reminders, setReminders] = useState(defaultReminders());
  const [dailyGoal, setDailyGoal] = useState(5);
  const [calcMethod, setCalcMethod] = useState('mwl');
  const [apiSource, setApiSource] = useState('auto');
  // По умолчанию «Авто»: управление региона, а где его нет — метод страны.
  // Прежний выбор пользователя лежит в хранилище и это не затрагивает.
  const [timeSourceId, setTimeSourceId] = useState('auto');
  const [asrSchool, setAsrSchool] = useState('shafi');
  const [tune, setTune] = useState({ Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      setAdhanSound(await loadJSON('adhanSound', 'alafasy'));
      setReminders(await loadJSON('prayerReminders', defaultReminders()));
      const savedNotif = await loadJSON('notifSound', 'chime');
      setNotifSound(RETIRED_SOUNDS[savedNotif] || savedNotif);
      const savedAdhanNotif = await loadJSON('adhanNotifSound', 'bell');
      setAdhanNotifSound(RETIRED_SOUNDS[savedAdhanNotif] || savedAdhanNotif);
      setHijriOffset(await loadJSON('hijriOffset', -1));
      setFestiveFriday(await loadJSON('festiveFriday', true) !== false);
      setKahfReminder(await loadJSON('kahfReminder', false) === true);
      setAzkarReminder(await loadJSON('azkarReminder', false) === true);
      setDailyGoal(await loadJSON('dailyGoal', 5));
      setCalcMethod(await loadJSON('calcMethod', 'mwl'));
      setApiSource(await loadJSON('apiSource', 'auto'));
      // Источник больше не выбирается: всегда график управления по месту.
      // Сохранённый когда-то выбор (например, «Кавказ (ДУМ КБР)») не читаем.
      setAsrSchool(await loadJSON('asrSchool', 'shafi'));
      setTune(await loadJSON('prayerTune', { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 }));
      setReady(true);
    })();
  }, []);

  const azkarTitle = t('azkar_notif_title');
  const azkarBody = t('azkar_notif_body');
  useEffect(() => {
    if (!ready) return undefined;
    let active = true;
    syncEveningAzkar(azkarReminder, { title: azkarTitle, body: azkarBody }).then(ok => {
      if (active) setAzkarReminderReady(ok);
    });
    return () => { active = false; };
  }, [ready, azkarReminder, azkarTitle, azkarBody]);

  const toggleAzkarReminder = async enabled => {
    setAzkarReminderReady(null);
    setAzkarReminder(enabled);
    await saveJSON('azkarReminder', enabled);
  };
  const chooseAdhan = async (id) => { setAdhanSound(id); await saveJSON('adhanSound', id); };
  const chooseNotifSound = async (id) => { setNotifSound(id); await saveJSON('notifSound', id); };
  const chooseAdhanNotifSound = async (id) => { setAdhanNotifSound(id); await saveJSON('adhanNotifSound', id); };
  // Табличная хиджра расходится с объявленной датой на день-другой:
  // месяц начинают по наблюдению молодого месяца, а не по арифметике.
  // По умолчанию −1: на 7 сентября 2026 ДУМ КБР объявил 25 раби аль-авваль,
  // а таблица даёт 26. Одна опорная точка — не закон, поэтому поправка
  // вынесена в настройки.
  const chooseHijriOffset = async (v) => { setHijriOffset(v); await saveJSON('hijriOffset', v); };
  const toggleFestiveFriday = async (v) => { setFestiveFriday(v); await saveJSON('festiveFriday', v); };
  const toggleKahfReminder = async (v) => { setKahfReminder(v); await saveJSON('kahfReminder', v); };
  const chooseCalcMethod = async (id) => { setCalcMethod(id); await saveJSON('calcMethod', id); };
  const chooseApiSource = async (id) => { setApiSource(id); await saveJSON('apiSource', id); };
  const chooseTimeSource = async (id) => { setTimeSourceId(id); await saveJSON('timeSourceId', id); };
  const chooseAsrSchool = async (id) => { setAsrSchool(id); await saveJSON('asrSchool', id); };
  const setTuneFor = async (prayer, minutes) => {
    const next = { ...tune, [prayer]: minutes };
    setTune(next); await saveJSON('prayerTune', next);
  };
  // Сброс одним действием: пять вызовов setTuneFor подряд писали бы каждый
  // в копию состояния до сброса, и обнулился бы только последний.
  const resetTune = async () => {
    const next = { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 };
    setTune(next); await saveJSON('prayerTune', next);
  };
  const setReminder = async (prayer, cfg) => {
    const next = { ...reminders, [prayer]: { ...reminders[prayer], ...cfg } };
    setReminders(next);
    await saveJSON('prayerReminders', next);
  };
  // Новая цель сразу уходит в виджет ударного режима.
  const chooseGoal = async (g) => { setDailyGoal(g); await saveJSON('dailyGoal', g); publishStreak(); };

  if (!ready) return null;

  return (
    <AppSettingsContext.Provider
      value={{ adhanSound, chooseAdhan, notifSound, chooseNotifSound,
        adhanNotifSound, chooseAdhanNotifSound,
        hijriOffset, chooseHijriOffset,
        festiveFriday, toggleFestiveFriday, kahfReminder, toggleKahfReminder,
        azkarReminder, toggleAzkarReminder, azkarReminderReady,
        reminders, setReminder, dailyGoal, chooseGoal,
        calcMethod, chooseCalcMethod, apiSource, chooseApiSource,
        timeSourceId, chooseTimeSource, asrSchool, chooseAsrSchool,
        tune, setTuneFor, resetTune, PRAYERS }}>
      {children}
    </AppSettingsContext.Provider>
  );
}

export const useAppSettings = () => useContext(AppSettingsContext);

// Звуки уведомлений. Список один, а выбор из него — два: напоминание перед
// намазом и само наступление времени звучат по-разному, но набор у них общий.
// Отдельный короткий список для момента намаза оказался лишней сущностью.
//
// В уведомление iOS пускает только файл из бандла не длиннее тридцати секунд
// и только в несжатом виде. Записи азанов лежат в сети и идут минутами,
// поэтому азан звучит в приложении, а не в уведомлении.
export const NOTIF_SOUNDS = [
  { id: 'default', label_en: 'System', label_tr: 'Sistem', label_id: 'Sistem', label_fr: 'Système', label_de: 'System', label_es: 'Sistema',  label_ru: 'Системный',   file: undefined },
  { id: 'chime',   label_en: 'Chime', label_tr: 'Çan sesi', label_id: 'Denting', label_fr: 'Carillon', label_de: 'Glockenspiel', label_es: 'Campanilla',   label_ru: 'Колокольчик', file: 'chime.wav' },
  { id: 'bell',    label_en: 'Bell', label_tr: 'Çan', label_id: 'Lonceng', label_fr: 'Cloche', label_de: 'Glocke', label_es: 'Campana',    label_ru: 'Колокол',     file: 'bell.wav' },
  { id: 'soft',    label_en: 'Soft', label_tr: 'Yumuşak', label_id: 'Lembut', label_fr: 'Doux', label_de: 'Sanft', label_es: 'Suave',    label_ru: 'Тихий',       file: 'soft.wav' },
  // Запись с Pixabay (Pixabay Content License, без указания автора), см.
  // assets/sounds/SOURCES.md: переведена в WAV, громкость выровнена до −1 дБ.
  { id: 'thunderBig', label_en: 'Thunder', label_tr: 'Gök gürültüsü', label_id: 'Guntur', label_fr: 'Tonnerre', label_de: 'Donner', label_es: 'Trueno', label_ru: 'Гром', file: 'thunder_big.wav' },
];

// Убранные варианты грома сводятся к оставшемуся, а не к системному звуку.
export const RETIRED_SOUNDS = { thunder: 'thunderBig', thunderClap: 'thunderBig', thunderStrike: 'thunderBig' };

// Файлы для прослушивания в настройках. Уведомление берёт звук по имени из
// бандла, а плееру нужен сам ресурс — отсюда вторая таблица.
export const SOUND_ASSETS = {
  chime: require('../../assets/sounds/chime.wav'),
  bell: require('../../assets/sounds/bell.wav'),
  soft: require('../../assets/sounds/soft.wav'),
  thunderBig: require('../../assets/sounds/thunder_big.wav'),
};

export function notifSoundFile(id) {
  return NOTIF_SOUNDS.find((x) => x.id === id)?.file;
}

export const adhanNotifSoundFile = notifSoundFile;
