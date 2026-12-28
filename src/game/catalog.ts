import type { GIFT_RARITY_WEIGHTS } from '@/config/balance';
import { addDays } from '@/domain/day';
import type { DayKey } from '@/domain/types';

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
  /** Temporary items leave the room this many days after they're bought. */
  lastsDays?: number;
  /** Seasonal items are only sold in this month, 1 to 12. */
  month?: number;
  /** Trophies are awarded, never bought, once the longest streak reaches this many days. */
  trophyStreak?: number;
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

  // Temporary treats, a few of which are in the shop each week
  { id: 'bouquet', emoji: '💐', name: 'Bouquet', rarity: 'common', price: 30, lastsDays: 4 },
  { id: 'balloons', emoji: '🎈', name: 'Balloons', rarity: 'common', price: 15, lastsDays: 2 },
  { id: 'candle', emoji: '🕯️', name: 'Candle', rarity: 'common', price: 15, lastsDays: 3 },
  { id: 'cake', emoji: '🎂', name: 'Cake', rarity: 'common', price: 25, lastsDays: 2 },
  { id: 'pizza', emoji: '🍕', name: 'Pizza', rarity: 'common', price: 10, lastsDays: 1 },
  { id: 'cupcake', emoji: '🧁', name: 'Cupcake', rarity: 'common', price: 15, lastsDays: 2 },
  { id: 'confetti', emoji: '🎊', name: 'Confetti', rarity: 'common', price: 10, lastsDays: 1 },
  { id: 'bubbles', emoji: '🫧', name: 'Bubbles', rarity: 'common', price: 10, lastsDays: 1 },

  // Seasonal collections: sold only in their month
  ...season(1, [
    ['mittens', '🧤', 'Mittens', 'common', 80],
    ['skis', '🎿', 'Skis', 'rare', 180],
    ['snowman', '⛄', 'Snowman', 'rare', 160],
    ['snowcloud', '🌨️', 'Snow cloud', 'epic', 380],
    ['toast', '🥂', 'New Year toast', 'common', 25, 2],
  ]),
  ...season(2, [
    ['loveletter', '💌', 'Love letter', 'common', 70],
    ['heartbox', '💝', 'Heart box', 'common', 90],
    ['rose', '🌹', 'Glass rose', 'rare', 160],
    ['cupid', '💘', "Cupid's arrow", 'epic', 360],
    ['chocolates', '🍫', 'Chocolates', 'common', 20, 3],
  ]),
  ...season(3, [
    ['umbrella', '☂️', 'Umbrella', 'common', 80],
    ['kite', '🪁', 'Kite', 'common', 100],
    ['frog', '🐸', 'Frog plush', 'rare', 160],
    ['clover', '🍀', 'Lucky clover', 'epic', 380],
    ['tulips', '🌷', 'Tulips', 'common', 20, 3],
  ]),
  ...season(4, [
    ['picnic', '🧺', 'Picnic basket', 'common', 90],
    ['bunny', '🐇', 'Bunny', 'rare', 150],
    ['blossom', '🌸', 'Cherry blossom', 'rare', 180],
    ['butterfly', '🦋', 'Butterfly', 'epic', 360],
    ['daisies', '🌼', 'Daisies', 'common', 20, 3],
  ]),
  ...season(5, [
    ['sunhat', '👒', 'Sun hat', 'common', 80],
    ['windchime', '🎐', 'Wind chime', 'common', 100],
    ['sunflower', '🌻', 'Sunflower', 'rare', 160],
    ['bee', '🐝', 'Bee friend', 'epic', 360],
    ['strawberries', '🍓', 'Strawberries', 'common', 15, 2],
  ]),
  ...season(6, [
    ['flipflops', '🩴', 'Flip flops', 'common', 70],
    ['coral', '🪸', 'Coral', 'rare', 160],
    ['parasol', '⛱️', 'Beach umbrella', 'rare', 180],
    ['dolphin', '🐬', 'Dolphin', 'epic', 380],
    ['watermelon', '🍉', 'Watermelon', 'common', 15, 2],
  ]),
  ...season(7, [
    ['compass', '🧭', 'Compass', 'common', 80],
    ['streamers', '🎏', 'Streamers', 'common', 90],
    ['tent', '🏕️', 'Tent', 'rare', 200],
    ['flamingo', '🦩', 'Flamingo', 'epic', 360],
    ['fireworks', '🎆', 'Fireworks', 'common', 30, 2],
  ]),
  ...season(8, [
    ['sunglasses', '🕶️', 'Sunglasses', 'common', 70],
    ['crab', '🦀', 'Crab friend', 'rare', 160],
    ['sailboat', '⛵', 'Sailboat', 'rare', 200],
    ['octopus', '🐙', 'Octopus', 'epic', 360],
    ['tropicaldrink', '🍹', 'Tropical drink', 'common', 15, 2],
  ]),
  ...season(9, [
    ['notebook', '📓', 'Notebook', 'common', 70],
    ['backpack', '🎒', 'Backpack', 'common', 100],
    ['owl', '🦉', 'Owl', 'rare', 180],
    ['hedgehog', '🦔', 'Hedgehog', 'epic', 360],
    ['apples', '🍎', 'Apples', 'common', 20, 3],
  ]),
  ...season(10, [
    ['cobwebs', '🕸️', 'Cobwebs', 'common', 70],
    ['skull', '💀', 'Skull', 'common', 90],
    ['tombstone', '🪦', 'Tombstone', 'rare', 160],
    ['bat', '🦇', 'Bat friend', 'rare', 180],
    ['ghost', '👻', 'Ghost', 'epic', 380],
    ['jackolantern', '🎃', "Jack-o'-lantern", 'common', 25, 4],
  ]),
  ...season(11, [
    ['leaves', '🍂', 'Leaf pile', 'common', 80],
    ['yarn', '🧶', 'Yarn basket', 'common', 90],
    ['turkey', '🦃', 'Turkey', 'rare', 160],
    ['fox', '🦊', 'Fox', 'epic', 360],
    ['pie', '🥧', 'Pie', 'common', 20, 3],
  ]),
  ...season(12, [
    ['bells', '🔔', 'Bells', 'common', 70],
    ['skates', '⛸️', 'Ice skates', 'common', 80],
    ['menorah', '🕎', 'Menorah', 'rare', 160],
    ['reindeer', '🦌', 'Reindeer', 'rare', 200],
    ['tree', '🎄', 'Holiday tree', 'epic', 400],
    ['cookies', '🍪', 'Cookies', 'common', 15, 2],
  ]),

  // Streak trophies
  { id: 'medal30', emoji: '🥉', name: '30-day medal', rarity: 'rare', trophyStreak: 30 },
  { id: 'medal100', emoji: '🥈', name: '100-day medal', rarity: 'epic', trophyStreak: 100 },
  { id: 'trophy365', emoji: '🏆', name: 'Year-long trophy', rarity: 'epic', trophyStreak: 365 },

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

export const TROPHIES = CATALOG.filter((item) => item.trophyStreak !== undefined);

export function trophiesEarned(longestStreak: number): CatalogItem[] {
  return TROPHIES.filter((item) => (item.trophyStreak ?? 0) <= longestStreak);
}

/** Temporary items stop counting from this day on. */
export function expiresOn(item: CatalogItem, acquiredDay: DayKey): DayKey | undefined {
  return item.lastsDays === undefined ? undefined : addDays(acquiredDay, item.lastsDays);
}

export function isExpired(item: CatalogItem, acquiredDay: DayKey, today: DayKey): boolean {
  const expiry = expiresOn(item, acquiredDay);
  return expiry !== undefined && today >= expiry;
}

type SeasonEntry = [
  id: string,
  emoji: string,
  name: string,
  rarity: Rarity,
  price: number,
  lastsDays?: number,
];

function season(month: number, entries: SeasonEntry[]): CatalogItem[] {
  return entries.map(([id, emoji, name, rarity, price, lastsDays]) => ({
    id,
    emoji,
    name,
    rarity,
    price,
    month,
    ...(lastsDays !== undefined && { lastsDays }),
  }));
}
