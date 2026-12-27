import type { Color, PieceSymbol, Square } from 'chess.js';

export type ThemeId = 'royal-marble' | 'classic-walnut' | 'cyberpunk-neon' | 'minimalist-zen';

export type PieceStyleId = 'staunton' | 'modern-flat' | 'neo-artistic';

export type AIDifficultyId = 'beginner' | 'club' | 'master' | 'grandmaster';

export type GameMode = 'ai' | 'pvp';

export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type GamePhase = 'opening' | 'middlegame' | 'endgame';

export type EngineSource = 'stockfish-19-wasm' | 'local-ts-fallback';

export type TimeControlId =
  | 'unlimited'
  | 'bullet-1-0'
  | 'blitz-3-2'
  | 'blitz-5-0'
  | 'rapid-10-0'
  | 'rapid-15-10';

export interface TimeControlConfig {
  id: TimeControlId;
  label: string;
  shortLabel: string;
  category: string;
  initialMs: number;
  incrementMs: number;
  pgnTag: string;
}

export const TIME_CONTROLS: Record<TimeControlId, TimeControlConfig> = {
  unlimited: {
    id: 'unlimited',
    label: 'Không giới hạn',
    shortLabel: 'Tự do',
    category: 'Tự do',
    initialMs: 0,
    incrementMs: 0,
    pgnTag: '-',
  },
  'bullet-1-0': {
    id: 'bullet-1-0',
    label: 'Siêu Chớp 1+0',
    shortLabel: '1+0',
    category: 'Siêu chớp',
    initialMs: 60_000,
    incrementMs: 0,
    pgnTag: '60+0',
  },
  'blitz-3-2': {
    id: 'blitz-3-2',
    label: 'Cờ Chớp 3+2',
    shortLabel: '3+2',
    category: 'Cờ chớp',
    initialMs: 180_000,
    incrementMs: 2_000,
    pgnTag: '180+2',
  },
  'blitz-5-0': {
    id: 'blitz-5-0',
    label: 'Cờ Chớp 5+0',
    shortLabel: '5+0',
    category: 'Cờ chớp',
    initialMs: 300_000,
    incrementMs: 0,
    pgnTag: '300+0',
  },
  'rapid-10-0': {
    id: 'rapid-10-0',
    label: 'Cờ Nhanh 10+0',
    shortLabel: '10+0',
    category: 'Cờ nhanh',
    initialMs: 600_000,
    incrementMs: 0,
    pgnTag: '600+0',
  },
  'rapid-15-10': {
    id: 'rapid-15-10',
    label: 'Cờ Nhanh 15+10',
    shortLabel: '15+10',
    category: 'Cờ nhanh',
    initialMs: 900_000,
    incrementMs: 10_000,
    pgnTag: '900+10',
  },
};

export const TIME_CONTROL_LIST: TimeControlConfig[] = [
  TIME_CONTROLS.unlimited,
  TIME_CONTROLS['bullet-1-0'],
  TIME_CONTROLS['blitz-3-2'],
  TIME_CONTROLS['blitz-5-0'],
  TIME_CONTROLS['rapid-10-0'],
  TIME_CONTROLS['rapid-15-10'],
];

export interface AIDifficultyConfig {
  id: AIDifficultyId;
  elo: number;
  label: string;
  eloLabel: string;
  description: string;
  // Stockfish 19 NNUE UCI calibration
  uciLimitStrength: boolean;
  uciElo: number; // Valid Stockfish 19 range: 1320..3190
  skillLevel: number; // Valid Stockfish 19 range: 0..20
  uciDepth?: number;
  uciMoveTimeMs: number;
  // Fallback TS engine parameters
  maxDepth: number;
  timeBudgetMs: number;
  noiseCp: number;
  useBook: boolean;
  blunderChance: number;
}

