import { useEffect } from 'react';

import { DAILY_GOAL_POINTS } from '@/config/balance';
import { SPECIES } from '@/game/companion';
import { updateTodayWidget } from '@/services/widget';
import type { TodayWidgetProps } from '@/widgets/today-widget';

import { useCompanion } from './use-companion';
import { useProgress } from './use-progress';
import { useActiveTasks } from './use-tasks';
import { useToday } from './use-today';

/** Keeps the home screen widget showing the current streak, goal and companion. */
export function useWidgetSync() {
  const today = useToday();
  const tasks = useActiveTasks();
  const { loaded, todayPoints, streak } = useProgress();
  const { companion, stage } = useCompanion();

  const props: TodayWidgetProps = {
    creature: companion ? SPECIES[companion.species].stages[stage.index] : '🥚',
    streak: streak.current,
    doneToday: streak.doneToday,
    todayPoints,
    dailyGoal: DAILY_GOAL_POINTS,
    dueCount: tasks.filter((task) => task.nextDueDay !== null && task.nextDueDay <= today).length,
  };

  // Compare by content, so the widget only updates when what it shows changes.
  const snapshot = JSON.stringify(props);
  useEffect(() => {
    if (loaded) updateTodayWidget(JSON.parse(snapshot));
  }, [loaded, snapshot]);
}
