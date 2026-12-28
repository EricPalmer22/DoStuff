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
