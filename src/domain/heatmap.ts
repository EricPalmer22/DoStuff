import { DAILY_GOAL_POINTS } from '@/config/balance';

import { addDays, weekdayOf } from './day';
import type { DayKey } from './types';

export interface HeatmapDay {
  day: DayKey;
  points: number;
  /** 0 = nothing, 1 = some, 2 = half the goal, 3 = goal hit, 4 = double the goal. */
  intensity: 0 | 1 | 2 | 3 | 4;
  frozen: boolean;
  future: boolean;
}

/** Columns of Sunday-to-Saturday weeks, oldest first, ending with the current week. */
export function buildHeatmap(
  dailyPoints: Map<DayKey, number>,
  frozenDays: DayKey[],
  today: DayKey,
  weekCount: number,
): HeatmapDay[][] {
  const frozen = new Set(frozenDays);
  const firstSunday = addDays(today, -weekdayOf(today) - (weekCount - 1) * 7);

  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = addDays(firstSunday, week * 7 + weekday);
      const points = dailyPoints.get(day) ?? 0;
      return {
        day,
        points,
        intensity: intensityFor(points),
        frozen: frozen.has(day),
        future: day > today,
      };
    }),
  );
}

function intensityFor(points: number): HeatmapDay['intensity'] {
  if (points >= DAILY_GOAL_POINTS * 2) return 4;
  if (points >= DAILY_GOAL_POINTS) return 3;
  if (points >= DAILY_GOAL_POINTS / 2) return 2;
  if (points > 0) return 1;
  return 0;
}
