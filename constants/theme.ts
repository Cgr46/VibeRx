// Mr.Charan — VibeRx
export const Colors = {
  // Base – AMOLED optimized
  background: '#050505',
  surface: '#0e0e0e',
  surfaceElevated: '#141414',
  surfaceHighlight: '#1c1c1c',
  surfaceGlass: 'rgba(255,255,255,0.04)',
  surfaceGlassBorder: 'rgba(255,255,255,0.08)',
  border: '#1f1f1f',
  borderSubtle: '#171717',

  // Brand – Luxury Gold
  primary: '#D4AF37',
  primaryLight: '#F0CC55',
  primaryDim: '#A88A20',
  primaryGlow: 'rgba(212,175,55,0.18)',
  primarySoft: 'rgba(212,175,55,0.10)',
  primaryUltraSoft: 'rgba(212,175,55,0.05)',

  // Aurora accents
  auroraBlue: '#4FC3F7',
  auroraPurple: '#CE93D8',
  auroraGreen: '#A5D6A7',
  auroraPink: '#F48FB1',
  auroraOrange: '#FFCC80',

  // Text
  textPrimary: '#F5F5F5',
  textSecondary: '#9E9E9E',
  textMuted: '#555555',
  textOnPrimary: '#050505',
  textOnSurface: '#BDBDBD',

  // Semantic
  success: '#66BB6A',
  error: '#EF5350',
  warning: '#FFA726',
  info: '#42A5F5',

  // Player
  playerBg: '#060606',
  waveformActive: '#D4AF37',
  waveformInactive: '#2a2a2a',

  // Overlay
  overlay: 'rgba(0,0,0,0.82)',
  overlayLight: 'rgba(0,0,0,0.5)',
  overlayGold: 'rgba(212,175,55,0.12)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  display: 28,
  hero: 34,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  black: '900' as const,
};

export const FontFamily = {
  regular: 'Rosemary',
  medium: 'Rosemary',
  semibold: 'Rosemary',
  bold: 'Rosemary',
  black: 'Rosemary',
};

export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 26,
  xxl: 32,
  full: 9999,
};

export const Shadows = {
  golden: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 14,
  },
  goldenSm: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  aurora: {
    shadowColor: '#CE93D8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
};

export const THEME_PRESETS = {
  amoled: { name: 'AMOLED Black', background: '#000000', surface: '#0A0A0A', primary: '#FFFFFF' },
  spotify: { name: 'Spotify Green', background: '#121212', surface: '#181818', primary: '#1DB954' },
  vlc: { name: 'VLC Orange', background: '#141414', surface: '#1F1F1F', primary: '#FF8800' },
  viberx: { name: 'VibeRx Gold', background: '#050505', surface: '#0E0E0E', primary: '#D4AF37' },
} as const;
