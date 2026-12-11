import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, PanResponder, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/AppText';
import { ThemedBackground, useReduceMotion } from '../components/ScreenWrapper';
import GlassView from '../components/GlassView';
import DraggableSheet from '../components/DraggableSheet';
import MotionReveal from '../components/MotionReveal';
import ArabicFitText from '../components/ArabicFitText';
import Icon from '../components/Icon';
import { ARABIC, COLORS, FONTS, RADIUS, SPACING, TYPE } from '../constants/theme';
import { useAppearance, patternKind } from '../utils/AppearanceContext';
import { useLang } from '../i18n/LanguageContext';
import { localized, pick } from '../i18n/languages';
import { hapticCircle, hapticComplete, hapticLight } from '../utils/haptics';
import TreeView from './TreeView';
import LeafBurst from './LeafBurst';
import WateringCan, { wateringBreath } from './WateringCan';
import { treeGeometry } from './treeGeometry';
import SeedDrop from './SeedDrop';
import GardenSheet from './GardenSheet';
import DhikrSheet from './DhikrSheet';
import useTasbih from './useTasbih';
import AzkarScreen from '../screens/AzkarScreen';
import { GARDEN_SCENE } from './gardenScene';
import { activeTree, AFTER_PRAYER, definition, isSequenceMode, SETS, DHIKR, growthRatio, sequenceSteps, SPECIES, stageName, dailyAzkarSetId } from './model';
import { afterPrayerNow, isFridayNow } from '../utils/prayerWindow';
import { capturesDismiss, finishesDismiss } from './dismissGesture';

const clamp01 = v => Math.max(0, Math.min(1, v));

// Высота арабского зикра в две строки. Полосе слов (166) нужно ещё около 70 pt
// под транскрипцию в две строки и перевод в одну, поэтому две строки арабского
// идут кеглем 25, а не полными 34.
const ARABIC_BLOCK = 96;

// Pill label for the current mode — 'sequence'/'free' aren't in DHIKR, and a
// custom dhikr's label is its own text, so this can't just look the id up
// in the options list definition() would return for the active dhikr.
function modeLabel(state, t, lang) {
  if (state.selectedDhikr === 'sequence') return t('dhikr_my_sequence');
  const set = SETS.find(s => s.id === state.selectedDhikr);
  if (set) return pick(set, lang);
  if (state.selectedDhikr === 'free') return t('dhikr_free_mode');
  const single = DHIKR.find(d => d.id === state.selectedDhikr);
  if (single) return pick(single, lang);
  const custom = (state.customDhikr || []).find(d => `custom:${d.id}` === state.selectedDhikr);
  return custom ? custom.text : '';
}

