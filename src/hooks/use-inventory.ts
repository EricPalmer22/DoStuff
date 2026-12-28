import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { inventory } from '@/db/schema';

import { useProgress } from './use-progress';

export function useInventory() {
  return useLiveQuery(db.select().from(inventory)).data;
}

export function useCoins() {
  const { coinsEarned } = useProgress();
  const items = useInventory();
  const spent = items.reduce((total, item) => total + item.pricePaid, 0);
  return coinsEarned - spent;
}
