import React, { useState } from 'react';
import { Alert, View, TouchableOpacity, StyleSheet } from 'react-native';
import Text from './AppText';
import DraggableSheet from './DraggableSheet';
import { COLORS, SPACING, RADIUS, TYPE } from '../constants/theme';
import { useLang } from '../i18n/LanguageContext';
import { localized } from '../i18n/languages';
import { useQuranPrefs } from '../utils/QuranPrefsContext';
import { useAppSettings } from '../utils/AppSettingsContext';
import { useAppearance } from '../utils/AppearanceContext';
import { TRANSLATIONS, RECITERS } from '../utils/quranApi';
import { downloadTranslation, isTranslationDownloaded, removeDownload,
  cancelReciter, downloadReciter, isReciterDownloaded, removeReciter } from '../utils/quranDownload';

function Row({ label, active, onPress, right }) {
  return (
    <View style={[styles.row, active && styles.rowActive]}>
      <TouchableOpacity style={{ flex: 1 }} onPress={onPress}>
        <Text style={[styles.rowText, active && styles.rowTextActive]}>{label}</Text>
      </TouchableOpacity>
      {right}
      {active && !right && <Text style={styles.check}>✓</Text>}
    </View>
  );
}

function ToggleRow({ label, value, onToggle }) {
  return (
    <TouchableOpacity style={styles.toggleRow} onPress={onToggle} activeOpacity={0.8}
      accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <View style={[styles.switch, value && styles.switchOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
    </TouchableOpacity>
  );
}

export default function QuranSettingsSheet({ visible, onClose, displayOnly = false }) {
  const { arabicFont, chooseArabicFont, ARABIC_FONTS, readingFont, chooseReadingFont, READING_FONTS } = useAppearance();
  const { t, lang } = useLang();
  const { translationId, reciterId, chooseTranslation, chooseReciter,
    showArabic, showTranslit, showTranslation,
    toggleArabic, toggleTranslit, toggleTranslation,
    wordByWord, toggleWordByWord, fontScale, changeFontScale } = useQuranPrefs();
  const { dailyGoal, chooseGoal } = useAppSettings();
  const GOALS = [1, 3, 5, 10, 20];
  const translations = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const [downloading, setDownloading] = useState(null);
  const [downloaded, setDownloaded] = useState({});
  const [percent, setPercent] = useState(0);
  const [recDownloading, setRecDownloading] = useState(null);
  const [recDownloaded, setRecDownloaded] = useState({});

  React.useEffect(() => {
    if (!visible || displayOnly) return;
    (async () => {
      const map = {};
      for (const tr of translations) map[tr.id] = await isTranslationDownloaded(tr.id);
      setDownloaded(map);
      const rmap = {};
      for (const r of RECITERS) rmap[r.id] = await isReciterDownloaded(r.id);
      setRecDownloaded(rmap);
    })();
  }, [visible, translations, displayOnly]);

  async function toggleReciterDownload(id) {
    if (recDownloading) {
      if (recDownloading === id) cancelReciter(id);
      return;
    }
    if (recDownloaded[id]) {
      try { await removeReciter(id); } catch { Alert.alert(t('quran_load_error')); return; }
      setRecDownloaded((d) => ({ ...d, [id]: false }));
    } else {
      setRecDownloading(id);
      setPercent(0);
      const ok = await downloadReciter(id, setPercent);
      if (ok === false) Alert.alert(t('quran_load_error'));
      setRecDownloading(null);
      setRecDownloaded((d) => ({ ...d, [id]: ok }));
    }
  }

  async function toggleDownload(id) {
    if (downloaded[id]) {
      await removeDownload(id);
      setDownloaded((d) => ({ ...d, [id]: false }));
    } else {
      setDownloading(id);
      const ok = await downloadTranslation(id);
      if (!ok) Alert.alert(t('quran_load_error'));
      setDownloading(null);
      setDownloaded((d) => ({ ...d, [id]: ok }));
    }
  }

  const textToggles = (
    <>
        <ToggleRow label={t('show_arabic')} value={showArabic} onToggle={() => toggleArabic(!showArabic)} />
        <ToggleRow label={t('show_translit')} value={showTranslit} onToggle={() => toggleTranslit(!showTranslit)} />
    </>
  );
  if (displayOnly) {
    return <DraggableSheet visible={visible} onClose={onClose} title={t('display')}>
      {textToggles}
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>{t('font_size')}</Text>
        <View style={styles.sizeControls}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${t('font_size')} −`}
            disabled={fontScale <= 0.8} onPress={() => changeFontScale(-0.1)}
            style={[styles.sizeButton, fontScale <= 0.8 && styles.sizeDisabled]}>
            <Text style={styles.sizeSymbol}>−</Text>
          </TouchableOpacity>
          <Text style={styles.sizeValue}>{Math.round(fontScale * 100)}%</Text>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${t('font_size')} +`}
            disabled={fontScale >= 1.6} onPress={() => changeFontScale(0.1)}
            style={[styles.sizeButton, fontScale >= 1.6 && styles.sizeDisabled]}>
            <Text style={styles.sizeSymbol}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </DraggableSheet>;
  }

  return (
    <DraggableSheet visible={visible} onClose={onClose} title={t('quran_title')}>
      <Text style={styles.section}>{t('display')}</Text>
        {textToggles}
        <ToggleRow label={t('show_translation')} value={showTranslation} onToggle={() => toggleTranslation(!showTranslation)} />
        <ToggleRow label={t('wbw')} value={wordByWord} onToggle={() => toggleWordByWord(!wordByWord)} />

        {/* Шрифт чтения живёт здесь, а не в общих настройках: он относится
            к тексту Корана, и менять его хочется на месте, не выходя из
            читалки. Образец набирается самим начертанием — по названию
            нельзя понять, насх это или куфи, а разница огромная. */}
        <Text style={styles.section}>{t("arabic_font")}</Text>
        <View style={styles.fontRow}>
          {ARABIC_FONTS.map((f) => (
            <TouchableOpacity key={f.id} onPress={() => chooseArabicFont(f.id)}
              style={[styles.fontChip, arabicFont === f.id && styles.fontChipActive]}>
              <Text style={[styles.fontSample,
                { fontFamily: f.family === "System" ? undefined : f.family }]}>
                بِسْمِ ٱللَّٰه
              </Text>
              <Text style={[styles.fontName, arabicFont === f.id && styles.fontNameActive]}>
                {localized(f, 'label', lang)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Шрифт перевода и транслитерации — только начертания, удобные
            для долгого чтения; шрифт интерфейса настраивается отдельно. */}
        <Text style={styles.section}>{t("font_reading")}</Text>
        <View style={styles.fontRow}>
          {READING_FONTS.map((f) => (
            <TouchableOpacity key={f.id} onPress={() => chooseReadingFont(f.id)}
              style={[styles.fontChip, readingFont === f.id && styles.fontChipActive]}>
              <Text style={[styles.readingSample, { fontFamily: f.family }]}>
                {t('quran_font_sample')}
              </Text>
              <Text style={[styles.fontName, readingFont === f.id && styles.fontNameActive]}>
                {localized(f, 'label', lang)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>{t('translation')}</Text>
        {translations.map((tr) => (
          <Row key={tr.id} label={tr.label} active={translationId === tr.id}
            onPress={() => chooseTranslation(tr.id)}
            right={
              <TouchableOpacity onPress={() => toggleDownload(tr.id)} style={styles.dlBtn}>
                <Text style={styles.dlText}>
                  {downloading === tr.id ? '…' : downloaded[tr.id] ? '✓ ' + t('downloaded') : '↓ ' + t('download')}
                </Text>
              </TouchableOpacity>
            } />
        ))}

        <Text style={styles.section}>{t('reciter')}</Text>
        <Text style={styles.rowText}>{lang === 'ru'
          ? 'Полная запись может занять несколько ГБ. Лучше скачивать по Wi-Fi. После паузы нажмите «Скачать» ещё раз.'
          : 'Full audio may use several GB. Use Wi-Fi. Tap Download again to resume.'}</Text>
        {RECITERS.map((r) => (
          <Row key={r.id} label={r.label} active={reciterId === r.id}
            onPress={() => chooseReciter(r.id)}
            right={
              <TouchableOpacity disabled={!!recDownloading && recDownloading !== r.id} onPress={() => toggleReciterDownload(r.id)} style={styles.dlBtn}>
                <Text style={styles.dlText}>
                  {recDownloading === r.id ? percent + '% · ' + t('cancel') : recDownloaded[r.id] ? '✓ ' + t('downloaded') : '↓ ' + t('download')}
                </Text>
              </TouchableOpacity>
            } />
        ))}

        <Text style={styles.section}>{t('daily_goal_setting')}</Text>
        <View style={styles.goalRow}>
          {GOALS.map((g) => (
            <TouchableOpacity key={g} style={[styles.goalChip, dailyGoal === g && styles.goalChipActive]}
              onPress={() => chooseGoal(g).catch(() => Alert.alert(t('quran_load_error')))}>
              <Text style={[styles.goalText, dailyGoal === g && styles.goalTextActive]}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>

      <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
        <Text style={styles.doneText}>{t('save')}</Text>
      </TouchableOpacity>
    </DraggableSheet>
  );
}

const styles = StyleSheet.create({
  title: { ...TYPE.heading, color: COLORS.text, fontWeight: '800', marginBottom: SPACING.sm },
  // Образец крупный: мелкий кегль скрывает разницу между начертаниями.
  fontRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm,
    marginBottom: SPACING.sm },
  fontChip: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md, backgroundColor: COLORS.surface,
    borderWidth: StyleSheet.hairlineWidth, borderColor: 'transparent',
    alignItems: 'center', minWidth: 96 },
  fontChipActive: { backgroundColor: COLORS.surfaceActive, borderColor: COLORS.glassBorder },
  fontSample: { fontSize: 22, color: COLORS.white, marginBottom: 2 },
  readingSample: { fontSize: 16, color: COLORS.white, marginBottom: 2 },
  fontName: { ...TYPE.caption, color: COLORS.textMuted },
  fontNameActive: { color: COLORS.white, fontWeight: '700' },
  section: { ...TYPE.overline, color: COLORS.accentSoft, marginTop: SPACING.lg, marginBottom: SPACING.sm },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: SPACING.md, paddingHorizontal: SPACING.md, borderRadius: RADIUS.md,
    marginBottom: SPACING.sm, backgroundColor: COLORS.surface },
  toggleLabel: { ...TYPE.body, color: COLORS.text },
  switch: { width: 48, height: 28, borderRadius: 14, backgroundColor: COLORS.hairline, padding: 3, justifyContent: 'center' },
  switchOn: { backgroundColor: COLORS.accent },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.white },
  knobOn: { alignSelf: 'flex-end' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm, backgroundColor: COLORS.surface },
  rowActive: { backgroundColor: COLORS.surfaceActive },
  rowText: { ...TYPE.body, color: COLORS.text },
  rowTextActive: { color: COLORS.white, fontWeight: '700' },
  check: { ...TYPE.subhead, color: COLORS.white, fontWeight: '900' },
  dlBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.pill, backgroundColor: COLORS.surfaceStrong },
  dlText: { ...TYPE.caption, color: COLORS.accentSoft, fontWeight: '600' },
  sizeControls: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  sizeButton: { backgroundColor: COLORS.surface, minWidth: 44, minHeight: 44, borderRadius: RADIUS.pill,
    alignItems: 'center', justifyContent: 'center' },
  sizeDisabled: { opacity: 0.45 },
  sizeSymbol: { ...TYPE.subhead, color: COLORS.text },
  sizeValue: { ...TYPE.caption, ...TYPE.mono, color: COLORS.textMuted, minWidth: 42, textAlign: 'center' },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  goalChip: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.surface },
  goalChipActive: { backgroundColor: COLORS.accent },
  goalText: { ...TYPE.body, color: COLORS.text, fontWeight: '700' },
  goalTextActive: { color: COLORS.navy },
  doneBtn: { backgroundColor: COLORS.accent, borderRadius: RADIUS.pill, paddingVertical: SPACING.md, alignItems: 'center', marginTop: SPACING.xl },
  doneText: { ...TYPE.subhead, color: COLORS.navy, fontWeight: '800' },
});
