import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Text from '../components/AppText';
import GlassView from '../components/GlassView';
import ScreenWrapper from '../components/ScreenWrapper';
import { TAB_ISLAND } from '../components/GlassTabBar';
import { azkarFor } from '../constants/azkar';
import { ARABIC, COLORS, FONTS, RADIUS, SPACING, TYPE } from '../constants/theme';
import { useLang } from '../i18n/LanguageContext';
import { pick } from '../i18n/languages';
import { useAppearance } from '../utils/AppearanceContext';
import { useAppSettings } from '../utils/AppSettingsContext';
import { EVENING_AZKAR_HOUR } from '../utils/azkarReminder';
import { useTabSwipe } from '../utils/useTabSwipe';

const PERIODS = ['morning', 'evening'];

export default function AzkarScreen({ route }) {
  const { t, lang } = useLang();
  const { accent } = useAppearance();
  const { azkarReminder, toggleAzkarReminder, azkarReminderReady } = useAppSettings();
  const { bottom } = useSafeAreaInsets();
  const swipe = useTabSwipe('Azkar');
  const requested = route.params?.period;
  const notificationKey = route.params?.notificationKey;
  const [period, setPeriod] = useState(() => PERIODS.includes(requested) ? requested : new Date().getHours() < 12 ? 'morning' : 'evening');
  const scroll = useRef(null);

  useEffect(() => {
    if (PERIODS.includes(requested)) {
      setPeriod(requested);
      scroll.current?.scrollTo({ y: 0, animated: false });
    }
  }, [requested, notificationKey]);

  const reminderLabel = t('azkar_reminder', { time: EVENING_AZKAR_HOUR + ':00' });
  return (
    <ScreenWrapper plain swipeHandlers={swipe}>
      <Text accessibilityRole="header" style={styles.title}>{t('tab_azkar')}</Text>
      <View style={styles.segment}>
        {PERIODS.map(option => (
          <Pressable key={option} accessibilityRole="tab" accessibilityState={{ selected: option === period }}
            style={[styles.segmentItem, option === period && { borderColor: accent }]}
            onPress={() => {
              setPeriod(option);
              scroll.current?.scrollTo({ y: 0, animated: false });
            }}>
            <Text style={[styles.segmentText, option === period && { color: accent }]}>
              {t(option === 'morning' ? 'azkar_morning' : 'azkar_evening')}
            </Text>
          </Pressable>
        ))}
      </View>
      <ScrollView ref={scroll} contentContainerStyle={[styles.list, { paddingBottom: bottom + TAB_ISLAND.height + 24 }]}
        showsVerticalScrollIndicator={false}>
        {period === 'evening' && (
          <GlassView radius={RADIUS.md} style={styles.card}>
            <View style={styles.reminder}>
              <Text style={styles.reminderLabel}>{reminderLabel}</Text>
              <Switch accessibilityLabel={reminderLabel} value={azkarReminder}
                trackColor={{ true: accent }} onValueChange={toggleAzkarReminder} />
            </View>
            {azkarReminder && azkarReminderReady === false && (
              <Text accessibilityLiveRegion="polite" style={styles.meaning}>{t('azkar_reminder_unavailable')}</Text>
            )}
          </GlassView>
        )}
        {azkarFor(period).map(entry => (
          <GlassView key={entry.key} radius={RADIUS.lg} style={styles.card}>
            <Text accessibilityLanguage="ar" style={styles.arabic}>{entry.arabic}</Text>
            <Text style={styles.meaning}>{pick(entry, lang)}</Text>
            <View style={styles.metadata}>
              <Text style={styles.repetitions}>× {entry.repetitions}</Text>
              <Pressable accessibilityRole="link" onPress={() => Linking.openURL(entry.url).catch(() => {})}
                style={styles.source}>
                <Text style={[styles.repetitions, { color: accent }]}>{entry.source} ↗</Text>
              </Pressable>
            </View>
          </GlassView>
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: { ...TYPE.title, color: COLORS.text, marginVertical: SPACING.md },
  segment: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  segmentItem: { flex: 1, borderRadius: RADIUS.md, padding: SPACING.sm, minHeight: 44,
    justifyContent: 'center', borderWidth: 1, borderColor: 'transparent', backgroundColor: COLORS.surface },
  segmentText: { ...TYPE.callout, color: COLORS.textMuted, textAlign: 'center' },
  list: { gap: SPACING.md },
  card: { padding: SPACING.md },
  arabic: { ...ARABIC.lg, fontFamily: FONTS.arabic, color: COLORS.text, textAlign: 'right', writingDirection: 'rtl' },
  meaning: { ...TYPE.callout, color: COLORS.textMuted, marginTop: SPACING.sm },
  metadata: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
  repetitions: { ...TYPE.caption, color: COLORS.textMuted },
  source: { minHeight: 44, justifyContent: 'center' },
  reminder: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  reminderLabel: { ...TYPE.callout, flex: 1, color: COLORS.text },
});
