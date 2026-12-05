import * as Notifications from 'expo-notifications';
import { ensurePermission } from './prayerNotifications';

export const EVENING_AZKAR_TAG = 'evening-azkar';
export const EVENING_AZKAR_HOUR = 19;
let pending = Promise.resolve();

export function syncEveningAzkar(enabled, { title, body }) {
  // A fixed identifier takes one notification slot. Serialize rapid toggles
  // so a late permission response cannot re-enable a switched-off reminder.
  pending = pending.then(async () => {
    try {
      if (!enabled) {
        await Notifications.cancelScheduledNotificationAsync(EVENING_AZKAR_TAG);
        return true;
      }
      if (!(await ensurePermission())) return false;
      await Notifications.scheduleNotificationAsync({
        identifier: EVENING_AZKAR_TAG,
        content: { title, body, sound: true, data: { tag: EVENING_AZKAR_TAG } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: EVENING_AZKAR_HOUR, minute: 0 },
      });
      return true;
    } catch {
      return false;
    }
  });
  return pending;
}
