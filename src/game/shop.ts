import { SHOP_PRICE_SWING, SHOP_WEEKLY_PERMANENT, SHOP_WEEKLY_TEMPORARY } from '@/config/balance';
import { addDays, addInterval, daysBetween, weekStart } from '@/domain/day';
import type { DayKey } from '@/domain/types';

import { CATALOG, isUnlocked, type CatalogItem } from './catalog';

const EVERYDAY = CATALOG.filter((item) => item.price !== undefined && !item.unlock && !item.month);

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function monthOf(day: DayKey): number {
  return Number(day.slice(5, 7));
}

export function monthName(month: number): string {
  return MONTH_NAMES[month - 1];
}

export function daysUntilRestock(today: DayKey): number {
  return daysBetween(today, addDays(weekStart(today), 7));
}

export function daysLeftInSeason(today: DayKey): number {
  const firstOfMonth = `${today.slice(0, 8)}01`;
  return daysBetween(today, addInterval(firstOfMonth, 1, 'month'));
}

export function seasonalItems(month: number): CatalogItem[] {
  return CATALOG.filter((item) => item.month === month);
}

/** This week's everyday stock. Every day in the same week gets the same picks. */
export function weeklyStock(today: DayKey): CatalogItem[] {
  const week = weekStart(today);
  return [
    ...pickSome(
      EVERYDAY.filter((item) => !item.lastsDays),
      SHOP_WEEKLY_PERMANENT,
      `${week}:permanent`,
    ),
    ...pickSome(
      EVERYDAY.filter((item) => item.lastsDays),
      SHOP_WEEKLY_TEMPORARY,
      `${week}:temporary`,
    ),
  ];
}

/** Gifts are keepsakes: never temporary, and seasonal ones only in their month. */
export function giftPool(today: DayKey, completedByCategory: Map<string, number>): CatalogItem[] {
  const month = monthOf(today);
  return CATALOG.filter(
    (item) =>
      !item.lastsDays &&
      !item.trophyStreak &&
      (item.month === undefined || item.month === month) &&
      isUnlocked(item, completedByCategory),
  );
}

/** Today's price for an item: its base price moved by up to SHOP_PRICE_SWING, the same all day. */
export function priceOn(itemId: string, basePrice: number, day: DayKey): number {
  const swing = (seededRandom(`${day}:${itemId}`)() * 2 - 1) * SHOP_PRICE_SWING;
  return Math.round(basePrice * (1 + swing));
}

/** A shuffle seeded by text, so the same seed always picks the same items. */
function pickSome<T>(items: T[], count: number, seed: string): T[] {
  const random = seededRandom(seed);
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

// mulberry32, seeded with a simple string hash.
function seededRandom(seed: string): () => number {
  let state = 0;
  for (const char of seed) state = (Math.imul(state, 31) + char.charCodeAt(0)) | 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
