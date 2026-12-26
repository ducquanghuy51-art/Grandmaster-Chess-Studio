export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  recommendedFor: 'white' | 'black' | 'both';
  family: 'noble-light' | 'gemstone' | 'precious-dark';
}

export interface LuxuryColorDuo {
  id: string;
  name: string;
  white: string;
  black: string;
}

/**
 * 18 Haute-Luxury & Precious Material swatches:
 * Low-to-moderate refined saturation inspired by House of Staunton woods,
 * Song celadon porcelain, brushed platinum, aged champagne gold, and museum gemstones.
 */
export const CURATED_PIECE_SWATCHES: ColorSwatch[] = [
  // Row 1 — Sắc Sáng Quý Tộc (Noble Lights & Precious Metals)
  { id: 'royal-ivory', name: 'Ngà Hoàng Gia', hex: '#F5EFE2', recommendedFor: 'white', family: 'noble-light' },
  { id: 'satin-platinum', name: 'Bạch Kim Mờ', hex: '#DFE4EA', recommendedFor: 'white', family: 'noble-light' },
  { id: 'champagne-gold', name: 'Vàng Sâm-panh', hex: '#DFC896', recommendedFor: 'white', family: 'noble-light' },
  { id: 'antique-rose', name: 'Vàng Hồng Cổ', hex: '#D7B1A7', recommendedFor: 'white', family: 'noble-light' },
  { id: 'celadon-jade', name: 'Ngọc Sứ Celadon', hex: '#B8CBBF', recommendedFor: 'white', family: 'noble-light' },
  { id: 'wedgwood-slate', name: 'Lam Sứ Wedgwood', hex: '#B5C2D1', recommendedFor: 'white', family: 'noble-light' },

  // Row 2 — Đá Quý Trầm & Kim Loại Cổ (Muted Gemstones & Aged Patina)
  { id: 'burnished-bronze', name: 'Đồng Cổ Hoàng Gia', hex: '#A67C52', recommendedFor: 'both', family: 'gemstone' },
  { id: 'cognac-amber', name: 'Hổ Phách Cognac', hex: '#8F5B34', recommendedFor: 'both', family: 'gemstone' },
  { id: 'imperial-emerald', name: 'Lục Bảo Trầm', hex: '#24594B', recommendedFor: 'both', family: 'gemstone' },
  { id: 'prussian-sapphire', name: 'Lam Sapphire Cổ', hex: '#274166', recommendedFor: 'both', family: 'gemstone' },
  { id: 'bordeaux-garnet', name: 'Đỏ Vang Bordeaux', hex: '#6E2432', recommendedFor: 'both', family: 'gemstone' },
  { id: 'imperial-aubergine', name: 'Tím Thạch Anh Trầm', hex: '#4A3359', recommendedFor: 'black', family: 'gemstone' },

  // Row 3 — Gỗ Quý & Đá Đen Đẳng Cấp (Heirloom Woods & Deep Obsidian)
  { id: 'indian-rosewood', name: 'Gỗ Hồng Sắc', hex: '#5C3228', recommendedFor: 'black', family: 'precious-dark' },
  { id: 'smoked-walnut', name: 'Gỗ Óc Chó Đậm', hex: '#433227', recommendedFor: 'black', family: 'precious-dark' },
  { id: 'gunmetal-titanium', name: 'Titan Xám Cổ', hex: '#3F4856', recommendedFor: 'black', family: 'precious-dark' },
  { id: 'midnight-slate', name: 'Xanh Đêm Midnight', hex: '#212B3B', recommendedFor: 'black', family: 'precious-dark' },
  { id: 'racing-pine', name: 'Xanh Rêu Quý Tộc', hex: '#1E352F', recommendedFor: 'black', family: 'precious-dark' },
  { id: 'velvet-obsidian', name: 'Hắc Diện Thạch', hex: '#1C1E24', recommendedFor: 'black', family: 'precious-dark' },
];

export const LUXURY_COLOR_DUOS: LuxuryColorDuo[] = [
  { id: 'ivory-obsidian', name: 'Ngà · Hắc Diện', white: '#F5EFE2', black: '#1C1E24' },
  { id: 'champagne-bordeaux', name: 'Sâm-panh · Vang', white: '#DFC896', black: '#6E2432' },
  { id: 'platinum-sapphire', name: 'Bạch Kim · Lam', white: '#DFE4EA', black: '#274166' },
  { id: 'celadon-rosewood', name: 'Ngọc · Gỗ Hồng', white: '#B8CBBF', black: '#5C3228' },
  { id: 'rose-midnight', name: 'Vàng Hồng · Đêm', white: '#D7B1A7', black: '#212B3B' },
  { id: 'ivory-emerald', name: 'Ngà · Lục Bảo', white: '#F5EFE2', black: '#24594B' },
];

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number; // 0..360
  s: number; // 0..100
  l: number; // 0..100
}

