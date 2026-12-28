import {
  DAILY_GOAL_BONUS_XP,
  DAILY_GOAL_POINTS,
  EFFORT_POINTS,
  WEEKLY_TARGET_BONUS_MULTIPLIER,
  XP_PER_LEVEL,
} from '@/config/balance';

import type { DayKey, Effort, TaskEventType } from './types';

interface ScoredEvent {
  type: TaskEventType;
  day: DayKey;
  effort: Effort;
  targetReached: boolean;
}

export interface LevelProgress {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
}

export function pointsByDay(events: ScoredEvent[]): Map<DayKey, number> {
  const points = new Map<DayKey, number>();
  for (const event of events) {
    if (event.type !== 'complete') continue;
    const effortPoints = EFFORT_POINTS[event.effort];
    const bonus = event.targetReached ? effortPoints * WEEKLY_TARGET_BONUS_MULTIPLIER : 0;
    points.set(event.day, (points.get(event.day) ?? 0) + effortPoints + bonus);
  }
  return points;
}

export function totalXp(dailyPoints: Map<DayKey, number>): number {
  let xp = 0;
  for (const points of dailyPoints.values()) {
    xp += points;
    if (points >= DAILY_GOAL_POINTS) xp += DAILY_GOAL_BONUS_XP;
  }
  return xp;
}

export function levelFor(xp: number): LevelProgress {
  let level = 1;
  let remaining = xp;
  while (remaining >= level * XP_PER_LEVEL) {
    remaining -= level * XP_PER_LEVEL;
    level += 1;
  }
  return { level, xpIntoLevel: remaining, xpForNextLevel: level * XP_PER_LEVEL };
}
