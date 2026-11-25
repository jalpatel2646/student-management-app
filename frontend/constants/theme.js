import { Platform } from 'react-native';

export const COLORS = {
  // Warm Terracotta & Clay Palette (from reference images)
  primary: '#B85D36',
  primaryDark: '#9C4A26',
  primarySoft: '#FBECE5',
  
  // Warm Ivory / Parchment Backgrounds
  background: '#F8F5EE',
  surface: '#FFFFFF',
  surfaceMuted: '#F3EFE7',
  
  // Typography Colors
  text: '#1C1815',
  muted: '#7D756E',
  mutedText: '#A89F95',
  border: '#EBE5DA',
  borderLight: '#F4EFE6',
  
  // Status Colors (Matching Reference Image 1)
  danger: '#C2412D',
  dangerSoft: '#FCECE9',
  success: '#2D7D46',
  successSoft: '#E6F5EA', // Soft mint green for present row & pill
  warning: '#C27803',
  warningSoft: '#FEF6E4',
  info: '#B85D36',
  infoSoft: '#FBECE5',
  white: '#FFFFFF',
  overlay: 'rgba(28, 24, 21, 0.45)',
  
  // Custom Reference Tags
  pillGreen: '#E6F5EA',
  pillGreenText: '#2D7D46',
  pillRed: '#FCECE9',
  pillRedText: '#C2412D',
  pillOrange: '#FBECE5',
  pillOrangeText: '#B85D36',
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
  card: 24,
  button: 14,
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
    shadowColor: '#1C1815',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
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
};

export const LAYOUT = {
  maxContentWidth: 820,
  maxAuthWidth: 440,
  minTouchTarget: 48,
  screenPadding: 20,
};
