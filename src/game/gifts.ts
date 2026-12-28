import { GIFT_RARITY_WEIGHTS } from '@/config/balance';

import type { CatalogItem } from './catalog';

/**
 * Picks a random item, where each item's chance comes from its rarity's weight.
 * random is a number in [0, 1), e.g. from Math.random().
 */
export function pickGift(pool: CatalogItem[], random: number): CatalogItem {
  const totalWeight = pool.reduce((total, item) => total + GIFT_RARITY_WEIGHTS[item.rarity], 0);

  let remaining = random * totalWeight;
  for (const item of pool) {
    remaining -= GIFT_RARITY_WEIGHTS[item.rarity];
    if (remaining < 0) return item;
  }
  return pool[pool.length - 1];
}
