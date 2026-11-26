import { Platform } from 'react-native';

// ☀️ Warm Editorial Theme (The Previous Theme)
export const LIGHT_COLORS = {
  primary: '#B85D36', // Warm Terracotta
  primaryDark: '#9C4A26',
  primarySoft: '#FBECE5',
  background: '#F8F5EE', // Warm Ivory / Parchment
  surface: '#FFFFFF',
  surfaceMuted: '#F3EFE7',
  surfaceElevated: '#FFFFFF',
  text: '#1C1815', // Deep rich espresso / dark charcoal
  muted: '#4A443E', // High-contrast, sharp and readable warm charcoal
  mutedText: '#5A534C', // High-contrast secondary text
  border: '#DFD8CC',
  borderLight: '#ECE6DC',
  borderGold: '#E8C5B5',
  danger: '#C2412D',
  dangerSoft: '#FCECE9',
  success: '#2D7D46',
  successSoft: '#E6F5EA',
  warning: '#C27803',
  warningSoft: '#FEF6E4',
  info: '#B85D36',
  infoSoft: '#FBECE5',
  white: '#FFFFFF',
  black: '#000000',
  darkText: '#FFFFFF',
  overlay: 'rgba(28, 24, 21, 0.45)',
  pillGreen: '#E6F5EA',
  pillGreenText: '#2D7D46',
  pillRed: '#FCECE9',
  pillRedText: '#C2412D',
  pillOrange: '#FBECE5',
  pillOrangeText: '#B85D36',
  pillGold: '#FBECE5',
  pillGoldText: '#B85D36',
  gold: '#B85D36',
  goldDark: '#9C4A26',
  goldGlow: 'rgba(184, 93, 54, 0.25)',
};

// 🌙 Luxury Obsidian & Radiant Gold Theme (The New Dark Theme)
export const DARK_COLORS = {
  primary: '#F5B82E', // Radiant Warm Gold
  primaryDark: '#D49A1B',
  primarySoft: 'rgba(245, 184, 46, 0.15)',
  background: '#0D0D12', // Deep Obsidian Black
  surface: '#18181F', // Dark Glass Card Surface
  surfaceMuted: '#131318',
  surfaceElevated: '#22222C',
  text: '#FFFFFF', // Crisp White
  muted: '#B0B0B8', // High-contrast slate grey
  mutedText: '#8C8C96',
  border: '#282833',
  borderLight: '#1E1E26',
  borderGold: 'rgba(245, 184, 46, 0.3)',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.16)',
  success: '#10B981',
  successSoft: 'rgba(16, 185, 129, 0.16)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.16)',
  info: '#F5B82E',
  infoSoft: 'rgba(245, 184, 46, 0.15)',
  white: '#FFFFFF',
  black: '#000000',
  darkText: '#0D0D12',
  overlay: 'rgba(0, 0, 0, 0.75)',
  pillGreen: 'rgba(16, 185, 129, 0.16)',
  pillGreenText: '#34D399',
  pillRed: 'rgba(239, 68, 68, 0.16)',
  pillRedText: '#F87171',
  pillOrange: 'rgba(245, 158, 11, 0.16)',
  pillOrangeText: '#FBBF24',
  pillGold: 'rgba(245, 184, 46, 0.16)',
  pillGoldText: '#F5B82E',
  gold: '#F5B82E',
  goldDark: '#D49A1B',
  goldGlow: 'rgba(245, 184, 46, 0.35)',
};

// Default static fallback references (set to LIGHT_COLORS so any un-themed text defaults to dark readable text)
export const COLORS = LIGHT_COLORS;

export const FONTS = {
  serif: Platform.OS === 'ios' ? 'Georgia' : 'serif',
};

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  card: 20,
  button: 999, // Pill buttons
  full: 999,
};

export const TYPOGRAPHY = {
  display: 28,
  title: 26,
  heading: 20,
  subtitle: 16,
  body: 15,
  caption: 13,
  small: 12,
};

export const LIGHT_SHADOWS = {
  card: {
    shadowColor: '#1C1815',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  floating: {
    shadowColor: '#1C1815',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  goldGlow: {
    shadowColor: '#B85D36',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
};

export const DARK_SHADOWS = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 4,
  },
  floating: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 8,
  },
  goldGlow: {
    shadowColor: '#F5B82E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 6,
  },
};

export const SHADOWS = DARK_SHADOWS;

export const LAYOUT = {
  maxContentWidth: 820,
  maxAuthWidth: 440,
  minTouchTarget: 48,
  screenPadding: 20,
};
