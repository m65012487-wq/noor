import { azkarFor } from '../constants/azkar';

export const DHIKR = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللَّهِ', ru: 'Субханаллах', en: 'SubhanAllah', tr: 'Sübhanallah', lang_id: 'Subhanallah', fr: 'SubhanAllah', de: 'SubhanAllah', es: 'SubhanAllah', translation_ru: 'Пречист Аллах', translation_en: 'Glory be to Allah', translation_tr: 'Allah her eksiklikten münezzehtir', translation_id: 'Mahasuci Allah', translation_fr: 'Gloire à Allah', translation_de: 'Preis sei Allah', translation_es: 'Gloria a Allah', target: 33 },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', ru: 'Альхамдулиллях', en: 'Alhamdulillah', tr: 'Elhamdülillah', lang_id: 'Alhamdulillah', fr: 'Alhamdulillah', de: 'Alhamdulillah', es: 'Alhamdulillah', translation_ru: 'Хвала Аллаху', translation_en: 'Praise be to Allah', translation_tr: 'Hamd Allah’a mahsustur', translation_id: 'Segala puji bagi Allah', translation_fr: 'Louange à Allah', translation_de: 'Lob sei Allah', translation_es: 'Alabado sea Allah', target: 33 },
  { id: 'allahuakbar', arabic: 'اللَّهُ أَكْبَرُ', ru: 'Аллаху акбар', en: 'Allahu Akbar', tr: 'Allahu Ekber', lang_id: 'Allahu Akbar', fr: 'Allahu Akbar', de: 'Allahu Akbar', es: 'Allahu Akbar', translation_ru: 'Аллах превелик', translation_en: 'Allah is the greatest', translation_tr: 'Allah en büyüktür', translation_id: 'Allah Mahabesar', translation_fr: 'Allah est le plus grand', translation_de: 'Allah ist der Größte', translation_es: 'Allah es el más grande', target: 33 },
  // Дальше идут отдельные поминания: в последовательность по умолчанию они не
  // входят (см. DEFAULT_SEQUENCE), но их можно добавить в редакторе.
  { id: 'la_ilaha_illallah', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', ru: 'Ля иляха илляЛлах', en: 'La ilaha illallah', tr: 'La ilahe illallah', lang_id: 'La ilaha illallah', fr: 'La ilaha illallah', de: 'La ilaha illallah', es: 'La ilaha illallah', translation_ru: 'Нет божества, кроме Аллаха', translation_en: 'There is no god but Allah', translation_tr: 'Allah’tan başka ilah yoktur', translation_id: 'Tiada tuhan selain Allah', translation_fr: 'Il n’y a de divinité qu’Allah', translation_de: 'Es gibt keinen Gott außer Allah', translation_es: 'No hay más dios que Allah', target: 33 },
  { id: 'astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ', ru: 'Астагфируллах', en: 'Astaghfirullah', tr: 'Estağfirullah', lang_id: 'Astaghfirullah', fr: 'Astaghfirullah', de: 'Astaghfirullah', es: 'Astaghfirullah', translation_ru: 'Прошу прощения у Аллаха', translation_en: "I seek Allah's forgiveness", translation_tr: 'Allah’tan bağışlanma dilerim', translation_id: 'Aku memohon ampun kepada Allah', translation_fr: 'Je demande pardon à Allah', translation_de: 'Ich bitte Allah um Vergebung', translation_es: 'Pido perdón a Allah', target: 33 },
  { id: 'subhanallahi_wa_bihamdihi', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', ru: 'Субханаллахи ва бихамдихи', en: 'SubhanAllahi wa bihamdihi', tr: 'Sübhanallahi ve bihamdihi', lang_id: 'Subhanallahi wa bihamdihi', fr: 'SubhanAllahi wa bihamdihi', de: 'SubhanAllahi wa bihamdihi', es: 'SubhanAllahi wa bihamdihi', translation_ru: 'Пречист Аллах, и хвала Ему', translation_en: 'Glory and praise be to Allah', translation_tr: 'Allah eksiklikten münezzehtir, hamd O’nadır', translation_id: 'Mahasuci Allah dan segala puji bagi-Nya', translation_fr: 'Gloire et louange à Allah', translation_de: 'Preis und Lob sei Allah', translation_es: 'Gloria y alabanza a Allah', target: 33 },
  { id: 'subhanallahil_azim', arabic: 'سُبْحَانَ اللَّهِ الْعَظِيمِ', ru: 'Субханаллахиль-Азым', en: 'SubhanAllahil-Azim', tr: 'Sübhanallahil-Azim', lang_id: 'Subhanallahil Azhim', fr: 'SubhanAllahil-Azim', de: 'SubhanAllahil-Azim', es: 'SubhanAllahil-Azim', translation_ru: 'Пречист Аллах Великий', translation_en: 'Glory be to Allah the Magnificent', translation_tr: 'Yüce Allah her eksiklikten münezzehtir', translation_id: 'Mahasuci Allah Yang Maha Agung', translation_fr: 'Gloire à Allah, le Magnifique', translation_de: 'Preis sei Allah, dem Gewaltigen', translation_es: 'Gloria a Allah, el Magnífico', target: 33 },
  { id: 'la_hawla', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', ru: 'Ля хауля ва ля куввата илля билЛях', en: 'La hawla wa la quwwata illa billah', tr: 'La havle ve la kuvvete illa billah', lang_id: 'La haula wa la quwwata illa billah', fr: 'La hawla wa la quwwata illa billah', de: 'La hawla wa la quwwata illa billah', es: 'La hawla wa la quwwata illa billah', translation_ru: 'Нет мощи и силы, кроме как у Аллаха', translation_en: 'There is no power nor strength except with Allah', translation_tr: 'Güç ve kuvvet ancak Allah’ladır', translation_id: 'Tiada daya dan kekuatan kecuali dengan pertolongan Allah', translation_fr: 'Il n’y a de puissance ni de force qu’en Allah', translation_de: 'Es gibt keine Macht und keine Kraft außer bei Allah', translation_es: 'No hay poder ni fuerza sino en Allah', target: 33 },
  { id: 'salawat', arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', ru: 'Аллахумма салли аля Мухаммад', en: 'Allahumma salli ala Muhammad', tr: 'Allahümme salli ala Muhammed', lang_id: 'Allahumma shalli ala Muhammad', fr: 'Allahumma salli ala Muhammad', de: 'Allahumma salli ala Muhammad', es: 'Allahumma salli ala Muhammad', translation_ru: 'О Аллах, благослови Мухаммада', translation_en: 'O Allah, send blessings upon Muhammad', translation_tr: 'Allah’ım, Muhammed’e salât eyle', translation_id: 'Ya Allah, limpahkanlah shalawat kepada Muhammad', translation_fr: 'Ô Allah, prie sur Muhammad', translation_de: 'O Allah, sende Segen auf Muhammad herab', translation_es: 'Oh Allah, bendice a Muhammad', target: 33 },
  // Азкары после намаза (Муслим): просьба о прощении, слова о мире и завершающее
  // единобожие. Они стоят в списке рядом с остальными, а целиком собираются в набор
  // AZKAR_AFTER_PRAYER ниже.
  { id: 'allahumma_antas_salam', arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', ru: 'Аллахумма антас-саляму', en: 'Allahumma antas-salam', tr: 'Allahümme entesselam', lang_id: 'Allahumma antas-salam', fr: 'Allahumma antas-salam', de: 'Allahumma antas-salam', es: 'Allahumma antas-salam', full_ru: 'Аллахумма антас-саляму ва минкас-салям, табаракта йа зал-джаляли валь-икрам', full_en: 'Allahumma antas-salamu wa minkas-salam, tabarakta ya dhal-jalali wal-ikram', full_tr: 'Allahümme entesselâmü ve minkesselâm, tebarekte ya zel-celâli vel-ikram', full_id: 'Allahumma antas-salamu wa minkas-salam, tabarakta ya dzal-jalali wal-ikram', full_fr: 'Allahumma antas-salamu wa minkas-salam, tabarakta ya dhal-jalali wal-ikram', full_de: 'Allahumma antas-salamu wa minkas-salam, tabarakta ya dhal-jalali wal-ikram', full_es: 'Allahumma antas-salamu wa minkas-salam, tabarakta ya dhal-jalali wal-ikram', translation_ru: 'О Аллах, Ты — Мир, и от Тебя мир; благословенен Ты, о Обладатель величия и щедрости', translation_en: 'O Allah, You are Peace and from You comes peace; blessed are You, Owner of majesty and honour', translation_tr: 'Allah’ım, Sen selâmsın, selâm Sendendir; ey celâl ve ikram sahibi, Sen ne yücesin', translation_id: 'Ya Allah, Engkau adalah As-Salam dan dari-Mu datang keselamatan; Mahasuci Engkau, wahai Pemilik keagungan dan kemuliaan', translation_fr: 'Ô Allah, Tu es la Paix et de Toi vient la paix ; béni sois-Tu, Maître de la majesté et de la générosité', translation_de: 'O Allah, Du bist der Friede, und von Dir kommt der Friede; gesegnet bist Du, Herr der Erhabenheit und Ehre', translation_es: 'Oh Allah, Tú eres la Paz y de Ti proviene la paz; bendito eres, Dueño de la majestad y el honor', target: 1 },
  { id: 'la_ilaha_wahdahu', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', ru: 'Ля иляха илляЛлаху вахдаху', en: 'La ilaha illallahu wahdahu', tr: 'La ilahe illallahu vahdehu', lang_id: 'La ilaha illallahu wahdahu', fr: 'La ilaha illallahu wahdahu', de: 'La ilaha illallahu wahdahu', es: 'La ilaha illallahu wahdahu', full_ru: 'Ля иляха илляЛлаху вахдаху ля шарика лях, ляхуль-мульку ва ляхуль-хамду ва хува ‘аля кулли шай’ин кадир', full_en: "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir", full_tr: 'La ilahe illallahu vahdehu la şerike leh, lehül-mülkü ve lehül-hamdü ve hüve ala külli şey’in kadir', full_id: 'La ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu wa huwa ala kulli syai’in qadir', full_fr: "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir", full_de: "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir", full_es: "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir", translation_ru: 'Нет божества, кроме Аллаха, Единого, у Которого нет сотоварища; Ему принадлежит власть и хвала, и Он всё может', translation_en: 'There is no god but Allah alone, with no partner; His is the dominion and the praise, and He is able to do all things', translation_tr: 'Allah’tan başka ilah yoktur; O tektir, ortağı yoktur. Mülk O’nundur, hamd O’nadır ve O her şeye güç yetirendir', translation_id: 'Tiada tuhan selain Allah semata, tiada sekutu bagi-Nya; milik-Nya segala kerajaan dan bagi-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu', translation_fr: 'Il n’y a de divinité qu’Allah, seul, sans associé ; à Lui la royauté et la louange, et Il est capable de toute chose', translation_de: 'Es gibt keinen Gott außer Allah allein, ohne Teilhaber; Sein ist die Herrschaft und das Lob, und Er hat Macht über alle Dinge', translation_es: 'No hay más dios que Allah, único y sin asociado; suyo es el dominio y suya la alabanza, y Él tiene poder sobre todas las cosas', target: 1 },
  { id: 'hasbunallah', arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', ru: 'Хасбуна-Ллаху ва ни‘маль-вакиль', en: "Hasbunallahu wa ni'mal wakil", tr: 'Hasbünallahü ve ni’mel vekil', lang_id: 'Hasbunallahu wa ni’mal wakil', fr: "Hasbunallahu wa ni'mal wakil", de: "Hasbunallahu wa ni'mal wakil", es: "Hasbunallahu wa ni'mal wakil", translation_ru: 'Достаточно нам Аллаха, и Он — лучший Покровитель', translation_en: 'Allah is sufficient for us, and He is the best Disposer of affairs', translation_tr: 'Allah bize yeter, O ne güzel vekildir', translation_id: 'Cukuplah Allah bagi kami, dan Dia sebaik-baik pelindung', translation_fr: 'Allah nous suffit, et quel excellent garant', translation_de: 'Allah genügt uns, und Er ist der beste Sachwalter', translation_es: 'Allah nos basta, y Él es el mejor protector', target: 33 },
];
// «Последовательность» — шаги { id, target } по кругу; по умолчанию три первых
// поминания по 33. Задаётся явными id, а не длиной DHIKR: список поминаний
// растёт, а круг остаётся в 99. id — из DHIKR или `custom:<id>` своего поминания.
export const DEFAULT_SEQUENCE = [
  { id: 'subhanallah', target: 33 },
  { id: 'alhamdulillah', target: 33 },
  { id: 'allahuakbar', target: 33 },
];
export const SEQUENCE_MAX_STEPS = 12;
// Азкары после намаза по порядку: прощение трижды, слова о мире, тасбих
// 33 · 33 · 34 и завершающее единобожие. Набор можно выбрать в редакторе
// последовательности, а в окне после намаза — одним нажатием на подсказку.
export const AZKAR_AFTER_PRAYER = [
  { id: 'astaghfirullah', target: 3 },
  { id: 'allahumma_antas_salam', target: 1 },
  { id: 'subhanallah', target: 33 },
  { id: 'alhamdulillah', target: 33 },
  { id: 'allahuakbar', target: 34 },
  { id: 'la_ilaha_wahdahu', target: 1 },
];
// Пятничный набор: салават Пророку ﷺ и восславление Аллаха. Числа — предложение
// приложения, а не установленная норма: сунна говорит лишь «умножайте салават
// в пятницу», поэтому цифры можно поменять, собрав свою последовательность.
export const AZKAR_FRIDAY = [
  { id: 'salawat', target: 100 },
  { id: 'subhanallahi_wa_bihamdihi', target: 33 },
  { id: 'astaghfirullah', target: 33 },
];
// Готовые наборы — отдельные режимы счёта. Выбор набора не трогает свою
// последовательность человека: раньше «азкары одним нажатием» записывались
// поверх неё, и собранное вручную пропадало.
const dailyAzkarNames = {
  morning: { ru: 'Утренние азкары', en: 'Morning remembrances', tr: 'Sabah zikirleri', lang_id: 'Zikir pagi', fr: 'Invocations du matin', de: 'Morgendliches Gedenken', es: 'Invocaciones de la mañana' },
  evening: { ru: 'Вечерние азкары', en: 'Evening remembrances', tr: 'Akşam zikirleri', lang_id: 'Zikir petang', fr: 'Invocations du soir', de: 'Abendliches Gedenken', es: 'Invocaciones de la noche' },
};
const morningAzkar = azkarFor('morning');
const eveningAzkar = azkarFor('evening');
const dailyAzkarDefinitions = {
  azkar_morning_dua: morningAzkar[0],
  azkar_evening_dua: eveningAzkar[0],
  azkar_bismillah: morningAzkar[1],
};
const dailyAzkarSteps = period => {
  const entries = period === 'morning' ? morningAzkar : eveningAzkar;
  const ids = [`azkar_${period}_dua`, 'azkar_bismillah', 'subhanallahi_wa_bihamdihi'];
  return entries.map((entry, index) => ({ id: ids[index], target: entry.repetitions }));
};
export const dailyAzkarSetId = period => `set:azkar_${period}`;

export const SETS = [
  ...Object.entries(dailyAzkarNames).map(([period, names]) => ({
    id: dailyAzkarSetId(period), ...names, steps: dailyAzkarSteps(period),
  })),
  { id: 'set:after_prayer', ru: 'После намаза', en: 'After prayer', tr: 'Namaz sonrası', lang_id: 'Setelah shalat', fr: 'Après la prière', de: 'Nach dem Gebet', es: 'Después de la oración', steps: AZKAR_AFTER_PRAYER },
  { id: 'set:friday', ru: 'Пятница', en: 'Friday', tr: 'Cuma', lang_id: 'Jumat', fr: 'Vendredi', de: 'Freitag', es: 'Viernes', steps: AZKAR_FRIDAY },
];
const SET_IDS = new Set(SETS.map(s => s.id));
export function isSequenceMode(state) {
  return state.selectedDhikr === 'sequence' || SET_IDS.has(state.selectedDhikr);
}
export const SEQUENCE_MAX_TARGET = 999;
// Prototype coefficients are separate from the counter and artwork. Every dhikr
// is one unit of growth; the first `bonusTaps` of each day count `bonusMultiplier` times.
export const GROWTH = { bonusTaps: 33, bonusMultiplier: 2 };
// Азкары после намаза: в первые полчаса после любого из пяти намазов рост
// идёт в полтора раза быстрее. Это поощрение привычки, а не ограничение:
// вне окна дерево растёт как обычно.
export const AFTER_PRAYER = { minutes: 30, multiplier: 1.5 };

// 8 stages shared by every species; the silhouette is resolved by (species, stage index) in treeArt.js.
// Стадию задаёт только накопленный рост — сроков нет: 99 поминаний в день дают
// плоды примерно за 15 дней, 33 — за месяц, 300 — за неделю.
export const STAGES = [
  { requiredProgress: 0 },
  { requiredProgress: 40 },
  { requiredProgress: 160 },
  { requiredProgress: 360 },
  { requiredProgress: 640 },
  { requiredProgress: 1000 },
  { requiredProgress: 1450 },
  { requiredProgress: 2000 },
];
// Пятница поливает весь сад: часть каждого поминания достаётся и деревьям,
// которые сейчас не выбраны. Выбранное дерево растёт как обычно.
export const FRIDAY_WATERING = 0.1;
export const STAGE_NAMES = [
  { ru: 'Зерно', en: 'Seed', tr: 'Tohum', lang_id: 'Biji', fr: 'Graine', de: 'Samen', es: 'Semilla' },
  { ru: 'Росток', en: 'Sprout', tr: 'Filiz', lang_id: 'Tunas', fr: 'Pousse', de: 'Keimling', es: 'Brote' },
  { ru: 'Побег', en: 'Shoot', tr: 'Sürgün', lang_id: 'Pucuk', fr: 'Jeune pousse', de: 'Trieb', es: 'Retoño' },
  { ru: 'Саженец', en: 'Sapling', tr: 'Fidan', lang_id: 'Bibit', fr: 'Jeune plant', de: 'Setzling', es: 'Arbolito' },
  { ru: 'Молодое дерево', en: 'Young tree', tr: 'Genç ağaç', lang_id: 'Pohon muda', fr: 'Jeune arbre', de: 'Junger Baum', es: 'Árbol joven' },
  { ru: 'Крепкое дерево', en: 'Growing tree', tr: 'Güçlü ağaç', lang_id: 'Pohon kokoh', fr: 'Arbre robuste', de: 'Kräftiger Baum', es: 'Árbol fuerte' },
  { ru: 'Взрослое дерево', en: 'Mature tree', tr: 'Yetişkin ağaç', lang_id: 'Pohon dewasa', fr: 'Arbre adulte', de: 'Ausgewachsener Baum', es: 'Árbol adulto' },
  { ru: 'Плодоносящее', en: 'Fruiting', tr: 'Meyve veren', lang_id: 'Berbuah', fr: 'En fruits', de: 'Fruchttragend', es: 'Fructificando' },
];

// Each species has one garden slot. Sidr unlocks after three species are claimed.
export const SPECIES = [
  { id: 'olive', ru: 'Олива', en: 'Olive', tr: 'Zeytin', lang_id: 'Zaitun', fr: 'Olivier', de: 'Olivenbaum', es: 'Olivo', rarity: 'common', weight: 30 },
  { id: 'fig', ru: 'Инжир', en: 'Fig', tr: 'İncir', lang_id: 'Ara', fr: 'Figuier', de: 'Feigenbaum', es: 'Higuera', rarity: 'common', weight: 25 },
  { id: 'pomegranate', ru: 'Гранат', en: 'Pomegranate', tr: 'Nar', lang_id: 'Delima', fr: 'Grenadier', de: 'Granatapfelbaum', es: 'Granado', rarity: 'common', weight: 25 },
  { id: 'date_palm', ru: 'Финиковая пальма', en: 'Date palm', tr: 'Hurma ağacı', lang_id: 'Pohon kurma', fr: 'Palmier dattier', de: 'Dattelpalme', es: 'Palmera datilera', rarity: 'common', weight: 20 },
  { id: 'sidr', ru: 'Сидр', en: 'Lote tree', tr: 'Sidr ağacı', lang_id: 'Bidara (Sidr)', fr: 'Jujubier (sidr)', de: 'Sidrbaum', es: 'Azufaifo (sidr)', rarity: 'rare', weight: 6 },
  { id: 'apricot', ru: 'Абрикос', en: 'Apricot', tr: 'Kayısı', lang_id: 'Aprikot', fr: 'Abricotier', de: 'Aprikosenbaum', es: 'Albaricoquero', weight: 18 },
  { id: 'almond', ru: 'Миндаль', en: 'Almond', tr: 'Badem', lang_id: 'Badam', fr: 'Amandier', de: 'Mandelbaum', es: 'Almendro', weight: 18 },
  { id: 'mulberry', ru: 'Шелковица', en: 'Mulberry', tr: 'Dut', lang_id: 'Murbei', fr: 'Mûrier', de: 'Maulbeerbaum', es: 'Morera', weight: 14 },
  { id: 'spruce', ru: 'Ель', en: 'Spruce', tr: 'Ladin', lang_id: 'Cemara', fr: 'Épicéa', de: 'Fichte', es: 'Pícea', weight: 12 },
  { id: 'sequoia', ru: 'Секвойя', en: 'Sequoia', tr: 'Sekoya', lang_id: 'Sequoia', fr: 'Séquoia', de: 'Mammutbaum', es: 'Secuoya', weight: 10 },
];
const SPECIES_IDS = new Set(SPECIES.map(s => s.id));
const CONIFER_MATURITY = { ru: 'С шишками', en: 'Bearing cones', tr: 'Kozalaklı', lang_id: 'Berpolong',
  fr: 'Avec des cônes', de: 'Mit Zapfen', es: 'Con piñas' };

export function stageName(species, stage) {
  return (species === 'spruce' || species === 'sequoia') && stage === STAGES.length - 1
    ? CONIFER_MATURITY : STAGE_NAMES[stage];
}

function defaultSequence() {
  return DEFAULT_SEQUENCE.map(step => ({ ...step }));
}
export function initialState() {
  return {
    version: 3, selectedDhikr: 'sequence', currentDhikrIndex: 0, currentDhikrCount: 0,
    totalDhikrCount: 0, perDhikrCounts: {}, dailyDhikrCounts: {},
    lastActiveDate: null, activeDays: 0,
    hasSeenTasbihHint: false,
    trees: [{ id: 't1', species: 'olive', progress: 0, activeDays: 0, stage: 0, lastGrowDate: null, plantedOn: null, harvested: false }],
    activeTreeId: 't1',
    seeds: {},
    readingProtection: null,
    pendingDrops: [],
    circleLimit: true,
    customDhikr: [],
    sequence: defaultSequence(),
  };
}
function customDhikrById(state, id) {
  return (state.customDhikr || []).find(d => `custom:${d.id}` === id);
}
// Definition of one remembrance (built-in or custom) with the given target, or
// null when the id doesn't resolve. Shared by single mode and sequence steps.
function dhikrDefinition(state, id, target) {
  if (typeof id === 'string' && id.startsWith('custom:')) {
    const custom = customDhikrById(state, id);
    if (!custom) return null;
    return { id, arabic: custom.arabic || '', ru: custom.text, en: custom.text, lang_id: custom.text,
      translation_ru: custom.translation || '', translation_en: custom.translation || '', target };
  }
  const azkar = Object.hasOwn(dailyAzkarDefinitions, id) ? dailyAzkarDefinitions[id] : null;
  if (azkar) {
    return { id, arabic: azkar.arabic, ru: azkar.shortRu, en: azkar.shortEn,
      full_ru: azkar.translit_ru, full_en: azkar.translit_en,
      translation_ru: azkar.ru, translation_en: azkar.en, target };
  }
  const found = DHIKR.find(d => d.id === id);
  return found ? { ...found, target } : null;
}
// Resolved steps of the person's own sequence: each is what definition() would
// return for that single remembrance, but with the step's own target. Steps that
// no longer resolve are skipped; with none left the default three circles apply.
export function ownSequenceSteps(state) {
  const steps = (Array.isArray(state.sequence) ? state.sequence : [])
    .map(step => (step ? dhikrDefinition(state, step.id, step.target) : null)).filter(Boolean);
  return steps.length ? steps : DEFAULT_SEQUENCE.map(step => dhikrDefinition(state, step.id, step.target));
}
// Шаги того, что считается сейчас: выбранного набора или своей последовательности.
export function sequenceSteps(state) {
  const set = SETS.find(s => s.id === state.selectedDhikr);
  if (!set) return ownSequenceSteps(state);
  return set.steps.map(step => dhikrDefinition(state, step.id, step.target)).filter(Boolean);
}
// `free` (no fixed phrase) and `custom:<id>` (the user's own remembrances)
// share the same target rule as the single dhikr: 33 while
// `circleLimit` is on, unbounded (target: null) once it's off. `sequence`
// ignores circleLimit entirely — every step has its own target.
export function definition(state) {
  if (state.selectedDhikr === 'free') {
    return { id: 'free', arabic: '', ru: 'Свободный зикр', en: 'Free dhikr', tr: 'Serbest zikir', lang_id: 'Dzikir bebas', fr: 'Dhikr libre', de: 'Freier Dhikr', es: 'Dhikr libre',
      translation_ru: 'Любые поминания — просто считайте', translation_en: 'Any remembrance — just count', translation_tr: 'Herhangi bir zikir — yalnızca sayın', translation_id: 'Dzikir apa saja — cukup hitung', translation_fr: 'N’importe quel rappel — comptez simplement', translation_de: 'Beliebiges Gedenken — einfach zählen', translation_es: 'Cualquier recuerdo de Allah: solo cuente',
      target: state.circleLimit ? 33 : null };
  }
  if (!isSequenceMode(state)) {
    const single = dhikrDefinition(state, state.selectedDhikr, state.circleLimit ? 33 : null);
    if (single) return single;
  }
  // 'sequence' (and any unknown id) resolves through the sequence steps.
  const steps = sequenceSteps(state);
  return steps[state.currentDhikrIndex % steps.length];
}
export function advance(state) {
  const target = definition(state).target;
  if (target == null || state.currentDhikrCount < target) return state;
  return { ...state, currentDhikrCount: 0,
    currentDhikrIndex: isSequenceMode(state) ? (state.currentDhikrIndex + 1) % sequenceSteps(state).length : state.currentDhikrIndex };
}
export function selectDhikr(state, id) {
  const valid = id === 'sequence' || id === 'free' || SET_IDS.has(id) || DHIKR.some(d => d.id === id) || !!customDhikrById(state, id);
  if (!valid) return state;
  return { ...state, selectedDhikr: id, currentDhikrIndex: 0, currentDhikrCount: 0 };
}
export function setCircleLimit(state, value) {
  return { ...state, circleLimit: !!value };
}
function trimTo(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
export function addCustomDhikr(state, { text, arabic, translation } = {}) {
  const trimmedText = trimTo(text, 80);
  if (!trimmedText) return state;
  const entry = { id: `c${Date.now()}${Math.floor(Math.random() * 1000)}`, text: trimmedText,
    arabic: trimTo(arabic, 120), translation: trimTo(translation, 120) };
  return { ...state, customDhikr: [...(state.customDhikr || []), entry] };
}
// Cleans a list of steps: unknown ids are dropped, target is rounded and
// clamped to 1..SEQUENCE_MAX_TARGET (junk falls back to 33), the list is cut to
// SEQUENCE_MAX_STEPS; nothing left means DEFAULT_SEQUENCE. Custom ids are
// checked against `state.customDhikr`.
function cleanSequence(state, steps) {
  const out = [];
  for (const step of Array.isArray(steps) ? steps : []) {
    if (out.length >= SEQUENCE_MAX_STEPS) break;
    if (!step || typeof step.id !== 'string') continue;
    if (!DHIKR.some(d => d.id === step.id) && !customDhikrById(state, step.id)) continue;
    const raw = typeof step.target === 'number' && !Number.isNaN(step.target) ? Math.round(step.target) : 33;
    out.push({ id: step.id, target: Math.min(SEQUENCE_MAX_TARGET, Math.max(1, raw)) });
  }
  return out.length ? out : defaultSequence();
}
function sameSequence(a, b) {
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length
    && a.every((step, i) => step.id === b[i].id && step.target === b[i].target);
}
// The sequence's own counter restarts whenever its steps change: the old index
// and count could point past the new list or at another step's target.
function resetSequenceCounter(state) {
  return state.selectedDhikr === 'sequence' ? { ...state, currentDhikrIndex: 0, currentDhikrCount: 0 } : state;
}
export function setSequence(state, steps) {
  const sequence = cleanSequence(state, steps);
  if (sameSequence(sequence, state.sequence)) return state;
  return resetSequenceCounter({ ...state, sequence });
}
export function removeCustomDhikr(state, id) {
  const customDhikr = (state.customDhikr || []).filter(d => d.id !== id);
  if (customDhikr.length === (state.customDhikr || []).length) return state;
  let next = { ...state, customDhikr };
  if (state.selectedDhikr === `custom:${id}`) {
    next = { ...next, selectedDhikr: 'free', currentDhikrIndex: 0, currentDhikrCount: 0 };
  }
  const steps = Array.isArray(state.sequence) ? state.sequence : [];
  const kept = steps.filter(step => step?.id !== `custom:${id}`);
  if (kept.length !== steps.length) {
    next = resetSequenceCounter({ ...next, sequence: kept.length ? kept : defaultSequence() });
  }
  return next;
}
// Which haptic/visual reaction a completed tap deserves. `prev` is the state
// right before the tap, `next` is registerDhikr's result. Every completed
// circle is `'circle'`; the last step of the sequence (or, with the per-dhikr
// circle limit off, every 99th tap) is the stronger `'complete'`.
export function tapEvent(prev, next) {
  if (isSequenceMode(next)) {
    // registerDhikr has already moved on from a finished step, so the index in
    // `next` is the step that was just counted (not `prev`'s, which may be the old one).
    const steps = sequenceSteps(next);
    const index = next.currentDhikrIndex % steps.length;
    if (next.currentDhikrCount !== steps[index].target) return 'tap';
    return index === steps.length - 1 ? 'complete' : 'circle';
  }
  const target = definition(next).target;
  if (target != null) return next.currentDhikrCount === target ? 'circle' : 'tap';
  const count = next.currentDhikrCount;
  if (count > 0 && count % 33 === 0) return count % 99 === 0 ? 'complete' : 'circle';
  return 'tap';
}
// Month → meteorological season for the garden backdrop (device clock).
export function seasonAt(date = new Date()) {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}
// Growth for the day's first `count` remembrances: each is one unit, the first
// `bonusTaps` count `bonusMultiplier` times. No daily cap.
export function growthForCount(count, config = GROWTH) {
  return count + Math.min(count, config.bonusTaps) * (config.bonusMultiplier - 1);
}
// Returns the highest stage index whose threshold is met; stages must be sorted ascending.
export function chooseStage(progress, stages = STAGES) {
  let index = 0;
  for (let i = 0; i < stages.length; i += 1) {
    if (progress >= stages[i].requiredProgress) index = i;
  }
  return index;
}
export function activeTree(state) {
  return state.trees.find(t => t.id === state.activeTreeId) || null;
}
// Share (0..1) of the way to the next stage, by growth alone.
// The last stage is always 1.
export function growthRatio(tree, stages = STAGES) {
  const cur = stages[tree.stage];
  const next = stages[tree.stage + 1];
  if (!cur) return 0;
  if (!next) return 1;
  return Math.max(0, Math.min(1, (tree.progress - cur.requiredProgress) / Math.max(1, next.requiredProgress - cur.requiredProgress)));
}
export function isFruiting(tree) {
  return !!tree && tree.stage === STAGES.length - 1;
}
// Породы, у которых уже есть место: дерево или зерно, ждущее посадки.
function claimedSpecies(state) {
  const claimed = new Set(state.trees.map(t => t.species));
  for (const [species, count] of Object.entries(state.seeds || {})) if (count > 0) claimed.add(species);
  return claimed;
}
// Зерно от зрелого дерева — всегда новой породы: сад заполняется, а не
// разрастается. Сидр редкий — открывается, когда в саду уже три породы.
// Если все места заняты, зерна нет: сажать его было бы некуда.
function pickNewSpecies(state, rng) {
  const claimed = claimedSpecies(state);
  const fresh = SPECIES.filter(s => !claimed.has(s.id) && (s.id !== 'sidr' || claimed.size >= 3));
  if (!fresh.length) return null;
  const total = fresh.reduce((sum, s) => sum + s.weight, 0);
  let roll = rng() * total;
  for (const s of fresh) {
    roll -= s.weight;
    if (roll <= 0) return s.id;
  }
  return fresh[fresh.length - 1].id;
}
function growTree(tree, delta) {
  if (isFruiting(tree) && tree.harvested) return { tree, reachedMaturity: false };
  const finalStage = STAGES.length - 1;
  const progress = Math.max(tree.progress, Math.min(tree.progress + delta, STAGES[finalStage].requiredProgress));
  const stage = Math.max(tree.stage, chooseStage(progress));
  const first = stage === finalStage && !tree.harvested;
  const grown = { ...tree, progress, stage, harvested: tree.harvested || stage === finalStage };
  return { tree: grown, reachedMaturity: first };
}
// friday — идёт ли сейчас пятница (от магриба четверга до магриба пятницы;
// считает вызывающий, по графику намаза). afterPrayer — окно после намаза.
export function registerDhikr(previous, dateKey, { rng = Math.random, afterPrayer = false, friday = false } = {}) {
  const state = advance(previous);
  const dhikr = definition(state);
  const todayCount = state.dailyDhikrCounts[dateKey] || 0;
  const isFirstToday = todayCount === 0;
  const activeDays = state.activeDays + (isFirstToday ? 1 : 0);
  const totalDhikrCount = state.totalDhikrCount + 1;
  const delta = (growthForCount(todayCount + 1) - growthForCount(todayCount)) * (afterPrayer ? AFTER_PRAYER.multiplier : 1);

  let maturities = 0;
  const trees = state.trees.map(tree => {
    const active = tree.id === state.activeTreeId;
    if (!active && !friday) return tree;
    const { tree: grown, reachedMaturity } = growTree(tree, active ? delta : delta * FRIDAY_WATERING);
    if (reachedMaturity) maturities += 1;
    if (grown === tree) return tree;
    if (!active) return grown;
    const treeActiveDays = tree.activeDays + (tree.lastGrowDate !== dateKey ? 1 : 0);
    return { ...grown, activeDays: treeActiveDays, lastGrowDate: dateKey };
  });

  // A tree reaching maturity unlocks a new species. A previously complete garden
  // can also unlock a seed when an update adds species to the catalogue.
  let seeds = { ...state.seeds };
  const pendingDrops = [...state.pendingDrops];
  const legacyGardenFilled = ['olive', 'fig', 'pomegranate', 'date_palm', 'sidr']
    .every(species => trees.some(tree => tree.species === species && isFruiting(tree)));
  const needsSeed = legacyGardenFilled && !Object.values(seeds).some(Boolean) && trees.every(isFruiting);
  for (let i = 0; i < Math.max(maturities, Number(needsSeed)); i += 1) {
    const species = pickNewSpecies({ trees, seeds }, rng);
    if (!species) break;
    seeds = { ...seeds, [species]: 1 };
    pendingDrops.push({ species, reason: 'harvest' });
  }

  return { ...state, currentDhikrCount: state.currentDhikrCount + 1, totalDhikrCount,
    perDhikrCounts: { ...state.perDhikrCounts, [dhikr.id]: (state.perDhikrCounts[dhikr.id] || 0) + 1 },
    dailyDhikrCounts: { ...state.dailyDhikrCounts, [dateKey]: todayCount + 1 },
    lastActiveDate: dateKey, activeDays, trees, seeds, pendingDrops,
    hasSeenTasbihHint: state.hasSeenTasbihHint || totalDhikrCount >= 5 };
}
export function offerMatureTree(state, treeId, protection) {
  const day = protection?.day;
  const lastGoalDay = protection?.lastGoalDay;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '') || !/^\d{4}-\d{2}-\d{2}$/.test(lastGoalDay || '')
    || day <= lastGoalDay || state.readingProtection?.lastGoalDay === lastGoalDay) return state;
  const tree = state.trees.find(item => item.id === treeId);
  if (!isFruiting(tree)) return state;
  const trees = state.trees.filter(item => item.id !== treeId);
  return { ...state, trees, seeds: { ...state.seeds, [tree.species]: 1 },
    activeTreeId: state.activeTreeId === treeId ? (trees.find(item => !isFruiting(item)) ?? trees[0])?.id ?? null : state.activeTreeId,
    readingProtection: { day, lastGoalDay } };
}

function nextTreeId(trees) {
  let max = 0;
  for (const tree of trees) {
    const match = /^t(\d+)$/.exec(tree.id);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `t${max + 1}`;
}
// Зерно сажается на своё место и сразу становится выбранным деревом: новое
// дерево — то, за которым хочется ухаживать. Прежнее остаётся в саду как было.
export function plantSeed(state, species, dateKey = null) {
  if (!(state.seeds?.[species] > 0) || state.trees.some(t => t.species === species)) return state;
  const seeds = { ...state.seeds };
  delete seeds[species];
  const id = nextTreeId(state.trees);
  const tree = { id, species, progress: 0, activeDays: 0, stage: 0, lastGrowDate: null, plantedOn: dateKey, harvested: false };
  return { ...state, seeds, trees: [...state.trees, tree], activeTreeId: id };
}
// Ухаживать можно за любым деревом сада, переключение ничего не стоит.
export function setActiveTree(state, id) {
  if (!state.trees.some(t => t.id === id)) return state;
  return { ...state, activeTreeId: id };
}
export function ackDrop(state) {
  if (!state.pendingDrops.length) return state;
  return { ...state, pendingDrops: state.pendingDrops.slice(1) };
}
function sanitizeCustomDhikr(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (!item || typeof item.id !== 'string' || !item.id || seen.has(item.id)) continue;
    if (typeof item.text !== 'string' || !item.text.trim()) continue;
    seen.add(item.id);
    out.push({ id: item.id, text: item.text.trim().slice(0, 80),
      arabic: typeof item.arabic === 'string' ? item.arabic.trim().slice(0, 120) : '',
      translation: typeof item.translation === 'string' ? item.translation.trim().slice(0, 120) : '' });
  }
  return out;
}
// Validates circleLimit/customDhikr/sequence and, transitively, selectedDhikr
// (which may now point at 'free' or a 'custom:<id>' entry) before
// sanitizeCounters clamps currentDhikrCount against the resulting target.
function sanitizeModes(state, base) {
  const next = { ...state };
  next.circleLimit = typeof next.circleLimit === 'boolean' ? next.circleLimit : base.circleLimit;
  next.customDhikr = sanitizeCustomDhikr(next.customDhikr);
  next.sequence = cleanSequence(next, next.sequence);
  const validSelected = next.selectedDhikr === 'sequence' || next.selectedDhikr === 'free' || SET_IDS.has(next.selectedDhikr)
    || DHIKR.some(d => d.id === next.selectedDhikr) || !!customDhikrById(next, next.selectedDhikr);
  if (!validSelected) next.selectedDhikr = base.selectedDhikr;
  return next;
}
function sanitizeCounters(state, base) {
  const next = { ...state };
  for (const key of ['currentDhikrIndex', 'currentDhikrCount', 'totalDhikrCount', 'activeDays']) {
    if (!Number.isFinite(next[key]) || next[key] < 0) next[key] = base[key];
  }
  next.currentDhikrIndex = Math.floor(next.currentDhikrIndex) % sequenceSteps(next).length;
  const target = definition(next).target;
  next.currentDhikrCount = target == null ? Math.floor(next.currentDhikrCount) : Math.min(Math.floor(next.currentDhikrCount), target);
  for (const key of ['perDhikrCounts', 'dailyDhikrCounts']) {
    next[key] = Object.fromEntries(Object.entries(next[key] || {}).filter(([, value]) => Number.isSafeInteger(value) && value >= 0));
  }
  return next;
}
function sanitizeGarden(state, base) {
  const next = { ...state };
  const valid = Array.isArray(next.trees) ? next.trees.filter(t => t && SPECIES_IDS.has(t.species)
    && Number.isSafeInteger(t.stage) && t.stage >= 0 && t.stage < STAGES.length && typeof t.id === 'string' && t.id)
    .map(t => ({
      id: t.id, species: t.species,
      progress: Number.isFinite(t.progress) && t.progress >= 0 ? t.progress : 0,
      activeDays: Number.isSafeInteger(t.activeDays) && t.activeDays >= 0 ? t.activeDays : 0,
      stage: t.stage,
      lastGrowDate: typeof t.lastGrowDate === 'string' ? t.lastGrowDate : null,
      plantedOn: typeof t.plantedOn === 'string' ? t.plantedOn : null,
      harvested: !!t.harvested,
    })) : [];
  // Прежний сад мог держать несколько деревьев одной породы (роща, брошенные
  // на полпути). Теперь у породы одно место: остаётся самое выросшее дерево, а
  // рост остальных переходит к нему — забота не пропадает.
  const bySpecies = new Map();
  const renamed = new Map();
  for (const tree of valid) {
    const kept = bySpecies.get(tree.species);
    if (!kept) { bySpecies.set(tree.species, tree); continue; }
    const [main, extra] = tree.progress > kept.progress ? [tree, kept] : [kept, tree];
    const progress = main.progress + extra.progress;
    bySpecies.set(tree.species, { ...main, progress, activeDays: main.activeDays + extra.activeDays,
      stage: Math.max(main.stage, extra.stage, chooseStage(progress)),
      harvested: main.harvested || extra.harvested });
    renamed.set(extra.id, main.id);
  }
  // Сохраняем признак выдачи семени из прежних версий.
  const trees = [...bySpecies.values()];
  const protection = next.readingProtection;
  next.readingProtection = /^\d{4}-\d{2}-\d{2}$/.test(protection?.day || '')
    && /^\d{4}-\d{2}-\d{2}$/.test(protection?.lastGoalDay || '') && protection.day > protection.lastGoalDay
    ? { day: protection.day, lastGoalDay: protection.lastGoalDay } : null;
  const active = renamed.get(next.activeTreeId) || next.activeTreeId;
  // Зерно имеет смысл только для породы, у которой ещё нет места, и одно.
  const seeds = {};
  if (next.seeds && typeof next.seeds === 'object') {
    for (const [species, count] of Object.entries(next.seeds)) {
      if (SPECIES_IDS.has(species) && Number.isSafeInteger(count) && count > 0 && !bySpecies.has(species)) seeds[species] = 1;
    }
  }
  next.seeds = seeds;
  next.trees = trees.length || (next.readingProtection && Object.keys(seeds).length) ? trees : base.trees;
  next.activeTreeId = next.trees.some(t => t.id === active) ? active : next.trees[0]?.id ?? null;
  delete next.reserve;
  delete next.lastFridayGift;
  delete next.lastCircleDropDate;
  next.pendingDrops = Array.isArray(next.pendingDrops)
    ? next.pendingDrops.filter(d => d && SPECIES_IDS.has(d.species) && typeof d.reason === 'string'
      && (seeds[d.species] || !bySpecies.has(d.species))).map(d => ({ species: d.species, reason: d.reason }))
    : [];
  return next;
}
function migrateFromV1(raw, base) {
  const merged = { ...base, ...raw, version: 3 };
  const progress = Number.isFinite(raw.treeGrowthProgress) && raw.treeGrowthProgress >= 0 ? raw.treeGrowthProgress : 0;
  const activeDays = Number.isSafeInteger(raw.activeDays) && raw.activeDays >= 0 ? raw.activeDays : 0;
  const stage = chooseStage(progress);
  merged.trees = [{ id: 't1', species: 'olive', progress, activeDays, stage,
    lastGrowDate: typeof merged.lastActiveDate === 'string' ? merged.lastActiveDate : null,
    plantedOn: null, harvested: stage === STAGES.length - 1 }];
  merged.activeTreeId = 't1';
  merged.seeds = {};
  merged.pendingDrops = [];
  merged.circleLimit = true;
  merged.customDhikr = [];
  merged.sequence = defaultSequence();
  delete merged.treeGrowthProgress;
  delete merged.treeStage;
  return merged;
}
// v2 → v3: the sequence is configurable and growth has no day limits; the old
// growth thresholds were higher, so a tree never ends up below the stage its
// progress now earns (see restoreState).
function migrateFromV2(raw, base) {
  return { ...base, ...raw, version: 3, sequence: defaultSequence() };
}
export function restoreState(raw) {
  const base = initialState();
  if (!raw || ![1, 2, 3].includes(raw.version)) return base;
  const merged = raw.version === 1 ? migrateFromV1(raw, base) : raw.version === 2 ? migrateFromV2(raw, base) : { ...base, ...raw, version: 3 };
  const modes = sanitizeModes(merged, base);
  const counters = sanitizeCounters(modes, base);
  const garden = sanitizeGarden(counters, base);
  if (raw.version === 3) return garden;
  return { ...garden, trees: garden.trees.map(t => ({ ...t, stage: Math.max(t.stage, chooseStage(t.progress)) })) };
}
export function isResting(state, dateKey) {
  return !!state.lastActiveDate && (Date.parse(dateKey) - Date.parse(state.lastActiveDate)) / 86400000 >= 7;
}
