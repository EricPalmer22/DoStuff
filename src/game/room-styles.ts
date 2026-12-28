import type { RoomLook } from '@shared/social';

export type RoomPart = keyof RoomLook;

export interface RoomStyle {
  id: string;
  part: RoomPart;
  name: string;
  /** Free styles are the starting look, owned from the beginning. */
  price: number;
  color: string;
  /** A CSS gradient repeated as a tile over the color, with the tile's size. */
  pattern?: { image: string; size: string };
  /** The rug's border, or the baseboard above a floor. */
  trim?: string;
}

const stripes = (color: string, size = 28) => ({
  image: `linear-gradient(90deg, ${color} 50%, transparent 50%)`,
  size: `${size}px ${size}px`,
});
const dots = (color: string, size = 22) => ({
  image: `radial-gradient(circle, ${color} 18%, transparent 22%)`,
  size: `${size}px ${size}px`,
});
const grid = (color: string, size = 30) => ({
  image: `linear-gradient(0deg, ${color} 6%, transparent 6%), linear-gradient(90deg, ${color} 6%, transparent 6%)`,
  size: `${size}px ${size}px`,
});
const hazard = (color: string, size = 32) => ({
  image: `linear-gradient(45deg, ${color} 25%, transparent 25%, transparent 50%, ${color} 50%, ${color} 75%, transparent 75%)`,
  size: `${size}px ${size}px`,
});
const planks = (color: string) => ({
  image: `linear-gradient(0deg, ${color} 8%, transparent 8%)`,
  size: '100% 24px',
});

