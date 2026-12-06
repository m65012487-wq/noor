import * as Notifications from 'expo-notifications';

export const AZKAR_TAG = 'daily-azkar';
export const EVENING_AZKAR_TAG = 'evening-azkar';

// Remove the fixed 19:00 reminder left on devices that update from older builds.
export async function cancelLegacyAzkarReminder() {
  try {
    await Notifications.cancelScheduledNotificationAsync(EVENING_AZKAR_TAG);
  } catch {
    // The local scheduler is unavailable on some platforms.
  }
}
