import { C } from '../theme/colors';

function lum(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Every fixed text colour on every fixed surface it is drawn on.
const TEXT_PAIRS: [keyof typeof C, keyof typeof C][] = [
  ['ink', 'page'], ['ink', 'card'], ['ink', 'mist'],
  ['body', 'page'], ['body', 'card'],
  ['muted', 'page'], ['muted', 'card'],
  ['brandText', 'page'], ['brandText', 'card'], ['brandText', 'mist'],
  ['danger', 'card'], ['success', 'card'],
];

describe('text contrast', () => {
  it.each(TEXT_PAIRS)('%s on %s meets WCAG AA (4.5:1)', (fg, bg) => {
    expect(contrast(C[fg], C[bg])).toBeGreaterThanOrEqual(4.5);
  });
});