export const ROOM_STYLES: RoomStyle[] = [
  // Wallpaper
  {
    id: 'wall-midnight',
    part: 'wall',
    name: 'Midnight stripes',
    price: 0,
    color: '#2A1840',
    pattern: stripes('#311C4A'),
  },
  {
    id: 'wall-cream',
    part: 'wall',
    name: 'Cozy cream',
    price: 120,
    color: '#F3E9DC',
    pattern: stripes('#EADBC8'),
  },
  {
    id: 'wall-mint',
    part: 'wall',
    name: 'Mint candy',
    price: 120,
    color: '#BDEBD8',
    pattern: stripes('#A8E0CA', 20),
  },
  {
    id: 'wall-polka',
    part: 'wall',
    name: 'Plum polka',
    price: 160,
    color: '#1E1030',
    pattern: dots('#4A2470'),
  },
  {
    id: 'wall-neon',
    part: 'wall',
    name: 'Neon grid',
    price: 220,
    color: '#120B22',
    pattern: grid('#B44CFF55'),
  },
  {
    id: 'wall-starry',
    part: 'wall',
    name: 'Starry night',
    price: 260,
    color: '#0E1030',
    pattern: { image: 'radial-gradient(circle, #FFFFFFCC 5%, transparent 8%)', size: '30px 30px' },
  },
  {
    id: 'wall-bubblegum',
    part: 'wall',
    name: 'Bubblegum',
    price: 120,
    color: '#FF9ED2',
    pattern: stripes('#FFB8DE', 22),
  },
  {
    id: 'wall-padded',
    part: 'wall',
    name: 'Padded cell',
    price: 150,
    color: '#ECE8F2',
    pattern: grid('#CFC8DA', 40),
  },
  {
    id: 'wall-blood',
    part: 'wall',
    name: 'Blood red',
    price: 160,
    color: '#3A0610',
    pattern: stripes('#4E0A18', 16),
  },
  {
    id: 'wall-matrix',
    part: 'wall',
    name: 'Hacker rain',
    price: 200,
    color: '#050A07',
    pattern: dots('#1FD68E66', 14),
  },
  {
    id: 'wall-hazard',
    part: 'wall',
    name: 'Hazard zone',
    price: 220,
    color: '#1A1A1A',
    pattern: hazard('#FFC43D'),
  },
  {
    id: 'wall-vaporwave',
    part: 'wall',
    name: 'Vaporwave',
    price: 240,
    color: '#FF71CE',
    pattern: stripes('#01CDFE', 40),
  },

  // Floors
  {
    id: 'floor-oak',
    part: 'floor',
    name: 'Dark oak',
    price: 0,
    color: '#3A2418',
    pattern: planks('#2A190F'),
    trim: '#1E120B',
  },
  {
    id: 'floor-honey',
    part: 'floor',
    name: 'Honey wood',
    price: 120,
    color: '#C8A27A',
    pattern: planks('#B38A60'),
    trim: '#8C6440',
  },
  {
    id: 'floor-stone',
    part: 'floor',
    name: 'Stone tiles',
    price: 150,
    color: '#3B3645',
    pattern: grid('#2B2733', 44),
    trim: '#24202B',
  },
  {
    id: 'floor-carpet',
    part: 'floor',
    name: 'Plush carpet',
    price: 180,
    color: '#4A1E3A',
    pattern: dots('#5A2648', 10),
    trim: '#2E1024',
  },
  {
    id: 'floor-marble',
    part: 'floor',
    name: 'Black marble',
    price: 240,
    color: '#15121C',
    pattern: grid('#FFC43D44', 52),
    trim: '#FFC43D',
  },
  {
    id: 'floor-dirt',
    part: 'floor',
    name: 'Authentic dirt',
    price: 90,
    color: '#3B2A1C',
    pattern: dots('#4D3824', 9),
    trim: '#24180F',
  },
  {
    id: 'floor-lawn',
    part: 'floor',
    name: 'Indoor lawn',
    price: 150,
    color: '#2F6B2A',
    pattern: dots('#3F8A38', 8),
    trim: '#1E4A1B',
  },
  {
    id: 'floor-tatami',
    part: 'floor',
    name: 'Tatami',
    price: 170,
    color: '#C9B47A',
    pattern: grid('#A8935C', 48),
    trim: '#6E5E36',
  },
  {
    id: 'floor-dance',
    part: 'floor',
    name: 'Dance floor',
    price: 240,
    color: '#1A0B2E',
    pattern: grid('#FF4FD8AA', 40),
    trim: '#FF4FD8',
  },
  {
    id: 'floor-lava',
    part: 'floor',
    name: 'The floor is lava',
    price: 260,
    color: '#3A0A05',
    pattern: dots('#FF5A1F88', 18),
    trim: '#FF5A1F',
  },

  // Rugs
  { id: 'rug-plum', part: 'rug', name: 'Plum rug', price: 0, color: '#5B2A86', trim: '#7E3FB8' },
  {
    id: 'rug-pink',
    part: 'rug',
    name: 'Fluffy pink',
    price: 120,
    color: '#FF8FCF',
    pattern: dots('#FFB3DE', 12),
    trim: '#FF4FD8',
  },
  {
    id: 'rug-moon',
    part: 'rug',
    name: 'Moon rug',
    price: 200,
    color: '#141A4A',
    pattern: dots('#FFC43D66', 26),
    trim: '#FFC43D',
  },
  {
    id: 'rug-toxic',
    part: 'rug',
    name: 'Toxic slime',
    price: 220,
    color: '#2E5B12',
    pattern: dots('#B8FF3C88', 16),
    trim: '#B8FF3C',
  },
  {
    id: 'rug-stain',
    part: 'rug',
    name: 'Suspicious stain',
    price: 140,
    color: '#5A0A16',
    trim: '#3A0610',
  },
  {
    id: 'rug-pizza',
    part: 'rug',
    name: 'Pizza rug',
    price: 160,
    color: '#F2B544',
    pattern: dots('#C0392B', 20),
    trim: '#B5651D',
  },
  {
    id: 'rug-hazard',
    part: 'rug',
    name: 'Hazard mat',
    price: 180,
    color: '#1A1A1A',
    pattern: hazard('#FFC43D', 24),
    trim: '#FFC43D',
  },
  {
    id: 'rug-bearskin',
    part: 'rug',
    name: 'Fake bearskin',
    price: 220,
    color: '#5C3A1E',
    pattern: dots('#6E4626', 10),
    trim: '#3E2612',
  },
];

export const DEFAULT_LOOK: RoomLook = {
  wall: 'wall-midnight',
  floor: 'floor-oak',
  rug: 'rug-plum',
};

export function roomStyle(id: string, part: RoomPart): RoomStyle {
  return (
    ROOM_STYLES.find((style) => style.id === id && style.part === part) ??
    ROOM_STYLES.find((style) => style.id === DEFAULT_LOOK[part])!
  );
}

export function stylesFor(part: RoomPart): RoomStyle[] {
  return ROOM_STYLES.filter((style) => style.part === part);
}

export interface Sky {
  gradient: string;
  emoji: string;
  night: boolean;
}

export function skyFor(hour: number): Sky {
  if (hour >= 5 && hour < 8) {
    return { gradient: 'linear-gradient(180deg, #FF9A8B, #FFD3A5)', emoji: '🌅', night: false };
  }
  if (hour >= 8 && hour < 17) {
    return { gradient: 'linear-gradient(180deg, #4FB3FF, #BFE9FF)', emoji: '☀️', night: false };
  }
  if (hour >= 17 && hour < 20) {
    return { gradient: 'linear-gradient(180deg, #6B2FA0, #FF7A59)', emoji: '🌇', night: false };
  }
  return { gradient: 'linear-gradient(180deg, #070A24, #1B2260)', emoji: '🌙', night: true };
}