// Экран разбит на полосы постоянной высоты — шапка, слова, счётчик и подпись
// внизу, — а всё, что осталось между ними, отдано дереву. Раньше каждый блок
// занимал столько, сколько просил, и на разных телефонах дерево то упиралось
// в счётчик, то висело в пустоте.
export default function TasbihScreen({ onClose, azkarRequest, azkarPeriod }) {
  const { state, error, tap, select, retry, plant, setActive, ackDrop, addCustom, removeCustom, setCircleLimit, setSequence } = useTasbih();
  const { t, lang } = useLang();
  const appearance = useAppearance();
  const { accent } = appearance;
  const reduceMotion = useReduceMotion();
  const [selector, setSelector] = useState(false);
  const [garden, setGarden] = useState(false);
  const [textOpen, setTextOpen] = useState(false);
  const [azkar, setAzkar] = useState(false);
  const handledAzkar = useRef(null);
  useEffect(() => {
    if (!state || !azkarRequest || handledAzkar.current === azkarRequest.key) return;
    handledAzkar.current = azkarRequest.key;
    setAzkar(false);
    setGarden(false);
    setSelector(false);
    setTextOpen(false);
    const id = dailyAzkarSetId(azkarRequest.period);
    if (state.selectedDhikr !== id) select(id);
  }, [azkarRequest, state, select]);
  const [pulse, setPulse] = useState(0);
  // Эффекты поверх дерева: размер области, последнее нажатие (листья) и
  // последний завершённый круг (полив). Новый объект на каждое событие.
  const [treeSize, setTreeSize] = useState({ width: 0, height: 0 });
  const [burst, setBurst] = useState(null);
  const [water, setWater] = useState(null);
  const watering = useRef(new Animated.Value(0)).current;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // Свайп вправо и вниз закрывает экран — привычный для iOS выход, которым
  // пользуются чаще кнопки. Жест ловится на захвате, иначе его перехватывает
  // нажатие по дереву.
  // Один обработчик на весь экран, а не по частям: прежние висели на
  // SafeAreaView и шапке, и жест по дереву или саду до них не доходил.
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_event, gesture) => capturesDismiss(gesture, 'right'),
    onPanResponderRelease: (_event, gesture) => {
      if (finishesDismiss(gesture, 'right')) closeRef.current();
    },
    onPanResponderTerminationRequest: () => true,
  }), []);
  const edge = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_event, g) => {
      if (g.dx > 60 && g.dx > Math.abs(g.dy)) closeRef.current();
    },
  }), []);
  const textFade = useRef(new Animated.Value(1)).current;
  // Native-driver-only value (opacity + transform): a brief accent flash
  // behind the counter and a small scale pop mark the end of a circle or a
  // full sequence. reduceMotion keeps the flash but skips the scale.
  const flash = useRef(new Animated.Value(0)).current;
  const flashScale = flash.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const flashGlow = flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3] });
  const triggerFlash = () => {
    flash.setValue(0);
    Animated.sequence([
      Animated.timing(flash, { toValue: 1, duration: 110, useNativeDriver: true }),
      Animated.timing(flash, { toValue: 0, duration: 140, useNativeDriver: true }),
    ]).start();
  };
  const item = state ? definition(state) : DHIKR[0];
  useEffect(() => {
    textFade.setValue(0);
    Animated.timing(textFade, { toValue: 1, duration: reduceMotion ? 150 : 350, useNativeDriver: true }).start();
  }, [item.id, textFade, reduceMotion]);
  // У длинных азкаров ru/en — короткое имя для списков, full_* — вся транскрипция.
  const phrase = localized(item, 'full', lang) || pick(item, lang);
  const translation = localized(item, 'translation', lang);
  const { height } = useWindowDimensions();
  const wordsHeight = Math.round(Math.min(174, Math.max(100, height * 0.22)));
  const onTap = (e) => {
    const event = tap();
    // Лёгкое касание — на каждый счёт, но не вместе с кругом: поверх серии
    // оно глушило её первый удар.
    if (event === 'circle') hapticCircle();
    else if (event === 'complete') hapticComplete();
    else hapticLight();
    setPulse(v => v + 1);
    // Листья разлетаются из места касания (координаты внутри области дерева).
    setBurst({ event, x: e?.nativeEvent?.locationX, y: e?.nativeEvent?.locationY });
    if (event !== 'tap') triggerFlash();
    if (event === 'circle' || event === 'complete') setWater({ rich: event === 'complete' });
  };
  const tree = state ? activeTree(state) : null;
  const drop = state?.pendingDrops?.[0] || null;
  const dropKey = drop ? `${state.pendingDrops.length}:${drop.species}:${drop.reason}` : null;
  const seedTotal = state ? Object.values(state.seeds || {}).reduce((sum, n) => sum + n, 0) : 0;
  const stageLabel = tree ? pick(stageName(tree.species, tree.stage), lang) : '';
  const treeSpecies = tree ? SPECIES.find(s => s.id === tree.species) : null;
  const speciesLabel = treeSpecies ? pick(treeSpecies, lang) : '';
  const ratio = tree ? growthRatio(tree) : 0;
  // Окно «после намаза»: проверяется на каждой отрисовке, а они идут на каждое
  // нажатие и на смену подсказки, поэтому отдельный таймер не нужен.
  const afterPrayer = afterPrayerNow(new Date(), AFTER_PRAYER.minutes);
  const azkarSet = azkarPeriod ? SETS.find(set => set.id === dailyAzkarSetId(azkarPeriod)) : null;
  const friday = isFridayNow();
  const slot = !state ? null
    : friday && state.selectedDhikr !== 'set:friday'
      ? { id: 'set:friday', label: t('tasbih_slot_friday') }
      : !azkarSet && afterPrayer && state.selectedDhikr !== 'set:after_prayer'
        ? { id: 'set:after_prayer', label: t('tasbih_slot_after_prayer') }
        : null;
  // Длинный азкар прокручивается в той же области над счётчиком.
  const longText = (item.arabic || '').length > 48 || phrase.length > 80;
  const onTreeLayout = e => {
    const { width, height } = e.nativeEvent.layout;
    setTreeSize(prev => (Math.abs(prev.width - width) < 0.5 && Math.abs(prev.height - height) < 0.5 ? prev : { width, height }));
  };
  // Геометрия дерева в координатах области: из неё эффекты знают, где крона и корень.
  const treeSpeciesId = tree?.species;
  const treeStage = tree?.stage;
  const geo = useMemo(() => (treeSpeciesId ? treeGeometry(treeSpeciesId, treeStage, treeSize) : null),
    [treeSpeciesId, treeStage, treeSize]);
  const rootY = geo?.root.y;
  const breathStyle = useMemo(() => wateringBreath(watering, rootY), [watering, rootY]);

  if (azkar) {
    return <AzkarScreen initialPeriod={azkarPeriod ?? undefined}
      onClose={() => setAzkar(false)} onStart={state ? period => {
        const id = dailyAzkarSetId(period);
        if (state.selectedDhikr !== id) select(id);
        setAzkar(false);
      } : undefined} />;
  }

  return (
    // Свой фон — сад, а не сцена обоев главного экрана: на пейзаже обоев
    // дерево того же цвета тонуло, а у сада середина пустая, и дерево в ней
    // главное.
    // Свой сад у тасбиха — для обычных тем: их рисунок спорил с деревом.
    // Живая абстрактная тема не спорит, поэтому тасбих берёт её.
    <ThemedBackground scene={patternKind(appearance?.pattern) === 'live' ? null : GARDEN_SCENE}>
      <View style={{ flex: 1 }} {...swipe.panHandlers}>
        {/* Полоса у левого края — классический жест «назад» из iOS: палец ставится
            на кромку и ведётся вправо. Отдельная полоса надёжнее общего жеста: её
            не перехватывают ни дерево, ни прокрутка. */}
        <View style={styles.edge} {...edge.panHandlers} />
      <SafeAreaView style={styles.safe} onAccessibilityEscape={onClose}>
        {/* Шапка: закрыть — режим — сад. Названия экрана нет: о том, где
            человек находится, говорит дерево, а строка режима нужнее. */}
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('tasbih_close')}
            onPress={onClose} style={styles.iconButton} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
            <Icon name="close" size={22} color={COLORS.text} />
          </Pressable>

          {state ? (
            <Pressable style={styles.pillWrap} accessibilityRole="button" accessibilityState={{ expanded: selector }}
              accessibilityLabel={t('tasbih_mode_label', { name: modeLabel(state, t, lang) })}
              onPress={() => setSelector(true)}>
              <GlassView radius={RADIUS.pill} style={styles.pill}>
                <Text style={[styles.pillText, { color: accent }]} numberOfLines={1}>{modeLabel(state, t, lang)}</Text>
                <Icon name="down" size={14} color={accent} />
              </GlassView>
            </Pressable>
          ) : <View style={styles.pillWrap} />}

          <Pressable accessibilityRole="button"
            accessibilityLabel={seedTotal > 0
              ? t('tasbih_garden_seeds', { n: seedTotal })
              : t('garden_title')}
            onPress={() => setGarden(true)} style={styles.iconButton} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
            <Icon name="leaf" size={22} color={COLORS.text} />
            {seedTotal > 0 && <View style={[styles.badge, { backgroundColor: accent }]}>
              <Text style={styles.badgeText}>{seedTotal > 99 ? '99+' : seedTotal}</Text>
            </View>}
          </Pressable>
        </View>

        <MotionReveal visible={!!state && !!azkarSet}>
          <Pressable accessibilityRole="button" disabled={!azkarSet || !state}
            accessibilityState={{ selected: !!azkarSet && azkarSet.id === state?.selectedDhikr }}
            onPress={() => {
              if (azkarSet && state?.selectedDhikr !== azkarSet.id) { hapticLight(); select(azkarSet.id); }
            }} style={styles.slotWrap}>
            <View style={[styles.slot, styles.azkarSlot, { borderColor: accent }]}>
              <Icon name="azkar" size={15} color={accent} />
              <Text style={[styles.slotText, { color: accent }]}>
                {pick(azkarSet, lang)}{azkarSet && azkarSet.id !== state?.selectedDhikr ? '  ›' : ''}
              </Text>
            </View>
          </Pressable>
        </MotionReveal>

        {slot && (
          <Pressable accessibilityRole="button" accessibilityLabel={slot.label.replace('›', '').trim()}
            onPress={() => { hapticLight(); select(slot.id); }} style={styles.slotWrap}>
            <View style={[styles.slot, { borderColor: accent }]}>
              <Text style={[styles.slotText, { color: accent }]} numberOfLines={1}>{slot.label}</Text>
            </View>
          </Pressable>
        )}

        {error && <Pressable onPress={retry} accessibilityRole="button" style={styles.error}>
          <Text style={styles.caption}>{t('tasbih_error')}</Text>
        </Pressable>}

        {!state ? <ActivityIndicator style={{ flex: 1 }} color={accent} /> : (
          <>
            <Animated.View style={[styles.words, { height: wordsHeight, opacity: textFade }]}>
              <ScrollView key={item.id} style={styles.wordsScroll} contentContainerStyle={styles.wordsContent}
                persistentScrollbar={longText}>
              {!!item.arabic && (longText
                ? <Text style={[styles.arabic, ARABIC.sm]} accessibilityLanguage="ar">{item.arabic}</Text>
                : <ArabicFitText style={styles.arabic} accessibilityLanguage="ar"
                  base={ARABIC.lg} min={22} maxLines={2} maxHeight={ARABIC_BLOCK}>{item.arabic}</ArabicFitText>)}
              <Text style={[styles.phrase, longText && styles.phraseLong]}>{phrase}</Text>
              {!!translation && <Text style={styles.translation}>{translation}</Text>}
              </ScrollView>
              {longText && (
                <Pressable accessibilityRole="button" onPress={() => setTextOpen(true)} style={styles.fullTextButton}>
                  <Text style={[styles.slotText, { color: accent }]}>{t('tasbih_full_text')}</Text>
                </Pressable>
              )}
            </Animated.View>

            <Animated.View style={[styles.counter, { transform: [{ scale: reduceMotion ? 1 : flashScale }] }]}>
              <View style={styles.counterRow}>
                <Animated.View pointerEvents="none" style={[styles.counterGlow, { opacity: flashGlow, backgroundColor: accent }]} />
                <Text style={[styles.count, { color: accent }]}>{state.currentDhikrCount}</Text>
                {item.target != null && <Text style={styles.target}>/ {item.target}</Text>}
              </View>
              {/* Полоса и точки держат своё место, даже когда их нечем
                  заполнить: иначе цифра прыгает при смене режима. */}
              <View style={styles.progressTrack}>
                {item.target != null && <View style={[styles.progressFill, {
                  width: `${clamp01(state.currentDhikrCount / item.target) * 100}%`, backgroundColor: accent,
                }]} />}
              </View>
              <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no">
                {isSequenceMode(state) && sequenceSteps(state).map((d, index) => (
                  <View key={`${index}:${d.id}`} style={[styles.dot, {
                    backgroundColor: index === state.currentDhikrIndex ? accent : COLORS.textMuted,
                    opacity: index === state.currentDhikrIndex ? 1 : 0.35,
                  }]} />
                ))}
              </View>
            </Animated.View>

            <Pressable onPress={onTap} style={styles.treeArea} onLayout={onTreeLayout}
              accessibilityRole="button"
              accessibilityLabel={`${t('tasbih_name')}. ${phrase}. ${state.currentDhikrCount}${item.target != null ? ` ${t('tasbih_of')} ${item.target}` : ''}`}
              accessibilityHint={t('tasbih_tap_hint')}>
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, reduceMotion ? null : breathStyle]}>
                {tree && <TreeView species={tree.species} stage={tree.stage} pulse={pulse} reduceMotion={reduceMotion} />}
              </Animated.View>
              {!!geo && <LeafBurst geo={geo} burst={burst} reduceMotion={reduceMotion} />}
              {!!geo && <WateringCan geo={geo} water={water} progress={watering} reduceMotion={reduceMotion} />}
              {drop && <SeedDrop key={dropKey} drop={drop} reduceMotion={reduceMotion} onDone={ackDrop} />}
            </Pressable>

            <View style={styles.footer}>
              {!state.hasSeenTasbihHint ? (
                <Text style={styles.hint}>{t('tasbih_first_hint')}</Text>
              ) : (
                <>
                  {tree && <Text style={styles.stageLine}>{speciesLabel} · {stageLabel}</Text>}
                  {seedTotal > 0 ? (
                    <Text style={styles.plantHint} numberOfLines={1}>{t('tasbih_plant_hint')}</Text>
                  ) : tree && ratio < 1 && (
                    <View style={styles.growthTrack}>
                      <View style={[styles.growthFill, { width: `${ratio * 100}%`, backgroundColor: accent }]} />
                    </View>
                  )}
                </>
              )}
            </View>
          </>
        )}
      </SafeAreaView>
      </View>

      <DhikrSheet visible={selector} onClose={() => setSelector(false)} state={state}
        select={select} addCustom={addCustom} removeCustom={removeCustom} setCircleLimit={setCircleLimit} setSequence={setSequence}
        onOpenAzkar={() => { setSelector(false); setAzkar(true); }} />

      <DraggableSheet visible={textOpen} onClose={() => setTextOpen(false)} title={t('tasbih_full_text')} maxHeightPct={0.92}>
        <View style={styles.fullText}>
          {!!item.arabic && <Text style={styles.arabic} accessibilityLanguage="ar">{item.arabic}</Text>}
          <Text style={styles.phrase}>{phrase}</Text>
          {!!translation && <Text style={styles.translation}>{translation}</Text>}
        </View>
      </DraggableSheet>

      <GardenSheet visible={garden} onClose={() => setGarden(false)} state={state} plant={plant} setActive={setActive} />
    </ThemedBackground>
  );
}

