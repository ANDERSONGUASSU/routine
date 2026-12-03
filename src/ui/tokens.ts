export const lightColors = {
  background: '#f5f5f7',
  surface: '#ffffff',
  surfaceAlt: '#eeeef2',
  text: '#18181b',
  muted: '#71717a',
  accent: '#7c3aed',
  accentSoft: '#ede9fe',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
  border: '#e4e4e7',
  overlay: 'rgba(9, 9, 11, 0.45)',
} as const;

export const darkColors = {
  background: '#09090b',
  surface: '#18181b',
  surfaceAlt: '#27272a',
  text: '#fafafa',
  muted: '#a1a1aa',
  accent: '#a78bfa',
  accentSoft: '#2e1065',
  success: '#4ade80',
  warning: '#fbbf24',
  danger: '#f87171',
  border: '#27272a',
  overlay: 'rgba(0, 0, 0, 0.6)',
} as const;

export type ThemeColorName = keyof typeof lightColors;
export type ThemeColors = Record<ThemeColorName, string>;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.5 },
  heading: { fontSize: 22, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24 },
  caption: { fontSize: 13, lineHeight: 18 },
} as const;

export const shadow = {
  card: {
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export const colors = {
  background: lightColors.background,
  surface: lightColors.surface,
  surfaceAlt: lightColors.surfaceAlt,
  text: lightColors.text,
  muted: lightColors.muted,
  accent: lightColors.accent,
  accentSoft: lightColors.accentSoft,
  success: lightColors.success,
  warning: lightColors.warning,
  danger: lightColors.danger,
  border: lightColors.border,
  overlay: lightColors.overlay,
};
