import { StyleSheet } from 'react-native';

export const colors = {
  light: {
    primarySurface: '#8B5CF6',
    secondarySurface: '#C9B8FF',
    alertSurface: '#FF4B2B',
    accentHighlight: '#FFE94D',
    statMint: '#C8F5D8',
    statPeach: '#FFE3C2',
    statBlush: '#FFD6E0',
    ink: '#0E0E10',
    paper: '#FFFFFF',
    white: '#FFFFFF',
    black: '#000000',
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },
    categoryColors: {
      hackathon: '#8B5CF6',
      competition: '#FF4B2B',
      meetup: '#06B6D4',
      design: '#EC4899',
      tech_talk: '#84CC16',
      workshop: '#F59E0B',
    },
    formatColors: {
      online: '#06B6D4',
      in_person: '#8B5CF6',
      hybrid: '#EC4899',
    },
  },
  dark: {
    primarySurface: '#5B21B6',
    secondarySurface: '#7C3AED',
    alertSurface: '#FF4B2B',
    accentHighlight: '#FFE94D',
    statMint: '#065F46',
    statPeach: '#9A3412',
    statBlush: '#9D174D',
    ink: '#F9FAFB',
    paper: '#1F2937',
    white: '#FFFFFF',
    black: '#000000',
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },
    categoryColors: {
      hackathon: '#A78BFA',
      competition: '#FB7185',
      meetup: '#22D3EE',
      design: '#F472B6',
      tech_talk: '#A3E635',
      workshop: '#FBBF24',
    },
    formatColors: {
      online: '#22D3EE',
      in_person: '#A78BFA',
      hybrid: '#F472B6',
    },
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const typography = {
  fonts: {
    display: 'Anton',
    body: 'BarlowCondensed',
    fallback: 'Arial Narrow',
  },
  sizes: {
    displayXl: 96,
    displayLg: 64,
    title: 30,
    label: 15,
    body: 16,
    caption: 12,
  },
  weights: {
    heavy: '800' as const,
    bold: '700' as const,
    semibold: '600' as const,
    medium: '500' as const,
    regular: '400' as const,
  },
  lineHeights: {
    display: 0.9,
    title: 1.1,
    body: 1.5,
    caption: 1.3,
  },
  letterSpacing: {
    tight: -0.02,
    normal: 0,
    wide: 0.05,
    tracked: 0.1,
  },
};

export const shadows = {
  none: {},
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const breakpoints = {
  sm: 360,
  md: 390,
  lg: 430,
  xl: 768,
};

export const motion = {
  duration: {
    fast: 200,
    normal: 400,
    slow: 600,
  },
  easing: {
    easeOut: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

export const zIndex = {
  base: 0,
  dropdown: 100,
  modal: 200,
  toast: 300,
  tooltip: 400,
};

export type ThemeMode = 'light' | 'dark';

export const getTheme = (mode: ThemeMode) => ({
  colors: colors[mode],
  spacing,
  radii,
  typography,
  shadows,
  breakpoints,
  motion,
  zIndex,
});

export type Theme = ReturnType<typeof getTheme>;

export const createStyles = <T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  styles: T | ((theme: Theme) => T),
  theme: Theme
) => {
  const resolvedStyles = typeof styles === 'function' ? styles(theme) : styles;
  return StyleSheet.create(resolvedStyles);
};