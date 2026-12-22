export type ThemePreference = 'system' | 'light' | 'dark';
export type ColorPaletteId = 'classic' | 'ocean';

export interface ThemePalette {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  border: string;
  gridOuterBorder: string;
  gridBoxBorder: string;
  gridCellBorder: string;
  cellDefault: string;
  cellAltBox: string;
  cellPeer: string;
  cellSameNumber: string;
  cellSelected: string;
  cellSelectedRing: string;
  cellError: string;
  givenText: string;
  userText: string;
  noteText: string;
  badgeText: string;
}

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F7',
  surfaceElevated: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  accent: '#2563EB',
  accentSoft: '#DBEAFE',
  accentText: '#FFFFFF',
  success: '#15803D',
  successSoft: '#DCFCE7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  warning: '#D97706',
  border: '#CBD5E1',
  gridOuterBorder: '#1E293B',
  gridBoxBorder: '#1E293B',
  gridCellBorder: '#94A3B8',
  cellDefault: '#FFFFFF',
  cellAltBox: '#F8FAFC',
  cellPeer: '#EDF2FB',
  cellSameNumber: '#DBEAFE',
  cellSelected: '#BFDBFE',
  cellSelectedRing: '#2563EB',
  cellError: '#FECACA',
  givenText: '#0F172A',
  userText: '#1D4ED8',
  noteText: '#475569',
  badgeText: '#1E40AF',
};

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  background: '#0B1120',
  surface: '#111827',
  surfaceAlt: '#1E293B',
  surfaceElevated: '#172033',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  accent: '#3B82F6',
  accentSoft: '#1E3A8A',
  accentText: '#FFFFFF',
  success: '#22C55E',
  successSoft: '#14532D',
  danger: '#F87171',
  dangerSoft: '#7F1D1D',
  warning: '#FBBF24',
  border: '#334155',
  gridOuterBorder: '#94A3B8',
  gridBoxBorder: '#94A3B8',
  gridCellBorder: '#334155',
  cellDefault: '#111827',
  cellAltBox: '#162032',
  cellPeer: '#1A2740',
  cellSameNumber: '#1E3A8A',
  cellSelected: '#2563EB',
  cellSelectedRing: '#93C5FD',
  cellError: '#7F1D1D',
  givenText: '#F8FAFC',
  userText: '#93C5FD',
  noteText: '#94A3B8',
  badgeText: '#DBEAFE',
};

export const OCEAN_LIGHT_THEME: ThemePalette = {
  mode: 'light',
  background: '#EAF3FF',
  surface: '#FFFFFF',
  surfaceAlt: '#DCEBFF',
  surfaceElevated: '#F8FBFF',
  textPrimary: '#0A2540',
  textSecondary: '#1E4E79',
  textMuted: '#4A739C',
  accent: '#0284C7',
  accentSoft: '#BAE6FD',
  accentText: '#FFFFFF',
  success: '#0D9488',
  successSoft: '#CCFBF1',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  warning: '#D97706',
  border: '#93C5FD',
  gridOuterBorder: '#0C4A6E',
  gridBoxBorder: '#1E40AF',
  gridCellBorder: '#93C5FD',
  cellDefault: '#FFFFFF',
  cellAltBox: '#EFF6FF',
  cellPeer: '#DBEAFE',
  cellSameNumber: '#BAE6FD',
  cellSelected: '#7DD3FC',
  cellSelectedRing: '#0369A1',
  cellError: '#FECACA',
  givenText: '#0C2D48',
  userText: '#0369A1',
  noteText: '#1E4E79',
  badgeText: '#075985',
};

export const OCEAN_DARK_THEME: ThemePalette = {
  mode: 'dark',
  background: '#051428',
  surface: '#0A1F3C',
  surfaceAlt: '#102B52',
  surfaceElevated: '#0D2547',
  textPrimary: '#F0F9FF',
  textSecondary: '#BAE6FD',
  textMuted: '#7DD3FC',
  accent: '#0EA5E9',
  accentSoft: '#0C4A6E',
  accentText: '#FFFFFF',
  success: '#2DD4BF',
  successSoft: '#134E4A',
  danger: '#F87171',
  dangerSoft: '#7F1D1D',
  warning: '#FBBF24',
  border: '#1E4976',
  gridOuterBorder: '#38BDF8',
  gridBoxBorder: '#38BDF8',
  gridCellBorder: '#1E4976',
  cellDefault: '#0A1F3C',
  cellAltBox: '#0E294E',
  cellPeer: '#133564',
  cellSameNumber: '#1D4ED8',
  cellSelected: '#0284C7',
  cellSelectedRing: '#7DD3FC',
  cellError: '#7F1D1D',
  givenText: '#F0F9FF',
  userText: '#38BDF8',
  noteText: '#93C5FD',
  badgeText: '#E0F2FE',
};

export const PALETTE_SWATCHES: Record<ColorPaletteId, [string, string, string]> = {
  classic: ['#F5F7FA', '#2563EB', '#0F172A'],
  ocean: ['#EAF3FF', '#0284C7', '#0A1F3C'],
};

export function getThemePalette(paletteId: ColorPaletteId, mode: 'light' | 'dark'): ThemePalette {
  if (paletteId === 'ocean') {
    return mode === 'dark' ? OCEAN_DARK_THEME : OCEAN_LIGHT_THEME;
  }
  return mode === 'dark' ? DARK_THEME : LIGHT_THEME;
}
