import type { InventoryItem } from '@/db/schema';

import { catalogItem } from './catalog';

export interface ItemStack {
  key: string;
  itemId: string;
  /** Newest first. */
  items: InventoryItem[];
}

/**
 * Groups stored copies of the same item into one stack, newest stacks first. Temporary items
 * stay on their own, since each one counts down separately.
 */
export function stackItems(items: InventoryItem[]): ItemStack[] {
  const stacks = new Map<string, ItemStack>();
  for (const item of [...items].sort((a, b) => b.id - a.id)) {
    const key = catalogItem(item.itemId)?.lastsDays ? `one:${item.id}` : item.itemId;
    const stack = stacks.get(key) ?? { key, itemId: item.itemId, items: [] };
    stack.items.push(item);
    stacks.set(key, stack);
  }
  return [...stacks.values()];
}
