import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { taskEvents } from '@/db/schema';
import { levelFor, pointsByDay, totalXp } from '@/domain/scoring';
import { computeStreak } from '@/domain/streak';
import { coinsEarned } from '@/game/economy';

import { useToday } from './use-today';

export function useProgress() {
  const today = useToday();
  const { data: events, updatedAt } = useLiveQuery(
    db
      .select({
        type: taskEvents.type,
        day: taskEvents.day,
        effort: taskEvents.effort,
        targetReached: taskEvents.targetReached,
      })
      .from(taskEvents),
  );

  const dailyPoints = pointsByDay(events);
  const xp = totalXp(dailyPoints);

  return {
    loaded: updatedAt !== undefined,
    dailyPoints,
    completedCount: events.filter((event) => event.type === 'complete').length,
    targetsHit: events.filter((event) => event.targetReached).length,
    todayPoints: dailyPoints.get(today) ?? 0,
    streak: computeStreak(new Set(dailyPoints.keys()), today),
    xp,
    level: levelFor(xp),
    coinsEarned: coinsEarned(dailyPoints),
  };
}
