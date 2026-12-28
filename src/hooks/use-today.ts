import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { DAY_ROLLOVER_HOUR } from '@/config/balance';
import { toDayKey } from '@/domain/day';

/** Today's day key, refreshed whenever the app comes back to the foreground. */
export function useToday() {
  const [today, setToday] = useState(currentDay);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(currentDay());
    });
    return () => subscription.remove();
  }, []);

  return today;
}

function currentDay() {
  return toDayKey(new Date(), DAY_ROLLOVER_HOUR);
}
