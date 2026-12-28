import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  SchedulableTriggerInputTypes,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';

import type { PlannedReminder } from '@/domain/reminders';

const CHANNEL_ID = 'reminders';

/** Call once at startup: shows notifications while the app is open and creates the Android channel. */
export function configureNotifications() {
  setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Reminders',
    importance: AndroidImportance.DEFAULT,
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  const { granted } = await requestPermissionsAsync();
  return granted;
}

let pendingReplace = Promise.resolve();

/** Runs replacements one at a time, so overlapping calls can't leave duplicate notifications. */
export function replaceScheduledReminders(reminders: PlannedReminder[]) {
  pendingReplace = pendingReplace.then(() => replaceNow(reminders)).catch(console.warn);
  return pendingReplace;
}

async function replaceNow(reminders: PlannedReminder[]) {
  await cancelAllScheduledNotificationsAsync();
  for (const reminder of reminders) {
    await scheduleNotificationAsync({
      content: { title: reminder.title, body: reminder.body },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: reminder.time,
        channelId: CHANNEL_ID,
      },
    });
  }
}