export const AI_DIFFICULTIES: Record<AIDifficultyId, AIDifficultyConfig> = {
  beginner: {
    id: 'beginner',
    elo: 800,
    label: 'Tập sự',
    eloLabel: '800 Elo',
    description: 'Lối chơi thân thiện cho người mới làm quen cờ vua.',
    uciLimitStrength: true,
    uciElo: 1320,
    skillLevel: 0,
    uciDepth: 2,
    uciMoveTimeMs: 90,
    maxDepth: 2,
    timeBudgetMs: 180,
    noiseCp: 165,
    useBook: false,
    blunderChance: 0.28,
  },
  club: {
    id: 'club',
    elo: 1400,
    label: 'Câu lạc bộ',
    eloLabel: '1400 Elo',
    description: 'Stockfish 19 giới hạn 1400 Elo — cân bằng, khai thác sai lầm cơ bản.',
    uciLimitStrength: true,
    uciElo: 1400,
    skillLevel: 5,
    uciDepth: 8,
    uciMoveTimeMs: 260,
    maxDepth: 3,
    timeBudgetMs: 360,
    noiseCp: 48,
    useBook: true,
    blunderChance: 0.06,
  },
  master: {
    id: 'master',
    elo: 2000,
    label: 'Kiện tướng',
    eloLabel: '2000 Elo',
    description: 'Stockfish 19 chuẩn 2000 Elo — tính toán sâu và phối hợp sắc bén.',
    uciLimitStrength: true,
    uciElo: 2000,
    skillLevel: 13,
    uciDepth: 12,
    uciMoveTimeMs: 520,
    maxDepth: 4,
    timeBudgetMs: 750,
    noiseCp: 8,
    useBook: true,
    blunderChance: 0,
  },
  grandmaster: {
    id: 'grandmaster',
    elo: 3100,
    label: 'Đại kiện tướng',
    eloLabel: '3000+ Elo',
    description: 'Stockfish 19 NNUE toàn lực (>3000 Elo) — đẳng cấp siêu máy tính.',
    uciLimitStrength: false,
    uciElo: 3190,
    skillLevel: 20,
    uciMoveTimeMs: 950,
    maxDepth: 6,
    timeBudgetMs: 1400,
    noiseCp: 0,
    useBook: true,
    blunderChance: 0,
  },
};

export interface MoveRecord {
  ply: number; // 1-based half-move index
  moveNumber: number; // 1, 2, 3...
  color: Color;
  san: string;
  from: Square;
  to: Square;
  piece: PieceSymbol;
  captured?: PieceSymbol;
  promotion?: PieceSymbol;
  flags: string;
  fen: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isCastle: boolean;
  isEnPassant: boolean;
  timestamp: number; // Unix ms when move was played
  thinkTimeMs: number; // Duration spent thinking for this move
}

export interface OpeningInfo {
  eco: string;
  name: string;
  viName: string;
  description: string;
}

export interface EndgameInfo {
  code: string; // e.g., 'KP', 'KR+P', 'KQvKR', 'OCB'
  name: string;
  viName: string;
  principle: string;
  keyTip: string;
}

export interface EndgamePreset {
  id: string;
  name: string;
  viName: string;
  category: string;
  fen: string;
  recommendedSide: Color;
  goal: string;
}

export interface TacticalMotif {
  id:
    | 'checkmate'
    | 'check'
    | 'fork'
    | 'pin'
    | 'skewer'
    | 'discovered-attack'
    | 'promotion'
    | 'castling'
    | 'capture'
    | 'center-control'
    | 'development'
    | 'positional';
  titleVi: string;
  titleEn: string;
  explanation: string;
}

export interface CoachAnalysis {
  fen: string;
  evalCp: number; // Centipawns from White's perspective (+ favors White, - favors Black)
  mateIn?: number; // Positive = White mates in N, Negative = Black mates in N
  bestMove?: {
    from: Square;
    to: Square;
    san: string;
    promotion?: PieceSymbol;
  };
  depth: number;
  motif?: TacticalMotif;
  engineSource?: EngineSource;
}

export interface PieceColorConfig {
  white: string;
  black: string;
}

export interface GameEndInfo {
  reason:
    | 'checkmate'
    | 'stalemate'
    | 'threefold-repetition'
    | 'fifty-move-rule'
    | 'insufficient-material'
    | 'timeout'
    | 'resign'
    | 'draw';
  winner: Color | null;
  headline: string;
  subtitle: string;
}

export interface CheckInfo {
  inCheck: boolean;
  kingSquare: Square | null;
  attackerSquares: Square[];
  checkedColor: Color | null;
}

export interface CapturedSummary {
  byWhite: PieceSymbol[]; // Black pieces captured by White
  byBlack: PieceSymbol[]; // White pieces captured by Black
  materialDiff: number; // Positive = White ahead, Negative = Black ahead
}

export interface StudioPreferences {
  theme: ThemeId;
  pieceStyle: PieceStyleId;
  pieceColors: PieceColorConfig;
  soundEnabled: boolean;
  soundVolume: number;
  coachMode: boolean;
  showCheckRay: boolean;
  showCoordinates: boolean;
  difficulty: AIDifficultyId;
  gameMode: GameMode;
  playerColor: Color;
  timeControl: TimeControlId;
}

export interface BoardPiece {
  square: Square;
  type: PieceSymbol;
  color: Color;
}
