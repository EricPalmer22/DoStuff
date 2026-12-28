import { eq } from 'drizzle-orm';

import type { DayKey } from '@/domain/types';
import type { CatalogItem } from '@/game/catalog';

import { db } from './client';
import { inventory } from './schema';

export function buyItem(item: CatalogItem, day: DayKey) {
  db.insert(inventory).values({ itemId: item.id, pricePaid: item.price, acquiredDay: day }).run();
}

export function placeItem(id: number, x: number, y: number) {
  db.update(inventory).set({ x, y }).where(eq(inventory.id, id)).run();
}

export function putAwayItem(id: number) {
  db.update(inventory).set({ x: null, y: null }).where(eq(inventory.id, id)).run();
}
