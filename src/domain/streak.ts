import { MAX_FREEZES, STREAK_DAYS_PER_FREEZE } from '@/config/balance';

import { addDays } from './day';
import type { DayKey } from './types';

export interface StreakState {
  current: number;
  longest: number;
  freezes: number;
  doneToday: boolean;
  frozenDays: DayKey[];
}

/**
 * Replays every day from the first active day to today.
 * An active day extends the streak; a missed day uses a freeze if one is banked, otherwise
 * resets it. Today never breaks the streak because it isn't over yet.
 */
export function computeStreak(activeDays: Set<DayKey>, today: DayKey): StreakState {
  const state: StreakState = {
    current: 0,
    longest: 0,
    freezes: 0,
    doneToday: activeDays.has(today),
    frozenDays: [],
  };
  if (activeDays.size === 0) return state;

  let daysTowardFreeze = 0;
  for (let day = [...activeDays].sort()[0]; day <= today; day = addDays(day, 1)) {
    if (activeDays.has(day)) {
      state.current += 1;
      state.longest = Math.max(state.longest, state.current);
      daysTowardFreeze += 1;
      if (daysTowardFreeze === STREAK_DAYS_PER_FREEZE) {
        state.freezes = Math.min(MAX_FREEZES, state.freezes + 1);
        daysTowardFreeze = 0;
      }
    } else if (day === today) {
      break;
    } else if (state.freezes > 0) {
      state.freezes -= 1;
      state.frozenDays.push(day);
    } else {
      state.current = 0;
      daysTowardFreeze = 0;
    }
  }
  return state;
}
