import { AndroidImportance } from 'expo-notifications';
import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import { type Habit, active, latest } from './model';
const web = Platform.OS === 'web';
const channelId = 'habit-reminders';
if (!web)
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
export async function request() {
  if (web) return false;
  if (Platform.OS === 'android')
    await N.setNotificationChannelAsync(channelId, {
      name: 'Habit reminders',
      importance: AndroidImportance.DEFAULT,
    });
  return (await N.requestPermissionsAsync()).granted;
}
export async function reconcile(habits: Habit[]) {
  if (web) return;
  const wanted = new Map<string, N.NotificationRequestInput>();
  for (const h of habits) {
    if (!active(h) || h.reminder === null) continue;
    const t = h.reminder;
    const dayList = latest(h).days;
    for (const d of dayList.length === 7 ? [-1] : dayList) {
      const clock = { hour: Math.floor(t / 60), minute: t % 60, channelId };
      const trigger: N.NotificationTriggerInput =
        d < 0
          ? { ...clock, type: N.SchedulableTriggerInputTypes.DAILY }
          : { ...clock, type: N.SchedulableTriggerInputTypes.WEEKLY, weekday: ((d + 1) % 7) + 1 };
      const identifier = 'ascend-' + h.id + '-' + d + '-' + t;
      wanted.set(identifier, {
        identifier,
        content: {
          title: 'Ascend',
          body: 'Time for your scheduled habit. Open Ascend to check in.',
          sound: 'default',
        },
        trigger,
      });
    }
  }
  if (wanted.size > 60)
    throw Error('Too many reminders. Turn off a reminder or choose a daily schedule.');
  const existing = await N.getAllScheduledNotificationsAsync();
  for (const n of existing) {
    if (!n.identifier.startsWith('ascend-') && !n.identifier.startsWith('mallow-')) continue;
    if (!wanted.delete(n.identifier)) await N.cancelScheduledNotificationAsync(n.identifier);
  }
  for (const item of wanted.values()) await N.scheduleNotificationAsync(item);
}
