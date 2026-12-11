const shared = [
  {
    shortRu: 'Бисмилляхи-ллязи', shortEn: 'Bismillāhi-lladhī',
    translit_ru: 'Бисмилляхи-ллязи ля ядурру ма‘а-смихи шай’ун филь-арды ва ля фис-сама’и, ва хува-с-Сами‘уль-‘Алим.',
    translit_en: 'Bismillāhi-lladhī lā yaḍurru maʿa-smihi shayʾun fī l-arḍi wa lā fī s-samāʾi, wa huwa s-Samīʿu l-ʿAlīm.',
    key: 'bismillah', repetitions: 3, source: 'Abu Dawud 5088', url: 'https://sunnah.com/abudawud:5088',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    ru: 'С именем Аллаха, с именем Которого ничто не причинит вреда ни на земле, ни на небе. Он — Слышащий, Знающий.',
    en: 'In Allah’s name, with whose name nothing on earth or in the sky can harm. He is the All-Hearing, the All-Knowing.',
  },
  {
    translit_ru: 'Субханаллахи ва бихамдихи.',
    translit_en: 'Subḥānallāhi wa biḥamdihi.',
    key: 'subhanallah', repetitions: 100, source: 'Muslim 2692', url: 'https://sunnah.com/muslim:2692',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    ru: 'Пречист Аллах, и хвала Ему.',
    en: 'Glory and praise be to Allah.',
  },
];

const timesOfDay = {
  morning: {
    shortRu: 'Дуа при наступлении утра', shortEn: 'Supplication at morning',
    translit_ru: 'Аллахумма бика асбахна ва бика амсайна, ва бика нахья ва бика намуту, ва иляйкаль-масыр.',
    translit_en: 'Allāhumma bika aṣbaḥnā wa bika amsaynā, wa bika naḥyā wa bika namūtu, wa ilayka l-maṣīr.',
    arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
    ru: 'О Аллах, по Твоей воле мы встречаем утро и вечер, живём и умираем. К Тебе — возвращение.',
    en: 'O Allah, by Your will we reach morning and evening, we live and die. To You is the return.',
  },
  evening: {
    shortRu: 'Дуа при наступлении вечера', shortEn: 'Supplication at evening',
    translit_ru: 'Аллахумма бика амсайна ва бика асбахна, ва бика нахья ва бика намуту, ва иляйкан-нушур.',
    translit_en: 'Allāhumma bika amsaynā wa bika aṣbaḥnā, wa bika naḥyā wa bika namūtu, wa ilayka n-nushūr.',
    arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
    ru: 'О Аллах, по Твоей воле мы встречаем вечер и утро, живём и умираем. К Тебе — воскресение.',
    en: 'O Allah, by Your will we reach evening and morning, we live and die. To You is the resurrection.',
  },
};

export function azkarFor(period) {
  return [
    { key: 'time-of-day', repetitions: 1, source: 'At-Tirmidhi 3391', url: 'https://sunnah.com/tirmidhi:3391',
      ...timesOfDay[period] },
    ...shared,
  ];
}
