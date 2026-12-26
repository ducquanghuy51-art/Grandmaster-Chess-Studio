import type { ThemeId } from '../types/chess';

export interface BoardTheme {
  id: ThemeId;
  name: string;
  viName: string;
  tagline: string;
  isDark: boolean;
  // App Shell Palette (60-30-10)
  pageBg: string;
  pageGradient: string;
  surfaceBg: string;
  surfaceElevated: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentText: string;
  accentSoft: string;
  // Board Surface
  boardFrameBg: string;
  boardFrameBorder: string;
  lightSquare: string;
  darkSquare: string;
  lightSquareTexture?: string;
  darkSquareTexture?: string;
  coordOnLight: string;
  coordOnDark: string;
  selectedSquare: string;
  lastMoveFrom: string;
  lastMoveTo: string;
  legalDot: string;
  legalCaptureRing: string;
  coachArrowColor: string;
  previewSwatches: [string, string, string];
}

// Inline SVG data URIs for subtle, crisp material grain (zero external network fetches)
const MARBLE_LIGHT_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cpath d='M0 24 Q 35 16, 62 34 T 120 26' fill='none' stroke='%23948B7B' stroke-opacity='0.14' stroke-width='1.1'/%3E%3Cpath d='M10 92 Q 48 76, 84 96 T 120 84' fill='none' stroke='%23887F70' stroke-opacity='0.11' stroke-width='0.8'/%3E%3C/svg%3E")`;
const MARBLE_DARK_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cpath d='M0 44 Q 40 30, 74 52 T 120 38' fill='none' stroke='%23D6C7A3' stroke-opacity='0.13' stroke-width='1'/%3E%3Cpath d='M18 104 Q 60 88, 96 106' fill='none' stroke='%23E5DEC9' stroke-opacity='0.09' stroke-width='0.75'/%3E%3C/svg%3E")`;
const WALNUT_LIGHT_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60' viewBox='0 0 120 60'%3E%3Cpath d='M0 12 Q 60 8, 120 14 M0 30 Q 55 34, 120 28 M0 48 Q 65 44, 120 50' fill='none' stroke='%239C6F44' stroke-opacity='0.11' stroke-width='1.2'/%3E%3C/svg%3E")`;
const WALNUT_DARK_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60' viewBox='0 0 120 60'%3E%3Cpath d='M0 10 Q 50 15, 120 9 M0 28 Q 65 24, 120 30 M0 46 Q 48 51, 120 45' fill='none' stroke='%23291409' stroke-opacity='0.22' stroke-width='1.4'/%3E%3C/svg%3E")`;
const CYBER_GRID_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpath d='M40 0H0V40' fill='none' stroke='%2338BDF8' stroke-opacity='0.08' stroke-width='0.8'/%3E%3C/svg%3E")`;
const ZEN_WASHI_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cline x1='0' y1='20' x2='80' y2='20' stroke='%2378716C' stroke-opacity='0.06' stroke-width='0.7'/%3E%3Cline x1='0' y1='60' x2='80' y2='60' stroke='%2378716C' stroke-opacity='0.05' stroke-width='0.7'/%3E%3C/svg%3E")`;

