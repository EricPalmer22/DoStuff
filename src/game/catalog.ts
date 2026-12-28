export interface CatalogItem {
  id: string;
  emoji: string;
  name: string;
  price: number;
}

export const CATALOG: CatalogItem[] = [
  { id: 'plant', emoji: '🪴', name: 'Potted plant', price: 40 },
  { id: 'lamp', emoji: '💡', name: 'Lamp', price: 50 },
  { id: 'frame', emoji: '🖼️', name: 'Painting', price: 80 },
  { id: 'clock', emoji: '🕰️', name: 'Clock', price: 90 },
  { id: 'books', emoji: '📚', name: 'Books', price: 60 },
  { id: 'teddy', emoji: '🧸', name: 'Teddy bear', price: 70 },
  { id: 'chair', emoji: '🪑', name: 'Chair', price: 100 },
  { id: 'window', emoji: '🪟', name: 'Window', price: 120 },
  { id: 'couch', emoji: '🛋️', name: 'Couch', price: 200 },
  { id: 'bed', emoji: '🛏️', name: 'Bed', price: 250 },
  { id: 'tv', emoji: '📺', name: 'TV', price: 300 },
  { id: 'aquarium', emoji: '🐠', name: 'Fish friend', price: 350 },
];

export function catalogItem(id: string): CatalogItem | undefined {
  return CATALOG.find((item) => item.id === id);
}
