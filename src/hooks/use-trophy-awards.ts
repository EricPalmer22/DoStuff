import { useEffect } from 'react';

import { awardTrophy } from '@/db/inventory';
import { trophiesEarned } from '@/game/catalog';

import { useProgress } from './use-progress';
import { useToday } from './use-today';

/** Puts each streak trophy into the inventory once the longest streak reaches it. */
export function useTrophyAwards() {
  const today = useToday();
  const { loaded, streak } = useProgress();
  const earnedIds = trophiesEarned(streak.longest)
    .map((trophy) => trophy.id)
    .join(',');

  useEffect(() => {
    if (!loaded || !earnedIds) return;
    for (const id of earnedIds.split(',')) awardTrophy(id, today);
  }, [loaded, earnedIds, today]);
}
