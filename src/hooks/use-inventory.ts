import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { inventory } from '@/db/schema';
import { catalogItem, isExpired } from '@/game/catalog';

import { useProgress } from './use-progress';
import { useToday } from './use-today';

export function useInventory() {
  return useLiveQuery(db.select().from(inventory)).data;
}

/** Decor still in the home: everything except room styles and temporary treats past their days. */
export function useHomeItems() {
  const today = useToday();
  return useInventory().filter((item) => {
    const catalogEntry = catalogItem(item.itemId);
    return catalogEntry !== undefined && !isExpired(catalogEntry, item.acquiredDay, today);
  });
}

export function useCoins() {
  const { coinsEarned } = useProgress();
  const items = useInventory();
  const spent = items.reduce((total, item) => total + item.pricePaid, 0);
  return coinsEarned - spent;
}
