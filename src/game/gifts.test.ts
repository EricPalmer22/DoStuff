import type { CatalogItem } from './catalog';
import { pickGift } from './gifts';

const common: CatalogItem = { id: 'duck', emoji: '🦆', name: 'Duck', rarity: 'common' };
const epic: CatalogItem = { id: 'crown', emoji: '👑', name: 'Crown', rarity: 'epic' };

test('each item takes a slice of the range sized by its rarity weight', () => {
  // Weights: common 70, epic 5, so the duck covers the first 70/75 of the range.
  expect(pickGift([common, epic], 0)).toBe(common);
  expect(pickGift([common, epic], 0.93)).toBe(common);
  expect(pickGift([common, epic], 0.94)).toBe(epic);
  expect(pickGift([common, epic], 0.9999)).toBe(epic);
});
