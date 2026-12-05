import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import Text from '../components/AppText';
import DraggableSheet from '../components/DraggableSheet';
import Icon from '../components/Icon';
import { COLORS, RADIUS, SPACING, TYPE } from '../constants/theme';
import { useLang } from '../i18n/LanguageContext';
import { localized, pick } from '../i18n/languages';
import { useAppearance } from '../utils/AppearanceContext';
import { hapticLight } from '../utils/haptics';
import SequenceEditor from './SequenceEditor';
import { DHIKR, ownSequenceSteps, SETS } from './model';
import { isFridayNow } from '../utils/prayerWindow';

// Три вкладки вместо одного списка в полтора десятка строк: «Наборы» (своя
// последовательность, готовые наборы азкаров, свободный счёт), «Поминания»
// (по одному) и «Свои». Вкладка открывается та, где лежит текущий режим.
//
// Mode picker for the tasbih screen's pill (docs/TASBIH_V3_SPEC.md, A):
// sequence (its composition as a second line and a button that switches the
// sheet to SequenceEditor), every single dhikr in DHIKR (each with its
// translation as a second line), free dhikr, the user's own remembrances (each
// deletable), the "circles of 33" switch, and an inline form to add a new custom dhikr.
// The list is longer than a short screen: DraggableSheet scrolls its body
// (the grab zone with the title stays fixed), so nothing gets cut off.
// `keyboardAvoiding` lifts the whole sheet above the keyboard so the form's
// fields stay visible.
export default function DhikrSheet({ visible, onClose, state, select, addCustom, removeCustom, setCircleLimit, setSequence, onOpenAzkar }) {
  const { t, lang } = useLang();
  const { accent } = useAppearance();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const tabOf = id => (id === 'sequence' || id === 'free' || String(id).startsWith('set:') ? 'sets'
    : String(id).startsWith('custom:') ? 'own' : 'single');
  const [tab, setTab] = useState(() => tabOf(state?.selectedDhikr));
  useEffect(() => { if (visible && state) setTab(tabOf(state.selectedDhikr)); }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps
  const scrollRef = useRef(null);
  const scrollTimer = useRef(null);
  // Список и редактор делят один ScrollView: при смене режима он остаётся
  // прокрученным, поэтому каждый раз возвращаем его наверх.
  useEffect(() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); }, [editing]);
  useEffect(() => () => clearTimeout(scrollTimer.current), []);
  // Поле в фокусе должно быть видно над клавиатурой: прокручиваем к его строке сразу
  // и ещё раз, когда шторка уже подстроилась под клавиатуру.
  const showRow = y => {
    const go = () => scrollRef.current?.scrollTo({ y: Math.max(0, y - SPACING.sm), animated: true });
    go();
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(go, 300);
  };
  const [text, setText] = useState('');
  const [arabic, setArabic] = useState('');
  const [translation, setTranslation] = useState('');

  const resetForm = () => { setAdding(false); setText(''); setArabic(''); setTranslation(''); };
  const close = () => { resetForm(); setEditing(false); onClose(); };

  if (!state) return null;

  const stepsLine = steps => steps.map(step => {
    const d = DHIKR.find(x => x.id === step.id);
    const name = d ? (pick(d, lang)) : step.id;
    return `${name} ${step.target}`;
  }).join(' · ');
  const friday = isFridayNow();
  const groups = {
    sets: [
      { id: 'sequence', label: t('dhikr_my_sequence'),
        sub: ownSequenceSteps(state).map(step => `${pick(step, lang)} ${step.target}`).join(' · '), editSequence: true },
      ...SETS.map(set => ({ id: set.id, label: pick(set, lang), sub: stepsLine(set.steps),
        tag: set.id === 'set:friday' && friday ? t('dhikr_today') : null })),
      { id: 'free', label: t('dhikr_free_count'), sub: state.circleLimit ? t('dhikr_free_circles_sub') : t('dhikr_free_plain_sub') },
    ],
    single: DHIKR.map(d => ({ id: d.id, label: pick(d, lang), sub: localized(d, 'translation', lang) })),
    own: (state.customDhikr || []).map(d => ({ id: `custom:${d.id}`, label: d.text, customId: d.id })),
  };
  const options = groups[tab];
  const TABS = [['sets', t('dhikr_tab_sets')], ['single', t('dhikr_tab_single')], ['own', t('dhikr_tab_own')]];

  const save = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addCustom({ text: trimmed, arabic, translation });
    hapticLight();
    resetForm();
  };

  return (
    <DraggableSheet visible={visible} onClose={close} keyboardAvoiding scrollRef={scrollRef}
      title={editing ? t('dhikr_title_sequence') : t('dhikr_title')}>
      {editing ? <SequenceEditor state={state} setSequence={setSequence} onDone={() => setEditing(false)} onFocusRow={showRow} /> : <>
      <Pressable accessibilityRole="button" onPress={() => { hapticLight(); onOpenAzkar(); }}
        style={[styles.option, styles.azkarEntry]}>
        <Icon name="azkar" size={20} color={accent} />
        <View style={styles.optionBody}>
          <Text style={styles.optionText}>{t('azkar_title')}</Text>
          <Text style={styles.optionSub}>{t('azkar_morning')} · {t('azkar_evening')}</Text>
        </View>
        <Icon name="back" size={15} color={COLORS.textMuted} style={styles.forward} />
      </Pressable>
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map(([id, label]) => (
          <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: tab === id }}
            onPress={() => { hapticLight(); setTab(id); }}
            style={[styles.tab, tab === id && styles.tabActive]}>
            <Text style={[styles.tabText, tab === id && styles.tabTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {tab === 'own' && options.length === 0 && !adding && (
        <Text style={styles.empty}>{t('dhikr_own_empty')}</Text>
      )}
      {options.map(option => (
        <View key={option.id} style={styles.row}>
          <Pressable accessibilityRole="radio" accessibilityState={{ checked: option.id === state.selectedDhikr }}
            style={styles.option} onPress={() => { hapticLight(); select(option.id); close(); }}>
            <View style={[styles.radio, { borderColor: accent }, option.id === state.selectedDhikr && { backgroundColor: accent }]} />
            <View style={styles.optionBody}>
              <View style={styles.titleRow}>
                <Text style={styles.optionText} numberOfLines={2}>{option.label}</Text>
                {!!option.tag && <Text style={[styles.tag, { color: accent, borderColor: accent }]}>{option.tag}</Text>}
              </View>
              {!!option.sub && <Text style={styles.optionSub} numberOfLines={2}>{option.sub}</Text>}
            </View>
          </Pressable>
          {!!option.editSequence && (
            <Pressable accessibilityRole="button" accessibilityLabel={t('dhikr_edit_sequence')}
              onPress={() => { hapticLight(); setEditing(true); }}
              style={styles.deleteButton} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
              <Icon name="options" size={18} color={accent} />
            </Pressable>
          )}
          {!!option.customId && (
            <Pressable accessibilityRole="button"
              accessibilityLabel={t('dhikr_delete_custom', { name: option.label })}
              onPress={() => { hapticLight(); removeCustom(option.customId); }}
              style={styles.deleteButton} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
              <Icon name="close" size={16} color={COLORS.textMuted} />
            </Pressable>
          )}
        </View>
      ))}

      {tab !== 'sets' || state.selectedDhikr === 'free' ? <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>{t('dhikr_circles_33')}</Text>
        <Switch value={!!state.circleLimit} onValueChange={value => { hapticLight(); setCircleLimit(value); }}
          trackColor={{ false: COLORS.hairline, true: accent }} thumbColor={COLORS.text} />
      </View> : null}

      {tab !== 'own' ? null : !adding ? (
        <Pressable accessibilityRole="button" onPress={() => { hapticLight(); setAdding(true); }} style={styles.addButton}>
          <Icon name="add" size={18} color={accent} />
          <Text style={[styles.addText, { color: accent }]}>{t('dhikr_custom')}</Text>
        </Pressable>
      ) : (
        <View style={styles.form}>
          <TextInput style={styles.input} placeholder={t('dhikr_text_ph')}
            placeholderTextColor={COLORS.textMuted} value={text} onChangeText={setText} maxLength={80} />
          <TextInput style={styles.input} placeholder={t('dhikr_arabic_ph')}
            placeholderTextColor={COLORS.textMuted} value={arabic} onChangeText={setArabic} maxLength={120} />
          <TextInput style={styles.input} placeholder={t('dhikr_translation_ph')}
            placeholderTextColor={COLORS.textMuted} value={translation} onChangeText={setTranslation} maxLength={120} />
          <View style={styles.formButtons}>
            <Pressable accessibilityRole="button" onPress={resetForm} style={styles.cancelButton}>
              <Text style={styles.cancelText}>{t('cancel')}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={!text.trim()} onPress={save}
              style={[styles.saveButton, { backgroundColor: accent, opacity: text.trim() ? 1 : 0.5 }]}>
              <Text style={styles.saveText}>{t('save')}</Text>
            </Pressable>
          </View>
        </View>
      )}
      </>}
    </DraggableSheet>
  );
}

const styles = StyleSheet.create({
  azkarEntry: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, marginBottom: SPACING.sm },
  forward: { transform: [{ rotate: '180deg' }] },
  tabs: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: RADIUS.pill, padding: 3, marginBottom: SPACING.sm },
  tab: { flex: 1, minHeight: 36, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.pill },
  tabActive: { backgroundColor: COLORS.surfaceActive },
  tabText: { ...TYPE.caption, color: COLORS.textMuted, fontWeight: '600' },
  tabTextActive: { color: COLORS.white, fontWeight: '700' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, flexWrap: 'wrap' },
  tag: { ...TYPE.caption, fontSize: 11, fontWeight: '700', borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 6, overflow: 'hidden' },
  empty: { ...TYPE.callout, color: COLORS.textMuted, paddingVertical: SPACING.md, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  option: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs },
  optionBody: { flex: 1 },
  optionText: { ...TYPE.callout, color: COLORS.text },
  optionSub: { ...TYPE.caption, color: COLORS.textMuted, marginTop: SPACING.xxs },
  radio: { width: 12, height: 12, borderRadius: 6, borderWidth: 1 },
  deleteButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  switchRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: SPACING.sm, paddingHorizontal: SPACING.sm, marginTop: SPACING.sm,
  },
  switchLabel: { ...TYPE.callout, color: COLORS.text, flex: 1, marginRight: SPACING.sm },
  addButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    minHeight: 44, marginTop: SPACING.sm, borderRadius: RADIUS.pill, borderWidth: 1, borderColor: COLORS.hairline,
  },
  addText: { ...TYPE.callout, fontWeight: '600' },
  form: { marginTop: SPACING.md, gap: SPACING.sm },
  input: {
    minHeight: 44, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.hairline,
    paddingHorizontal: SPACING.sm, color: COLORS.text, ...TYPE.callout,
  },
  formButtons: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.xs },
  cancelButton: { flex: 1, minHeight: 44, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.hairline },
  cancelText: { ...TYPE.callout, color: COLORS.textMuted },
  saveButton: { flex: 1, minHeight: 44, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center' },
  saveText: { ...TYPE.callout, color: COLORS.navy, fontWeight: '600' },
});
