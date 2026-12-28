import type { InventoryItem } from '@/db/schema';

import { stackItems } from './storage';

const item = (id: number, itemId: string): InventoryItem => ({
  id,
  itemId,
  source: 'shop',
  pricePaid: 0,
  acquiredDay: '2026-12-28',
  x: null,
  y: null,
});

test('copies of an item stack together, newest stacks first', () => {
  const stacks = stackItems([item(1, 'plant'), item(2, 'lamp'), item(3, 'plant')]);

  expect(stacks.map((stack) => stack.itemId)).toEqual(['plant', 'lamp']);
  expect(stacks[0].items.map((stored) => stored.id)).toEqual([3, 1]);
});

test('temporary treats stay separate', () => {
  expect(stackItems([item(1, 'pizza'), item(2, 'pizza')])).toHaveLength(2);
});
