import { eq } from 'drizzle-orm';

import type { DayKey } from '@/domain/types';

import { db } from './client';
import { inventory } from './schema';

export function buyItem(itemId: string, price: number, day: DayKey) {
  db.insert(inventory).values({ itemId, source: 'shop', pricePaid: price, acquiredDay: day }).run();
}

export function receiveGift(itemId: string, day: DayKey) {
  db.insert(inventory).values({ itemId, source: 'gift', pricePaid: 0, acquiredDay: day }).run();
}

/** Adds a trophy once. Safe to call again for one that's already been awarded. */
export function awardTrophy(itemId: string, day: DayKey) {
  const existing = db.select().from(inventory).where(eq(inventory.itemId, itemId)).get();
  if (existing) return;
  db.insert(inventory).values({ itemId, source: 'trophy', pricePaid: 0, acquiredDay: day }).run();
}

export function placeItem(id: number, x: number, y: number) {
  db.update(inventory).set({ x, y }).where(eq(inventory.id, id)).run();
}

export function putAwayItem(id: number) {
  db.update(inventory).set({ x: null, y: null }).where(eq(inventory.id, id)).run();
}
