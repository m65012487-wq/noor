import AsyncStorage from '@react-native-async-storage/async-storage';
import { dayDiff, loadJSON } from './helpers';
import { advanceStreak, consecutiveGoalDays, hasTreeProtection } from './streakFreeze';

let pending = Promise.resolve();

// Перелистывание и смена цели могут совпасть. Зачёт на одну дату только один.
export function creditReadingGoal(day, goal, protection) {
  const task = pending.then(async () => {
    const [progress, history, streak, lastGoalDay, freezes] = await Promise.all([
      loadJSON('readProgress', {}), loadJSON('goalHistory', {}), loadJSON('streakCount', 0),
      loadJSON('lastGoalDay', null), loadJSON('streakFreezes', 0),
    ]);
    if ((progress[day] || 0) < goal || history[day] || lastGoalDay >= day) return null;
    history[day] = true;
    const result = advanceStreak({ streak, freezes,
      gap: lastGoalDay ? dayDiff(day, lastGoalDay) : null,
      treeProtected: hasTreeProtection(protection, lastGoalDay, day),
      consecutiveDays: consecutiveGoalDays(history, day) });
    await AsyncStorage.multiSet([
      ['goalHistory', JSON.stringify(history)], ['streakCount', JSON.stringify(result.streak)],
      ['streakFreezes', JSON.stringify(result.freezes)], ['lastGoalDay', JSON.stringify(day)],
    ]);
    return result;
  });
  pending = task.catch(() => {});
  return task;
}
