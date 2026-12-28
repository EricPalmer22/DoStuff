import { useEffect } from 'react';

import { todayWidgetProps, updateTodayWidget } from '@/services/widget';

import { useCompanion } from './use-companion';
import { useProgress } from './use-progress';
import { useActiveTasks } from './use-tasks';
import { useToday } from './use-today';

/** Keeps the home screen widget showing the current streak, goal and companion. */
export function useWidgetSync() {
  const today = useToday();
  const tasks = useActiveTasks();
  const { loaded, dailyPoints } = useProgress();
  const { companion } = useCompanion();

  // Compare by content, so the widget only updates when what it shows changes.
  const snapshot = JSON.stringify(todayWidgetProps({ today, tasks, dailyPoints, companion }));
  useEffect(() => {
    if (loaded) updateTodayWidget(JSON.parse(snapshot));
  }, [loaded, snapshot]);
}
