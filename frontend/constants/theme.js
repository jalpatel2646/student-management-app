import { Platform } from 'react-native';

export const COLORS = {
  // Luxury Dark Obsidian & Radiant Gold Palette
  primary: '#F5B82E', // Radiant Warm Gold
  primaryDark: '#D49A1B',
  primarySoft: 'rgba(245, 184, 46, 0.15)',
  
  // Obsidian & Deep Charcoal Backgrounds
  background: '#0D0D12', // Deep Obsidian Black
  surface: '#18181F', // Dark Glass Card Surface
  surfaceMuted: '#131318', // Deep Charcoal
  surfaceElevated: '#22222C', // Hover / elevated surface
  
  // Typography Colors
  text: '#FFFFFF', // Crisp White
  muted: '#9E9EA7', // Soft Slate Grey
  mutedText: '#686873',
  border: '#282833', // Subtle Dark Card Border
  borderLight: '#1E1E26',
  borderGold: 'rgba(245, 184, 46, 0.3)',
  
  // Status Colors (Matching Reference Image)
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
  darkText: '#0D0D12', // Dark text on gold buttons
  overlay: 'rgba(0, 0, 0, 0.75)',
  
  // Custom Reference Tags & Pills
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
  button: 999, // Pill buttons matching reference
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

export const SHADOWS = {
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

export const LAYOUT = {
  maxContentWidth: 820,
  maxAuthWidth: 440,
  minTouchTarget: 48,
  screenPadding: 20,
};
