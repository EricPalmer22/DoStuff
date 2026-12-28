import { useEffect } from 'react';

import { planReminders } from '@/domain/reminders';
import { replaceScheduledReminders } from '@/services/notifications';

import { useCompanion } from './use-companion';
import { useProgress } from './use-progress';
import { useSettings } from './use-settings';
import { useActiveTasks } from './use-tasks';
import { useToday } from './use-today';

/** Keeps the phone's scheduled reminders in step with the tasks, streak and settings. */
export function useReminderSync() {
  const today = useToday();
  const settings = useSettings();
  const tasks = useActiveTasks();
  const { streak } = useProgress();
  const { companion } = useCompanion();

  const reminders = settings
    ? planReminders({
        settings,
        tasks,
        today,
        now: new Date(),
        doneToday: streak.doneToday,
        streak: streak.current,
        companionName: companion?.name,
      })
    : [];

  // Compare by content, so rescheduling only happens when the plan actually changes.
  const plan = JSON.stringify(reminders);
  useEffect(() => {
    replaceScheduledReminders(JSON.parse(plan));
  }, [plan]);
}
