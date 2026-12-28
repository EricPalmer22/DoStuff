import type { GIFT_RARITY_WEIGHTS } from '@/config/balance';

export type Rarity = keyof typeof GIFT_RARITY_WEIGHTS;

export interface CatalogItem {
  id: string;
  emoji: string;
  name: string;
  rarity: Rarity;
  /** Shop price. Gift-only collectibles have none. */
  price?: number;
  /** Completed tasks needed in a category before the item can be bought or gifted. */
  unlock?: { category: string; tasks: number };
}

export const CATALOG: CatalogItem[] = [
  // Shop basics
  { id: 'plant', emoji: '🪴', name: 'Potted plant', rarity: 'common', price: 40 },
  { id: 'lamp', emoji: '💡', name: 'Lamp', rarity: 'common', price: 50 },
  { id: 'books', emoji: '📚', name: 'Books', rarity: 'common', price: 60 },
  { id: 'teddy', emoji: '🧸', name: 'Teddy bear', rarity: 'common', price: 70 },
  { id: 'frame', emoji: '🖼️', name: 'Painting', rarity: 'common', price: 80 },
  { id: 'clock', emoji: '🕰️', name: 'Clock', rarity: 'common', price: 90 },
  { id: 'chair', emoji: '🪑', name: 'Chair', rarity: 'common', price: 100 },
  { id: 'window', emoji: '🪟', name: 'Window', rarity: 'rare', price: 120 },
  { id: 'couch', emoji: '🛋️', name: 'Couch', rarity: 'rare', price: 200 },
  { id: 'bed', emoji: '🛏️', name: 'Bed', rarity: 'rare', price: 250 },
  { id: 'tv', emoji: '📺', name: 'TV', rarity: 'rare', price: 300 },
  { id: 'aquarium', emoji: '🐠', name: 'Fish friend', rarity: 'epic', price: 350 },

  // Category unlocks
  {
    id: 'mirror',
    emoji: '🪞',
    name: 'Mirror',
    rarity: 'rare',
    price: 150,
    unlock: { category: 'Household', tasks: 10 },
  },
  {
    id: 'bathtub',
    emoji: '🛁',
    name: 'Bathtub',
    rarity: 'epic',
    price: 400,
    unlock: { category: 'Household', tasks: 30 },
  },
  {
    id: 'easel',
    emoji: '🎨',
    name: 'Easel',
    rarity: 'rare',
    price: 150,
    unlock: { category: 'Hobby', tasks: 10 },
  },
  {
    id: 'guitar',
    emoji: '🎸',
    name: 'Guitar',
    rarity: 'epic',
    price: 300,
    unlock: { category: 'Hobby', tasks: 30 },
  },
  {
    id: 'ball',
    emoji: '⚽',
    name: 'Ball',
    rarity: 'rare',
    price: 100,
    unlock: { category: 'Self care', tasks: 10 },
  },
  {
    id: 'skateboard',
    emoji: '🛹',
    name: 'Skateboard',
    rarity: 'epic',
    price: 250,
    unlock: { category: 'Self care', tasks: 30 },
  },

  // Gift-only collectibles
  { id: 'duck', emoji: '🦆', name: 'Rubber duck', rarity: 'common' },
  { id: 'mushroom', emoji: '🍄', name: 'Mushroom', rarity: 'common' },
  { id: 'shell', emoji: '🐚', name: 'Seashell', rarity: 'common' },
  { id: 'rainbow', emoji: '🌈', name: 'Rainbow', rarity: 'rare' },
  { id: 'crystal', emoji: '🔮', name: 'Crystal ball', rarity: 'rare' },
  { id: 'crown', emoji: '👑', name: 'Crown', rarity: 'epic' },
  { id: 'unicorn', emoji: '🦄', name: 'Unicorn plush', rarity: 'epic' },
];

export function catalogItem(id: string): CatalogItem | undefined {
  return CATALOG.find((item) => item.id === id);
}

/** completedByCategory maps category name to its number of completed tasks. */
export function isUnlocked(item: CatalogItem, completedByCategory: Map<string, number>): boolean {
  if (!item.unlock) return true;
  return (completedByCategory.get(item.unlock.category) ?? 0) >= item.unlock.tasks;
}