export interface PieceVisualPalette {
  fill: string;
  fillSecondary: string;
  /** Sculptural directional gradient stops for rich 3D porcelain/metal/wood volume */
  gradLight: string;
  gradMid: string;
  gradDark: string;
  /** Subtle warm/cool metallic sheen for collar accents & bevels */
  collarAccent: string;
  stroke: string;
  innerDetail: string;
  highlight: string;
  shadow: string;
  isLight: boolean;
  luminance: number;
}

export function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return '#F5EFE2';
}

export function hexToRgb(hex: string): RGB {
  const norm = normalizeHex(hex);
  return {
    r: parseInt(norm.slice(1, 3), 16),
    g: parseInt(norm.slice(3, 5), 16),
    b: parseInt(norm.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      default:
        h = ((rn - gn) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

/**
 * WCAG 2.1 relative luminance (0 = pure black, 1 = pure white).
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const cs = c / 255;
    return cs <= 0.03928 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * WCAG 2.1 contrast ratio between two hex colors (1.0 .. 21.0).
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Automatically derives optimal sculptural lighting gradients, outer ink stroke,
 * filigree engraving linework, specular highlight, and drop shadow for any chosen
 * piece color so pieces look museum-grade and razor-sharp on every board theme.
 */
export function computePieceVisualPalette(rawHex: string): PieceVisualPalette {
  const fill = normalizeHex(rawHex);
  const lum = getRelativeLuminance(fill);
  const hsl = hexToHsl(fill);
  const isLight = lum >= 0.34;

  if (isLight) {
    const stroke = hslToHex({
      h: hsl.h,
      s: Math.min(hsl.s, 26),
      l: Math.max(11, Math.min(18, hsl.l - 66)),
    });
    const gradLight = hslToHex({
      h: hsl.h,
      s: Math.max(0, hsl.s - 12),
      l: Math.min(99, hsl.l + 9),
    });
    const gradMid = fill;
    const gradDark = hslToHex({
      h: hsl.h,
      s: Math.min(85, hsl.s + 8),
      l: Math.max(24, hsl.l - 18),
    });
    const fillSecondary = hslToHex({
      h: hsl.h,
      s: Math.min(85, hsl.s + 6),
      l: Math.max(22, hsl.l - 13),
    });
    const collarAccent = hslToHex({
      h: hsl.h,
      s: Math.min(70, hsl.s + 10),
      l: Math.max(28, hsl.l - 24),
    });
    const innerDetail = hslToHex({
      h: hsl.h,
      s: Math.min(hsl.s, 30),
      l: Math.max(16, Math.min(28, hsl.l - 50)),
    });
    const highlight = '#FFFFFF';
    return {
      fill,
      fillSecondary,
      gradLight,
      gradMid,
      gradDark,
      collarAccent,
      stroke,
      innerDetail,
      highlight,
      shadow: 'rgba(10, 12, 18, 0.44)',
      isLight: true,
      luminance: lum,
    };
  }

  // Dark / rich gemstone / heirloom wood -> refined satin champagne/silver rim & subtle 3D luster
  const stroke =
    lum < 0.06
      ? '#DDD6C7' // Warm satin silver-ivory rim for obsidian/ebony (luxurious & high contrast)
      : hslToHex({
          h: hsl.h,
          s: Math.min(36, Math.max(12, hsl.s * 0.45)),
          l: 87,
        });
  const gradLight = hslToHex({
    h: hsl.h,
    s: Math.max(6, hsl.s - 4),
    l: Math.min(54, hsl.l + 18),
  });
  const gradMid = fill;
  const gradDark = hslToHex({
    h: hsl.h,
    s: Math.min(100, hsl.s + 8),
    l: Math.max(4, hsl.l - 12),
  });
  const fillSecondary = hslToHex({
    h: hsl.h,
    s: Math.min(100, hsl.s + 6),
    l: Math.max(5, hsl.l - 8),
  });
  const collarAccent = hslToHex({
    h: hsl.h,
    s: Math.min(48, Math.max(16, hsl.s * 0.6)),
    l: Math.min(82, Math.max(66, hsl.l + 44)),
  });
  const innerDetail = hslToHex({
    h: hsl.h,
    s: Math.min(44, Math.max(14, hsl.s * 0.55)),
    l: Math.min(90, Math.max(75, hsl.l + 54)),
  });
  const highlight = hslToHex({
    h: hsl.h,
    s: Math.min(40, hsl.s * 0.5),
    l: Math.min(95, hsl.l + 42),
  });

  return {
    fill,
    fillSecondary,
    gradLight,
    gradMid,
    gradDark,
    collarAccent,
    stroke,
    innerDetail,
    highlight,
    shadow: 'rgba(0, 0, 0, 0.58)',
    isLight: false,
    luminance: lum,
  };
}
