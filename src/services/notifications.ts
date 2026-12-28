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

/** Resolves to our channel's id, or undefined to fall back to Expo's default channel. */
let reminderChannel: Promise<string | undefined> = Promise.resolve(undefined);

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
  // Expo Go on Android can reject this call, so reminders must not depend on it succeeding.
  reminderChannel = setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Reminders',
    importance: AndroidImportance.DEFAULT,
  }).then(
    () => CHANNEL_ID,
    (error) => {
      console.info('Using the default notification channel:', error);
      return undefined;
    },
  );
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
  const channelId = await reminderChannel;
  await cancelAllScheduledNotificationsAsync();
  for (const reminder of reminders) {
    await scheduleNotificationAsync({
      content: { title: reminder.title, body: reminder.body },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: reminder.time,
        channelId,
      },
    });
  }
}
