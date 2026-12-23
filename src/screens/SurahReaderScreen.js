import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import Text from '../components/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import GlassIconButton from '../components/GlassIconButton';
import GlassView from '../components/GlassView';
import { ThemedBackground } from '../components/ScreenWrapper';
import { COLORS, SPACING, RADIUS, FONTS, TYPE, READER } from '../constants/theme';
import { getSurah, getSurahAudio, getWordByWord, getSurahList } from '../utils/quranApi';
import { getWordByWordRuLocal } from '../utils/quranLocalWbw';
import { playUrl, stopAudio } from '../utils/audioPlayer';
import { useLang } from '../i18n/LanguageContext';
import { useQuranPrefs } from '../utils/QuranPrefsContext';
import { setLastRead as saveLastRead, getBookmarks, toggleBookmark } from '../utils/quranProgress';
import { saveKahfAyah } from '../utils/fridayKahf';
import { surahMeaning } from '../constants/surahNames';
import { useAppearance } from '../utils/AppearanceContext';


export default function SurahReaderScreen({ route, navigation }) {
  const { surah, jumpToAyah, friday } = route.params;
  // Пятничное чтение Аль-Кахф ведёт свой учёт (fridayKahf.js) и не трогает
  // «последнее прочитанное» вкладки Коран — как и ежедневное чтение.
  const setLastRead = React.useCallback(info => { if (!friday) saveLastRead(info); }, [friday]);
  const kahfSeen = useRef(0);
  const viewH = useRef(0);
  // Дочитанным считается аят, который поднялся выше нижней пятой части экрана.
  const trackKahf = (y) => {
    if (!friday) return;
    const edge = y + viewH.current * 0.8;
    let seen = kahfSeen.current;
    for (const [n, top] of Object.entries(ayahYs.current)) if (top <= edge && Number(n) > seen) seen = Number(n);
    if (seen > kahfSeen.current) { kahfSeen.current = seen; saveKahfAyah(seen).catch(() => {}); }
  };
  const { t, lang } = useLang();
  const { translationId, reciterId, showArabic, showTranslit, showTranslation, wordByWord, fontScale: scale, changeFontScale } = useQuranPrefs();
  const appearance = useAppearance();
  const fonts = appearance?.fonts;
  const tint = appearance?.tint || '180,215,230';
  const accent = appearance?.accent || COLORS.accent;
  const tintRgba = (a) => `rgba(${tint},${a})`;
  const [data, setData] = useState(null);
  const playback = useRef({ token: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [playingAyah, setPlayingAyah] = useState(null);
  const [wbw, setWbw] = useState(null); // { ayahNum: [{ar,ru}] }
  const [playingAll, setPlayingAll] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);
  const [nextSurah, setNextSurah] = useState(null);
  const scrollRef = useRef(null);
  const ayahYs = useRef({});

  useEffect(() => {
    let alive = true;
    getSurahList()
      .then((l) => { if (alive) setNextSurah(l.find((s) => s.number === surah.number + 1) || null); })
      .catch(() => {});
    return () => { alive = false; };
  }, [surah.number]);

  useEffect(() => {
    let alive = true;
    if (wordByWord) {
      if (lang === 'ru') {
        // Russian word-by-word: bundled offline glosses (no live source has RU).
        const local = getWordByWordRuLocal(surah.number);
        setWbw(local);
      } else {
        getWordByWord(surah.number, 'en')
          .then((m) => { if (alive) setWbw(m); })
          .catch(() => { if (alive) setWbw(null); });
      }
    } else setWbw(null);
    return () => { alive = false; };
  }, [wordByWord, surah.number, lang]);

  useEffect(() => {
    let mounted = true;
    const session = playback.current;
    setLoading(true);
    setData(null);
    setError(false);
    setPlayingAll(false);
    setPlayingAyah(null);
    (async () => {
      try {
        setBookmarks(await getBookmarks());
        const d = await getSurah(surah.number, translationId, true);
        if (!mounted) return;
        setData(d);
        setLastRead({ surahNumber: surah.number, name: surah.englishName, ayah: jumpToAyah || 1 });
      } catch { if (mounted) setError(true); }
      if (mounted) setLoading(false);
    })();
    return () => { mounted = false; session.token++; stopAudio(); };
  }, [translationId, reciterId, surah.number, surah.englishName, jumpToAyah, setLastRead]);

  const restoredAyah = useRef(null);
  function restoreAyah() {
    const y = ayahYs.current[jumpToAyah];
    if (!jumpToAyah || y == null || restoredAyah.current === jumpToAyah) return;
    restoredAyah.current = jumpToAyah;
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: false }));
  }

  async function playAyah(n, all = false) {
    const token = ++playback.current.token;
    setPlayingAll(all);
    setPlayingAyah(n);
    const reset = () => {
      if (token === playback.current.token) { setPlayingAll(false); setPlayingAyah(null); }
    };
    try {
      await stopAudio();
      const map = await getSurahAudio(surah.number, reciterId);
      async function start(index) {
        if (token !== playback.current.token) return;
        if (!map[index]) { reset(); return; }
        setPlayingAyah(index);
        setLastRead({ surahNumber: surah.number, name: surah.englishName, ayah: index });
        const ok = await playUrl(map[index], () => {
          if (all && map[index + 1]) start(index + 1);
          else reset();
        });
        if (!ok) reset();
      }
      await start(n);
    } catch { reset(); }
  }

  function stopReader() {
    playback.current.token++;
    setPlayingAll(false);
    setPlayingAyah(null);
    return stopAudio();
  }

  function toggleAyah(n) {
    return playingAyah === n && !playingAll ? stopReader() : playAyah(n);
  }

  function togglePlayAll() {
    return playingAll ? stopReader() : playAyah(1, true);
  }

  async function onBookmark(n) {
    const list = await toggleBookmark({ surahNumber: surah.number, name: surah.englishName, ayah: n });
    setBookmarks(list);
  }
  const isMarked = (n) => bookmarks.some((b) => b.surahNumber === surah.number && b.ayah === n);

  const changeScale = changeFontScale;

  const meaning = surahMeaning(surah.number, lang) || surah.englishNameTranslation;

  const body = (
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
              <Icon name="back" size={26} color={COLORS.text} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{surah.englishName}</Text>
              <Text style={styles.sub}>{meaning} · {surah.numberOfAyahs} {t('verses')}</Text>
            </View>
            {/* Controls: play surah + font size, all glass */}
            <View style={styles.controls}>
              <GlassIconButton name={playingAll ? 'stop' : 'play'} active={playingAll}
                onPress={togglePlayAll} style={{ marginRight: 6 }} />
              <GlassIconButton name="remove" size={16} onPress={() => changeScale(-0.1)} style={{ marginRight: 6 }} />
              <GlassIconButton name="add" size={16} onPress={() => changeScale(0.1)} />
            </View>
          </View>

          {loading && <ActivityIndicator color={accent} size="large" style={{ marginTop: 60 }} />}
          {error && <Text style={styles.error}>{t('quran_load_error')}</Text>}

          {data && (
            <ScrollView ref={scrollRef} onContentSizeChange={restoreAyah}
              contentContainerStyle={{ padding: SPACING.md, paddingBottom: 140 }}
              showsVerticalScrollIndicator={false} scrollEventThrottle={250}
              onLayout={(e) => { viewH.current = e.nativeEvent.layout.height; }}
              onScroll={(e) => trackKahf(e.nativeEvent.contentOffset.y)}>
              {data.ayahs.map((a) => (
                <View key={a.number}
                  onLayout={(e) => {
                    ayahYs.current[a.number] = e.nativeEvent.layout.y;
                    if (a.number === jumpToAyah) restoreAyah();
                  }}>
                  {/* Без стеклянной плитки: при длинном чтении подложка
                      под каждым аятом дробит текст на карточки и мешает
                      вести взгляд по странице. Активный аят выделяется
                      тонкой линией слева, а не рамкой вокруг. */}
                  <View
                    style={[styles.ayahCard, playingAyah === a.number && { borderLeftColor: accent }]}>
                    <View style={styles.ayahHead}>
                      <View style={[styles.ayahNum, { backgroundColor: tintRgba(0.2) }]}><Text style={[styles.ayahNumText, { color: accent }]}>{a.number}</Text></View>
                      <View style={styles.ayahActions}>
                        <GlassIconButton name={playingAyah === a.number ? 'pause' : 'play'}
                          size={15} active={playingAyah === a.number}
                          onPress={() => toggleAyah(a.number)} style={{ marginRight: 6 }} />
                        <GlassIconButton name={isMarked(a.number) ? 'bookmark' : 'bookmark-outline'}
                          size={15} active={isMarked(a.number)}
                          onPress={() => onBookmark(a.number)} />
                      </View>
                    </View>
                    {showArabic && wordByWord && wbw && wbw[a.number] ? (
                      <View style={styles.wbwWrap}>
                        {wbw[a.number].map((w, wi) => (
                          <View key={wi} style={[styles.wbwCell, { borderColor: tintRgba(0.22) }]}>
                            <Text style={[styles.wbwAr, { fontSize: READER.word.fontSize * scale, lineHeight: READER.word.lineHeight * scale }]}>{w.ar}</Text>
                            {!!w.ru && <Text style={[styles.wbwRu, { color: tintRgba(0.85) }]}>{w.ru}</Text>}
                          </View>
                        ))}
                      </View>
                    ) : showArabic ? (
                      <Text style={[styles.ar, { fontSize: READER.ayah.fontSize * scale, lineHeight: READER.ayah.lineHeight * scale }]}>{a.ar}</Text>
                    ) : null}
                    {showTranslit && !!a.tr && <Text style={[styles.tr, { fontSize: READER.translit.fontSize * scale, fontFamily: fonts?.reading, color: tintRgba(0.85) }]}>{a.tr}</Text>}
                    {showTranslation && (
                      <View style={[styles.transBlock, { borderTopColor: tintRgba(0.16) }]}>
                        <Text style={[styles.en, { fontSize: READER.trans.fontSize * scale, lineHeight: READER.trans.lineHeight * scale, fontFamily: fonts?.reading }]}>{a.en}</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}

              {nextSurah && (
                <TouchableOpacity activeOpacity={0.85}
                  onPress={() => { stopAudio(); navigation.replace('SurahReader', { surah: nextSurah }); }}>
                  <GlassView azure radius={RADIUS.md} style={styles.nextSurah}>
                    <View style={styles.nextInner}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.nextLabel, { color: tintRgba(0.85) }]}>{t('next_surah')}</Text>
                        <Text style={styles.nextName}>{nextSurah.number}. {nextSurah.englishName}</Text>
                      </View>
                      <Icon name="next" size={30} color={COLORS.white} />
                    </View>
                  </GlassView>
                </TouchableOpacity>
              )}
            </ScrollView>
          )}
        </SafeAreaView>
  );

  // Чтение суры идёт на спокойном фоне без узора и фотографии: длинный
  // арабский текст плохо уживается с любым рисунком под ним — узор
  // просвечивает между строк, фотография тянет внимание на себя.
  return <ThemedBackground plain>{body}</ThemedBackground>;

}
const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.sm, paddingHorizontal: SPACING.md },
  back: { width: 32, height: 40, justifyContent: 'center' },
  title: { ...TYPE.heading, color: COLORS.text, fontWeight: '800' },
  sub: { ...TYPE.caption, color: COLORS.textMuted },
  controls: { flexDirection: 'row', alignItems: 'center' },
  error: { ...TYPE.callout, color: COLORS.danger, textAlign: 'center', marginTop: SPACING.xxl },

  ayahCard: { paddingVertical: SPACING.md, paddingHorizontal: SPACING.sm,
    marginBottom: SPACING.lg, borderLeftWidth: 2, borderLeftColor: 'transparent' },
  // Звучащий аят помечается линией слева (цвет темы подмешивается инлайн):
  // рамка вокруг вернула бы карточку.
  ayahHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: SPACING.sm },
  // Фон и цвет числа приходят из темы (инлайн ниже); здесь только форма.
  ayahNum: { width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center' },
  ayahNumText: { ...TYPE.caption, fontWeight: '700' },
  ayahActions: { flexDirection: 'row', alignItems: 'center' },

  // Кегль и межстрочный приходят из настроек читалки, поэтому здесь только
  // цвет и направление: конкретный размер подмешивается в самом экране.
  ar: { color: COLORS.white, textAlign: 'right', fontFamily: FONTS.arabic },

  wbwWrap: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xxs },
  // Цвет рамки — из темы (инлайн выше); здесь только форма.
  wbwCell: {
    alignItems: 'center', justifyContent: 'flex-start',
    minWidth: 54, maxWidth: 150, paddingHorizontal: 9, paddingVertical: 7,
    borderRadius: RADIUS.sm, backgroundColor: COLORS.surface,
    borderWidth: StyleSheet.hairlineWidth,
  },
  wbwAr: { color: COLORS.white, fontFamily: FONTS.arabic, textAlign: 'center' },
  wbwRu: { ...TYPE.caption, lineHeight: 15, textAlign: 'center', marginTop: SPACING.xs },

  tr: { ...TYPE.body, fontStyle: 'italic', marginTop: SPACING.sm },
  transBlock: {
    marginTop: SPACING.md, paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  en: { ...TYPE.body, color: COLORS.text, letterSpacing: 0.2 },

  nextSurah: { marginTop: SPACING.sm, marginBottom: SPACING.xl },
  nextInner: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md },
  nextLabel: { ...TYPE.overline },
  nextName: { ...TYPE.subhead, color: COLORS.white, fontWeight: '700', marginTop: SPACING.xs },
});