export const BOARD_THEMES: Record<ThemeId, BoardTheme> = {
  'royal-marble': {
    id: 'royal-marble',
    name: 'Royal Marble',
    viName: 'Cẩm thạch Hoàng gia',
    tagline: 'Đá vân ánh kim sang trọng',
    isDark: true,
    pageBg: '#101216',
    pageGradient: 'radial-gradient(ellipse at 50% 0%, #1F222A 0%, #101216 65%)',
    surfaceBg: '#171A21',
    surfaceElevated: '#1E222B',
    borderSubtle: 'rgba(212, 175, 55, 0.16)',
    borderStrong: 'rgba(212, 175, 55, 0.38)',
    textPrimary: '#F5F2EA',
    textSecondary: '#C8C2B4',
    textMuted: '#8D8779',
    accent: '#C9A24B',
    accentHover: '#DAB55F',
    accentText: '#111216',
    accentSoft: 'rgba(201, 162, 75, 0.15)',
    boardFrameBg: '#1C1E24',
    boardFrameBorder: 'rgba(212, 175, 55, 0.45)',
    lightSquare: '#EAE4D7',
    darkSquare: '#47505E',
    lightSquareTexture: MARBLE_LIGHT_SVG,
    darkSquareTexture: MARBLE_DARK_SVG,
    coordOnLight: '#47505E',
    coordOnDark: '#E6DEC8',
    selectedSquare: 'rgba(201, 162, 75, 0.48)',
    lastMoveFrom: 'rgba(201, 162, 75, 0.28)',
    lastMoveTo: 'rgba(201, 162, 75, 0.42)',
    legalDot: 'rgba(17, 24, 39, 0.34)',
    legalCaptureRing: 'rgba(201, 162, 75, 0.82)',
    coachArrowColor: '#10B981',
    previewSwatches: ['#EAE4D7', '#47505E', '#C9A24B'],
  },
  'classic-walnut': {
    id: 'classic-walnut',
    name: 'Classic Walnut',
    viName: 'Gỗ Óc chó Cổ điển',
    tagline: 'Vân gỗ chuẩn giải đấu FIDE',
    isDark: true,
    pageBg: '#1A130F',
    pageGradient: 'radial-gradient(ellipse at 50% 0%, #2A1F18 0%, #17110D 68%)',
    surfaceBg: '#231914',
    surfaceElevated: '#2D2019',
    borderSubtle: 'rgba(217, 174, 118, 0.16)',
    borderStrong: 'rgba(217, 174, 118, 0.36)',
    textPrimary: '#F6EFE6',
    textSecondary: '#D2C1AD',
    textMuted: '#99836C',
    accent: '#D49A4A',
    accentHover: '#E2AC5E',
    accentText: '#1B120C',
    accentSoft: 'rgba(212, 154, 74, 0.16)',
    boardFrameBg: '#362115',
    boardFrameBorder: 'rgba(212, 154, 74, 0.42)',
    lightSquare: '#E7CFAF',
    darkSquare: '#8B5A36',
    lightSquareTexture: WALNUT_LIGHT_SVG,
    darkSquareTexture: WALNUT_DARK_SVG,
    coordOnLight: '#6F4222',
    coordOnDark: '#F2DEC3',
    selectedSquare: 'rgba(234, 179, 8, 0.44)',
    lastMoveFrom: 'rgba(234, 179, 8, 0.26)',
    lastMoveTo: 'rgba(234, 179, 8, 0.4)',
    legalDot: 'rgba(42, 24, 12, 0.34)',
    legalCaptureRing: 'rgba(234, 179, 8, 0.85)',
    coachArrowColor: '#22C55E',
    previewSwatches: ['#E7CFAF', '#8B5A36', '#D49A4A'],
  },
  'cyberpunk-neon': {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk Neon',
    viName: 'Cyberpunk Neon',
    tagline: 'Lưới ánh sáng tối giản hiện đại',
    isDark: true,
    pageBg: '#090D16',
    pageGradient: 'radial-gradient(ellipse at 50% 0%, #121D33 0%, #080B13 70%)',
    surfaceBg: '#0F1624',
    surfaceElevated: '#162033',
    borderSubtle: 'rgba(56, 189, 248, 0.18)',
    borderStrong: 'rgba(56, 189, 248, 0.45)',
    textPrimary: '#F0F6FF',
    textSecondary: '#B2C5DF',
    textMuted: '#6F86A8',
    accent: '#22D3EE',
    accentHover: '#38E3FB',
    accentText: '#07131D',
    accentSoft: 'rgba(34, 211, 238, 0.15)',
    boardFrameBg: '#0B1220',
    boardFrameBorder: 'rgba(34, 211, 238, 0.48)',
    lightSquare: '#2B3A54',
    darkSquare: '#151E30',
    lightSquareTexture: CYBER_GRID_SVG,
    darkSquareTexture: CYBER_GRID_SVG,
    coordOnLight: '#93C5FD',
    coordOnDark: '#38BDF8',
    selectedSquare: 'rgba(34, 211, 238, 0.36)',
    lastMoveFrom: 'rgba(168, 85, 247, 0.28)',
    lastMoveTo: 'rgba(34, 211, 238, 0.34)',
    legalDot: 'rgba(56, 189, 248, 0.52)',
    legalCaptureRing: 'rgba(244, 63, 94, 0.86)',
    coachArrowColor: '#38BDF8',
    previewSwatches: ['#2B3A54', '#151E30', '#22D3EE'],
  },
  'minimalist-zen': {
    id: 'minimalist-zen',
    name: 'Minimalist Zen',
    viName: 'Tối giản Nhật Bản',
    tagline: 'Dịu mắt, tĩnh lặng tuyệt đối',
    isDark: false,
    pageBg: '#F4F1EB',
    pageGradient: 'linear-gradient(180deg, #F7F5F0 0%, #EFECE4 100%)',
    surfaceBg: '#FCFBF8',
    surfaceElevated: '#F2EFE8',
    borderSubtle: 'rgba(68, 64, 60, 0.12)',
    borderStrong: 'rgba(68, 64, 60, 0.26)',
    textPrimary: '#1F2421',
    textSecondary: '#4B524D',
    textMuted: '#787E79',
    accent: '#2F5D50',
    accentHover: '#244A3F',
    accentText: '#FAF9F5',
    accentSoft: 'rgba(47, 93, 80, 0.11)',
    boardFrameBg: '#E6E1D6',
    boardFrameBorder: 'rgba(68, 64, 60, 0.24)',
    lightSquare: '#F3EFE6',
    darkSquare: '#8F9B8E',
    lightSquareTexture: ZEN_WASHI_SVG,
    darkSquareTexture: ZEN_WASHI_SVG,
    coordOnLight: '#5C695C',
    coordOnDark: '#F6F4EE',
    selectedSquare: 'rgba(47, 93, 80, 0.34)',
    lastMoveFrom: 'rgba(180, 148, 76, 0.26)',
    lastMoveTo: 'rgba(180, 148, 76, 0.42)',
    legalDot: 'rgba(31, 36, 33, 0.28)',
    legalCaptureRing: 'rgba(47, 93, 80, 0.78)',
    coachArrowColor: '#2F5D50',
    previewSwatches: ['#F3EFE6', '#8F9B8E', '#2F5D50'],
  },
};

export const THEME_LIST: BoardTheme[] = [
  BOARD_THEMES['royal-marble'],
  BOARD_THEMES['classic-walnut'],
  BOARD_THEMES['cyberpunk-neon'],
  BOARD_THEMES['minimalist-zen'],
];
