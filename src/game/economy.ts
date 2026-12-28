import { DAILY_GOAL_BONUS_XP, DAILY_GOAL_POINTS, THRIVING_COIN_BONUS } from '@/config/balance';
import type { DayKey } from '@/domain/types';

/** Coins match XP earned each day, with a bonus on days the companion was thriving. */
export function coinsEarned(dailyPoints: Map<DayKey, number>): number {
  let coins = 0;
  for (const points of dailyPoints.values()) {
    coins +=
      points >= DAILY_GOAL_POINTS
        ? Math.round((points + DAILY_GOAL_BONUS_XP) * (1 + THRIVING_COIN_BONUS))
        : points;
  }
  return coins;
}
