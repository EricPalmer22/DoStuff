import type { ActivityInput } from '@shared/social';

import { DAILY_GOAL_POINTS } from '@/config/balance';
import { levelFor, totalXp } from '@/domain/scoring';
import type { DayKey, Effort } from '@/domain/types';

export interface Completion {
  eventId: number;
  day: DayKey;
  title: string;
  category: string;
  effort: Effort;
}

interface ActivityInputs {
  since: DayKey;
  completions: Completion[];
  dailyPoints: Map<DayKey, number>;
  trophies: { itemId: string; acquiredDay: DayKey }[];
  shareTitles: boolean;
}

/**
 * What friends see in the feed from `since` on, worked out from local history. Every entry has
 * a stable clientId, so publishing the same list twice changes nothing on the server.
 */
export function buildActivities(inputs: ActivityInputs): ActivityInput[] {
  const { since, completions, dailyPoints, trophies, shareTitles } = inputs;

  return [
    ...completions
      .filter((completion) => completion.day >= since)
      .map((completion) => ({
        clientId: `task:${completion.eventId}`,
        kind: 'task' as const,
        day: completion.day,
        category: completion.category,
        effort: completion.effort,
        ...(shareTitles && { title: completion.title }),
      })),
    ...[...dailyPoints]
      .filter(([day, points]) => day >= since && points >= DAILY_GOAL_POINTS)
      .map(([day]) => ({ clientId: `goal:${day}`, kind: 'goal' as const, day })),
    ...levelUps(dailyPoints, since),
    ...trophies
      .filter((trophy) => trophy.acquiredDay >= since)
      .map((trophy) => ({
        clientId: `trophy:${trophy.itemId}`,
        kind: 'trophy' as const,
        day: trophy.acquiredDay,
        itemId: trophy.itemId,
      })),
  ];
}

/** The level reached at the end of each day that raised it. */
function levelUps(dailyPoints: Map<DayKey, number>, since: DayKey): ActivityInput[] {
  const levelUps: ActivityInput[] = [];
  let xp = 0;
  let level = levelFor(0).level;

  for (const day of [...dailyPoints.keys()].sort()) {
    xp += totalXp(new Map([[day, dailyPoints.get(day) ?? 0]]));
    const newLevel = levelFor(xp).level;
    if (newLevel > level && day >= since) {
      levelUps.push({ clientId: `level:${newLevel}`, kind: 'level', day, level: newLevel });
    }
    level = newLevel;
  }
  return levelUps;
}
