import type { Effort } from '@/domain/types';

export const EFFORT_POINTS: Record<Effort, number> = {
  trivial: 5,
  small: 10,
  medium: 20,
  large: 40,
  epic: 80,
};

/** Completions before this hour count toward the previous day. */
export const DAY_ROLLOVER_HOUR = 4;

export const DAILY_GOAL_POINTS = 50;
export const DAILY_GOAL_BONUS_XP = 25;

/** Reaching level N+1 from level N costs N * XP_PER_LEVEL. */
export const XP_PER_LEVEL = 100;

/** A freeze is earned for every this many streak days in a row. */
export const STREAK_DAYS_PER_FREEZE = 7;
export const MAX_FREEZES = 2;

/** Extra share of coins earned on a day the daily goal is hit (the companion is thriving). */
export const THRIVING_COIN_BONUS = 0.1;

/** Relative chance of each rarity dropping from the daily gift. */
export const GIFT_RARITY_WEIGHTS = {
  common: 70,
  rare: 25,
  epic: 5,
};

/** Finishing a "times a week" target pays this many times the task's effort points on top. */
export const WEEKLY_TARGET_BONUS_MULTIPLIER = 3;

/** How many permanent and temporary items the shop stocks each week. */
export const SHOP_WEEKLY_PERMANENT = 4;
export const SHOP_WEEKLY_TEMPORARY = 3;

/** Shop prices move up or down by at most this fraction, changing each day. */
export const SHOP_PRICE_SWING = 0.1;
