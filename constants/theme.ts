export const colors = {
  navy: '#040B16',
  navy2: '#071324',
  surface: '#0B1B30',
  surfaceAlt: '#102541',
  surfaceHi: '#153052',
  border: '#1D3A58',
  borderSoft: '#152A42',
  neon: '#3DFFA2',
  neonDim: '#1FBF78',
  neonSoft: 'rgba(61,255,162,0.12)',
  neonBorder: 'rgba(61,255,162,0.35)',
  white: '#FFFFFF',
  text: '#EAF2FA',
  muted: '#8FA9C0',
  muted2: '#5E7891',
  danger: '#FF5C7A',
  dangerSoft: 'rgba(255,92,122,0.12)',
  warning: '#FFC857',
  warningSoft: 'rgba(255,200,87,0.12)',
  blue: '#4DA3FF',
  blueSoft: 'rgba(77,163,255,0.12)',
  demo: '#FFC857',
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 26,
  pill: 999,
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

export const font = {
  black: '800' as const,
  bold: '700' as const,
  semi: '600' as const,
  medium: '500' as const,
  regular: '400' as const,
};

export const shadow = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 6,
  },
  glow: {
    shadowColor: colors.neon,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  },
};

export const maxWidth = 1200;
