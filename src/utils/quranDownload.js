// Download whole-Quran editions for offline use.
// Stored in AsyncStorage under 'qdl:<editionId>' as a {surah:{ayah:text}} map.
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE = 'https://api.alquran.cloud/v1';

async function editionData(path, controller = new AbortController()) {
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(BASE + path, { signal: controller.signal });
    if (!res.ok) throw new Error('Edition request failed');
    return (await res.json()).data;
  } finally { clearTimeout(timer); }
}

export async function isTranslationDownloaded(editionId) {
  try { return (await AsyncStorage.getItem(`qdl:${editionId}`)) != null; }
  catch { return false; }
}

// Fetch the entire edition (all 6236 ayahs) in one request, store compactly.
export async function downloadTranslation(editionId) {
  try {
    let surahs;
    try {
      surahs = (await editionData('/quran/' + editionId)).surahs;
    } catch {
      surahs = [];
      for (let i = 1; i <= 114; i++) surahs.push(await editionData('/surah/' + i + '/' + editionId));
    }
    const map = {};
    surahs.forEach((s) => {
      map[s.number] = {};
      s.ayahs.forEach((a) => { map[s.number][a.numberInSurah] = a.text; });
    });
    if (surahs.length !== 114 || surahs.reduce((n, s) => n + s.ayahs.length, 0) !== 6236) return false;
    await AsyncStorage.setItem(`qdl:${editionId}`, JSON.stringify(map));
    return true;
  } catch { return false; }
}

export async function getDownloaded(editionId) {
  try {
    const raw = await AsyncStorage.getItem(`qdl:${editionId}`);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export async function removeDownload(editionId) {
  try { await AsyncStorage.removeItem(`qdl:${editionId}`); } catch {}
}

// Get a single ayah from a downloaded edition (or null if not downloaded).
export async function getDownloadedAyah(editionId, surah, ayah) {
  const map = await getDownloaded(editionId);
  if (!map) return null;
  return map[surah]?.[ayah] ?? null;
}

// Храним относительные имена. Путь к контейнеру iOS меняется при обновлении.
function directory(fs, id) {
  if (!fs.documentDirectory || !/^[a-z0-9._-]+$/i.test(id)) throw new Error('Invalid reciter');
  return fs.documentDirectory + 'noor-audio-' + id + '/';
}

export async function isReciterDownloaded(id) {
  return (await AsyncStorage.getItem('audioComplete:' + id)) === '1';
}

export async function localAudioMap(id, surah) {
  const fs = require('expo-file-system/legacy');
  const root = directory(fs, id);
  const count = require('./quranLocal').getSurahListLocal()[surah - 1]?.numberOfAyahs;
  try {
    const names = new Set(await fs.readDirectoryAsync(root + surah + '/'));
    const map = {};
    for (let i = 1; i <= count; i++) {
      if (!names.has(i + '.mp3')) return null;
      map[i] = root + surah + '/' + i + '.mp3';
    }
    return count ? map : null;
  } catch { return null; }
}

const jobs = new Map();
export function cancelReciter(id) {
  const job = jobs.get(id);
  if (job) { job.cancelled = true; job.controller?.abort(); }
}

export async function downloadReciter(id, onProgress) {
  if (jobs.has(id)) return false;
  const job = { cancelled: false };
  jobs.set(id, job);
  try {
    const fs = require('expo-file-system/legacy');
    const root = directory(fs, id);
    const list = require('./quranLocal').getSurahListLocal();
    let done = 0;
    for (const { number, numberOfAyahs } of list) {
      if (job.cancelled) return null;
      const folder = root + number + '/';
      await fs.makeDirectoryAsync(folder, { intermediates: true });
      const names = new Set(await fs.readDirectoryAsync(folder));
      if (Array.from({ length: numberOfAyahs }, (_, i) => names.has((i + 1) + '.mp3')).every(Boolean)) {
        done += numberOfAyahs;
        onProgress?.(Math.floor(done * 100 / 6236));
        continue;
      }
      job.controller = new AbortController();
      const s = await editionData('/surah/' + number + '/' + id, job.controller);
      if (s.number !== number || s.ayahs.length !== numberOfAyahs) return false;
      for (let i = 0; i < s.ayahs.length; i += 4) {
        if (job.cancelled) return null;
        const batch = s.ayahs.slice(i, i + 4);
        const results = await Promise.allSettled(batch.map(async (a, j) => {
          const name = (i + j + 1) + '.mp3';
          if (names.has(name)) return;
          if (a.numberInSurah !== i + j + 1 || !a.audio) throw new Error('Missing audio');
          const file = folder + name;
          const part = file + '.part';
          await fs.deleteAsync(part, { idempotent: true });
          const response = await fs.downloadAsync(a.audio.replace(/^http:/, 'https:'), part);
          if (response.status !== 200 || !(await fs.getInfoAsync(part)).size) throw new Error('Audio download failed');
          await fs.moveAsync({ from: part, to: file });
        }));
        if (results.some(r => r.status === 'rejected')) return false;
        done += batch.length;
        onProgress?.(Math.floor(done * 100 / 6236));
      }
    }
    if (done !== 6236) return false;
    await AsyncStorage.setItem('audioComplete:' + id, '1');
    return true;
  } catch { return job.cancelled ? null : false; }
  finally { jobs.delete(id); }
}

export async function removeReciter(id) {
  const fs = require('expo-file-system/legacy');
  await fs.deleteAsync(directory(fs, id), { idempotent: true });
  await AsyncStorage.multiRemove(['audioComplete:' + id, 'qdlrec:' + id]);
}
