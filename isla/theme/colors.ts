/** Mirrors the CSS variables in global.css — change both together. */
export const C = {
  page: '#EFEFEF',
  card: '#FFFFFF',
  line: '#E0E0E0',
  ink: '#161616',
  body: '#5E5E5E',
  muted: '#6A6A6A',
  brand: '#4DA1E6',
  /** Text and icons on `brand`. */
  onBrand: '#FFFFFF',
  /** Darker brand for text links on `page`; plain brand is too light to read there. */
  brandText: '#1A67A8',
  mist: '#E2EFFA',
  star: '#F5B83D',
  heart: '#E5484D',
  danger: '#C8312F',
  success: '#23744A',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const F = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;
