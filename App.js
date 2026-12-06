import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { AZKAR_TAG, cancelLegacyAzkarReminder, EVENING_AZKAR_TAG } from './src/utils/azkarReminder';
import { KAHF_TAG } from './src/utils/kahfReminder';
import { KAHF, loadKahf } from './src/utils/fridayKahf';
import { getSurahList } from './src/utils/quranApi';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Notifications from 'expo-notifications';

import GlassTabBar from './src/components/GlassTabBar';
import PrayerTimesScreen from './src/screens/PrayerTimesScreen';
import QiblaScreen from './src/screens/QiblaScreen';
import QuranStack from './src/navigation/QuranStack';
import ReadingScreen from './src/screens/ReadingScreen';
import { COLORS } from './src/constants/theme';
import { LanguageProvider, useLang } from './src/i18n/LanguageContext';
import { LocationProvider } from './src/utils/LocationContext';
import { QuranPrefsProvider } from './src/utils/QuranPrefsContext';
import { AppSettingsProvider } from './src/utils/AppSettingsContext';
import { AppearanceProvider } from './src/utils/AppearanceContext';
import { TasbihProvider } from './src/tasbih/useTasbih';
import { loadStoredTables } from './src/utils/timesServer';

const Tab = createBottomTabNavigator();

// Нажатие на уведомление о суре аль-Кахф открывает саму суру в пятничном режиме
// (учёт отдельно от ежедневного чтения). Работает и при холодном старте:
// последнее нажатое уведомление забирается, когда навигация готова.
const navigationRef = createNavigationContainerRef();
let lastOpenedNotification = null;
async function openNotification(response) {
  const notification = response?.notification;
  const request = notification?.request;
  const data = request?.content?.data;
  const tag = data?.tag;
  const azkar = tag === AZKAR_TAG || tag === EVENING_AZKAR_TAG;
  if ((!azkar && tag !== KAHF_TAG) || !navigationRef.isReady()) return;
  const key = `${request.identifier}:${notification.date}`;
  if (lastOpenedNotification === key) return;
  lastOpenedNotification = key;
  await Notifications.clearLastNotificationResponseAsync().catch(() => {});
  if (azkar) {
    navigationRef.navigate('Prayer', { azkarNotificationKey: key, azkarNotificationPeriod: data.period === 'morning' ? 'morning' : 'evening' });
    return;
  }
  let surah = KAHF;
  try { surah = (await getSurahList()).find(x => x.number === KAHF.number) || KAHF; } catch {}
  const progress = await loadKahf();
  navigationRef.navigate('Quran', { screen: 'SurahReader', initial: false,
    params: { surah, friday: true, jumpToAyah: !progress.done ? progress.ayah || undefined : undefined } });
}
async function openFromLastNotification() {
  try { await openNotification(await Notifications.getLastNotificationResponseAsync()); } catch {}
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    // shouldShowAlert устарел в expo-notifications 0.32 и молча игнорируется:
    // баннер и строка в центре уведомлений включаются отдельными ключами.
    shouldShowBanner: true, shouldShowList: true,
    shouldPlaySound: true, shouldSetBadge: false,
  }),
});

function Tabs() {
  const { t } = useLang();
  return (
    <Tab.Navigator
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false, lazy: true }}
    >
      <Tab.Screen name="Prayer" component={PrayerTimesScreen} options={{ tabBarLabel: t('tab_prayer') }} />
      <Tab.Screen name="Qibla" component={QiblaScreen} options={{ tabBarLabel: t('tab_qibla') }} />
      <Tab.Screen name="Quran" component={QuranStack} options={{ tabBarLabel: t('tab_quran') }} />
      <Tab.Screen name="Read" component={ReadingScreen} options={{ tabBarLabel: t('tab_read') }} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      openNotification(response).catch(() => {});
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    (async () => {
      // Шрифты не загружаются: Amiri в репозитории нет, а статический require
      // несуществующего файла Metro не собирает вовсе. Арабский текст рисуется
      // системным шрифтом — на iOS это SF Arabic, он для этого и предназначен.
      // Графики, скачанные с сервера раньше, ставятся до первого расчёта
      // времён: иначе первый экран показал бы время по запасному способу и
      // сразу пересчитался. Ошибок функция не бросает.
      await loadStoredTables();
      await cancelLegacyAzkarReminder();
      await requestNotifPermission();
      setReady(true);
    })();
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.navyDeep, justifyContent: 'center' }}>
        <ActivityIndicator color={COLORS.accent} size="large" />
      </View>
    );
  }

  return (
    <LanguageProvider>
      <AppearanceProvider>
        <AppSettingsProvider>
          <LocationProvider>
            <QuranPrefsWrapper>
              <TasbihProvider>
                <NavigationContainer ref={navigationRef} onReady={openFromLastNotification}>
                  <Tabs />
                </NavigationContainer>
              </TasbihProvider>
            </QuranPrefsWrapper>
          </LocationProvider>
        </AppSettingsProvider>
      </AppearanceProvider>
    </LanguageProvider>
  );
}

function QuranPrefsWrapper({ children }) {
  const { lang } = useLang();
  return <QuranPrefsProvider lang={lang}>{children}</QuranPrefsProvider>;
}

async function requestNotifPermission() {
  try { await Notifications.requestPermissionsAsync(); } catch (_e) {}
}
