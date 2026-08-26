/** Brand + exact Portal WWW tokens from variables.css — no extra palette. */
export const brand = {
  name: 'MWsklep-kursy',
  shortName: 'MWsklep',
} as const;

/**
 * Exact values from Sklep.PortalWWW.Frontend/src/styles/variables.css
 * Semantic aliases (success / warning / danger) reuse only these hues —
 * never introduce greens, oranges, or reds outside the portal brand.
 */
export const colors = {
  background: '#f0f4f9',
  surface: '#ffffff',
  surfaceRaised: '#e8f2fb',
  surfaceMuted: '#e6f0fb',
  border: '#d4e2f0',
  borderStrong: '#c0d6ee',

  textPrimary: '#263F67',
  textSecondary: '#7a8fa8',
  textMuted: '#7a8fa8',
  textOnAccent: '#ffffff',
  textOnPrimary: '#ffffff',

  primary: '#263F67',
  primaryMid: '#2d558d',
  primaryDark: '#263F67',
  primarySoft: 'rgba(38, 63, 103, 0.08)',
  primaryActive: 'rgba(38, 63, 103, 0.14)',

  accent: '#e91e8c',
  accentDark: '#c4166f',
  accentSoft: 'rgba(233, 30, 140, 0.12)',

  accentAlt: '#00aeef',
  accentAltDark: '#0090cc',
  accentAltSoft: 'rgba(0, 174, 239, 0.12)',
  accentAltBorder: 'rgba(0, 174, 239, 0.45)',

  // Semantic → portal brand only
  success: '#00aeef',
  successSoft: 'rgba(0, 174, 239, 0.12)',
  warning: '#2d558d',
  warningSoft: 'rgba(45, 85, 141, 0.12)',
  danger: '#c4166f',
  dangerSoft: 'rgba(196, 22, 111, 0.12)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radii = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const typography = {
  display: {
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  headline: {
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  small: {
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.3,
  },
};

/**
 * Three families matching Portal WWW / intranet roles:
 * - base (Segoe UI) → Inter
 * - heading (Georgia) → Libre Baskerville
 * - mono (Consolas) → Source Code Pro
 */
export const fonts = {
  bodyRegular: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
  displayRegular: 'LibreBaskerville_400Regular',
  displaySemiBold: 'LibreBaskerville_700Bold',
  displayBold: 'LibreBaskerville_700Bold',
  monoRegular: 'SourceCodePro_400Regular',
  monoSemiBold: 'SourceCodePro_600SemiBold',
  monoBold: 'SourceCodePro_700Bold',
};

export const shadows = {
  soft: {
    shadowColor: '#263F67',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
  card: {
    shadowColor: '#263F67',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 18,
    elevation: 3,
  },
};

export const motion = {
  enterDuration: 260,
  pressDuration: 100,
};

export const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 } as const;
