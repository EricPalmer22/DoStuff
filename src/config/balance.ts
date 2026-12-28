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
