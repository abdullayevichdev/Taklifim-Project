/**
 * Text color for a filled button whose background is `hex`.
 * White on light accents (pale gold, mint, lavender…) is hard to read, so very
 * light backgrounds get dark text instead. Accents of luminance 0.5 or less keep white.
 */
export function readableTextOn(hex: string | undefined, dark = '#1F1A17', light = '#FFFFFF'): string {
  const m = String(hex || '').trim().replace(/^#/, '');
  const full = m.length === 3 ? m.split('').map((c) => c + c).join('') : m.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return light;
  const channel = (i: number) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return luminance > 0.5 ? dark : light;
}