// Фон экрана — обои приложения, и у сцен есть светлые места: текст над ними
// получает ту же мягкую тень, что и на главном экране.
const LEGIBLE = { textShadowColor: 'rgba(8,18,16,0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 };

const styles = StyleSheet.create({
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 28, zIndex: 10 },
  safe: { flex: 1, paddingHorizontal: SPACING.lg },
  header: { height: 48, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.surface },
  pillWrap: { flex: 1, alignItems: 'center' },
  pill: { height: 36, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: SPACING.md, maxWidth: '100%' },
  pillText: { ...TYPE.callout, fontWeight: '600', flexShrink: 1 },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  badgeText: { ...TYPE.caption, fontSize: 10, lineHeight: 12, color: COLORS.navy, fontWeight: '700' },

  // Высота с запасом на арабский в две строки (ARABIC_BLOCK) над транскрипцией в
  // две строки и переводом в одну.
  words: { overflow: 'hidden', flexShrink: 0 },
  wordsScroll: { flex: 1 },
  fullTextButton: { minHeight: 44, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: SPACING.md },
  fullText: { gap: SPACING.md, paddingBottom: SPACING.md },
  wordsContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: SPACING.xs, paddingVertical: SPACING.xs },
  slotWrap: { alignItems: 'center', marginTop: SPACING.xs },
  slot: { minHeight: 34, paddingHorizontal: SPACING.md, borderRadius: RADIUS.pill, borderWidth: 1, justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  azkarSlot: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  slotText: { ...LEGIBLE, ...TYPE.caption, fontSize: 13, fontWeight: '600' },
  arabic: { ...LEGIBLE, ...ARABIC.lg, fontFamily: FONTS.arabic, color: COLORS.text, textAlign: 'center' },
  phrase: { ...LEGIBLE, ...TYPE.subhead, color: COLORS.text, textAlign: 'center', marginTop: SPACING.xs },
  // Транскрипция длинного азкара целиком, без обрезки.
  phraseLong: { fontSize: 15, lineHeight: 20 },
  translation: { ...LEGIBLE, ...TYPE.callout, color: COLORS.textMuted, textAlign: 'center', marginTop: 2 },

  counter: { alignItems: 'center', height: 92, justifyContent: 'center' },
  counterRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  counterGlow: {
    position: 'absolute', left: -SPACING.lg, right: -SPACING.lg, top: -SPACING.sm, bottom: -SPACING.sm,
    borderRadius: RADIUS.lg,
  },
  count: { ...LEGIBLE, ...TYPE.display, ...TYPE.mono },
  target: { ...TYPE.subhead, color: COLORS.textMuted, marginBottom: 4 },
  progressTrack: { width: 160, height: 3, borderRadius: RADIUS.pill, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: SPACING.sm, marginBottom: SPACING.sm, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: RADIUS.pill },
  dots: { flexDirection: 'row', gap: 6, height: 6, alignItems: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3 },

  treeArea: { flex: 1, width: '100%', alignSelf: 'center', minHeight: 0 },

  footer: { alignItems: 'center', height: 68, justifyContent: 'center' },
  hint: { ...LEGIBLE, ...TYPE.callout, color: COLORS.textMuted, textAlign: 'center' },
  plantHint: { ...LEGIBLE, ...TYPE.caption, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.xs },
  stageLine: { ...LEGIBLE, ...TYPE.callout, color: COLORS.text },
  growthTrack: { width: 160, height: 3, borderRadius: RADIUS.pill, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: SPACING.xs, overflow: 'hidden' },
  growthFill: { height: '100%', borderRadius: RADIUS.pill },
  caption: { ...TYPE.callout, color: COLORS.text },
  error: { paddingVertical: SPACING.sm },
});
