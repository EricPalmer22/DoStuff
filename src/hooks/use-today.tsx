import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import { DAY_ROLLOVER_HOUR } from '@/config/balance';
import { addDays, toDayKey } from '@/domain/day';
import type { DayKey } from '@/domain/types';

interface TodayContextValue {
  today: DayKey;
  advanceDay: () => void;
}

const TodayContext = createContext<TodayContextValue | null>(null);

/** Provides today's day key, refreshed when the app returns to the foreground. */
export function TodayProvider({ children }: PropsWithChildren) {
  const [realToday, setRealToday] = useState(currentDay);
  // Dev-only: lets you jump ahead to test rollover and streaks. Resets on reload.
  const [dayOffset, setDayOffset] = useState(0);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setRealToday(currentDay());
    });
    return () => subscription.remove();
  }, []);

  const value = {
    today: addDays(realToday, dayOffset),
    advanceDay: () => setDayOffset((offset) => offset + 1),
  };
  return <TodayContext.Provider value={value}>{children}</TodayContext.Provider>;
}

export function useToday(): DayKey {
  return useTodayContext().today;
}

export function useAdvanceDay(): () => void {
  return useTodayContext().advanceDay;
}

function useTodayContext() {
  const context = useContext(TodayContext);
  if (!context) throw new Error('useToday must be used inside TodayProvider');
  return context;
}

function currentDay() {
  return toDayKey(new Date(), DAY_ROLLOVER_HOUR);
}
