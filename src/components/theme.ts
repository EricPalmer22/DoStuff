import type { TextStyle } from 'react-native';

import type { Effort } from '@/domain/types';
import type { Rarity } from '@/game/catalog';

export const colors = {
  background: '#0B0712',
  surface: '#161022',
  surfaceAlt: '#1D1530',
  text: '#EDE6FF',
  muted: '#9A8FB5',
  border: '#2C2142',
  primary: '#B44CFF',
  primaryDark: '#6E1FB0',
  primarySoft: '#2A1745',
  success: '#1FD68E',
  successDark: '#0B8A57',
  successSoft: '#0E2C21',
  danger: '#FF2E63',
  dangerDark: '#A3123A',
  dangerSoft: '#3A0E1C',
  overdue: '#FF8A1F',
  overdueSoft: '#33200E',
  epic: '#E04BFF',
  gold: '#FFC43D',
  goldDark: '#B07D0A',
  goldSoft: '#33290E',
  streak: '#FF3D7F',
  freeze: '#5CD3FF',
  freezeSoft: '#0E2636',
  onColor: '#FFFFFF',
};

/** CSS gradients for the `backgroundImage` style. */
export const gradients = {
  hero: 'linear-gradient(135deg, #1A0630 0%, #5B12A8 55%, #E0247E 100%)',
  streak: 'linear-gradient(135deg, #FF8A1F 0%, #FF2E63 100%)',
  success: 'linear-gradient(90deg, #0B8A57 0%, #1FD68E 100%)',
  xp: 'linear-gradient(90deg, #6E1FB0 0%, #E04BFF 100%)',
  gold: 'linear-gradient(135deg, #FFD66B 0%, #E09A10 100%)',
  backdrop: 'linear-gradient(180deg, #0B0712 0%, #1C0A30 60%, #2A0A26 100%)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const shadows = {
  card: { boxShadow: '0 0 0 1px rgba(180, 76, 255, 0.14), 0 6px 18px rgba(0, 0, 0, 0.55)' },
  raised: { boxShadow: '0 0 0 1px rgba(180, 76, 255, 0.3), 0 0 26px rgba(180, 76, 255, 0.35)' },
};

export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
};

/** Text presets: spread into a style, then add color or spacing. */
export const type = {
  display: { fontFamily: fonts.black, fontSize: 32, lineHeight: 38 },
  title: { fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  caption: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
  label: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
} satisfies Record<string, TextStyle>;

const CATEGORY_COLORS: Record<string, string> = {
  Household: '#22D3EE',
  'Self care': '#FF4FD8',
  Hobby: '#B8FF3C',
};

export function categoryColor(name: string | undefined): string {
  return (name && CATEGORY_COLORS[name]) || colors.primary;
}

export const effortColors: Record<Effort, string> = {
  trivial: '#7C7393',
  small: '#1FD68E',
  medium: '#3BA4FF',
  large: '#FF8A1F',
  epic: '#E04BFF',
};

export const rarityColors: Record<Rarity, { main: string; soft: string; gradient: string }> = {
  common: {
    main: '#9A8FB5',
    soft: '#211A31',
    gradient: 'linear-gradient(135deg, #4A4060 0%, #2A2238 100%)',
  },
  rare: {
    main: '#3BA4FF',
    soft: '#0F2240',
    gradient: 'linear-gradient(135deg, #3BA4FF 0%, #1A3F9E 100%)',
  },
  epic: {
    main: colors.epic,
    soft: '#2A1745',
    gradient: 'linear-gradient(135deg, #E04BFF 0%, #6E1FB0 60%, #FF2E63 100%)',
  },
};
