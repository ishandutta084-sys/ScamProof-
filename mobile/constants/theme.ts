/**
 * ScamProof global design tokens.
 * Palette and typography follow the approved ScamProof visual identity.
 */

export const colors = {
  /** Warm ivory primary canvas */
  background: '#F7F6F2',
  /** Pure white for minimal interactive surfaces */
  surface: '#FFFFFF',
  /** Charcoal primary ink */
  textPrimary: '#242321',
  /** Muted grey secondary ink */
  textSecondary: '#85837E',
  /** Signature cobalt brand accent */
  accent: '#4659C8',
  /** Subtle hairline border */
  border: 'rgba(36, 35, 33, 0.08)',
  /** Restrained touch feedback tint */
  surfacePressed: '#F1EFE9',
} as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const spacing = {
  xs: 6,
  sm: 12,
  md: 20,
  lg: 28,
  xl: 40,
  xxl: 56,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
} as const;

export const typography = {
  wordmark: {
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  greeting: {
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.1,
  },
  actionTitle: {
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.15,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
} as const;
