import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';
import {
  AI_DIFFICULTIES,
  type AIDifficultyId,
  type CoachAnalysis,
} from '../types/chess';
import { getBookMove } from './openings';
import { explainMoveTactics } from './tactics';

// PeSTO Midgame & Endgame piece values (Grandmaster-tuned Rofchade values)
const MG_VALUE: Record<PieceSymbol, number> = {
  p: 82,
  n: 337,
  b: 365,
  r: 477,
  q: 1025,
  k: 0,
};

const EG_VALUE: Record<PieceSymbol, number> = {
  p: 94,
  n: 281,
  b: 297,
  r: 512,
  q: 936,
  k: 0,
};

const GAME_PHASE_INC: Record<PieceSymbol, number> = {
  p: 0,
  n: 1,
  b: 1,
  r: 2,
  q: 4,
  k: 0,
};

// PeSTO Midgame Piece-Square Tables (indexed 0 = a8 .. 63 = h1 for White)
const MG_PST: Record<PieceSymbol, readonly number[]> = {
  p: [
      0,   0,   0,   0,   0,   0,  0,   0,
     98, 134,  61,  95,  68, 126, 34, -11,
     -6,   7,  26,  31,  65,  56, 25, -20,
    -14,  13,   6,  21,  23,  12, 17, -23,
    -27,  -2,  -5,  12,  17,   6, 10, -25,
    -26,  -4,  -4, -10,   3,   3, 33, -12,
    -35,  -1, -20, -23, -15,  24, 38, -22,
      0,   0,   0,   0,   0,   0,  0,   0,
  ],
  n: [
   -167, -89, -34, -49,  61, -97, -15, -107,
    -73, -41,  72,  36,  23,  62,   7,  -17,
    -47,  60,  37,  65,  84, 129,  73,   44,
     -9,  17,  19,  53,  37,  69,  18,   22,
    -13,   4,  16,  13,  28,  19,  21,   -8,
    -23,  -9,  12,  10,  19,  17,  25,  -16,
    -29, -53, -12,  -3,  -1,  18, -14,  -19,
   -105, -21, -58, -33, -17, -28, -19,  -23,
  ],
  b: [
    -29,   4, -82, -37, -25, -42,   7,  -8,
    -26,  16, -18, -13,  30,  59,  18, -47,
    -16,  37,  43,  40,  35,  50,  37,  -2,
     -4,   5,  19,  50,  37,  37,   7,  -2,
     -6,  13,  13,  26,  34,  12,  10,   4,
      0,  15,  15,  15,  14,  27,  18,  10,
      4,  15,  16,   0,   7,  21,  33,   1,
    -33,  -3, -14, -21, -13, -12, -39, -21,
  ],
  r: [
     32,  42,  32,  51, 63,  9,  31,  43,
     27,  32,  58,  62, 80, 67,  26,  44,
     -5,  19,  26,  36, 17, 45,  61,  16,
    -24, -11,   7,  26, 24, 35,  -8, -20,
    -36, -26, -12,  -1,  9, -7,   6, -23,
    -45, -25, -16, -17,  3,  0,  -5, -33,
    -44, -16, -20,  -9, -1, 11,  -6, -71,
    -19, -13,   1,  17, 16,  7, -37, -26,
  ],
  q: [
    -28,   0,  29,  12,  59,  44,  43,  45,
    -24, -39,  -5,   1, -16,  57,  28,  54,
    -13, -17,   7,   8,  29,  56,  47,  57,
    -27, -27, -16, -16,  -1,  17,  -2,   1,
     -9, -26,  -9, -10,  -2,  -4,   3,  -3,
    -14,   2, -11,  -2,  -5,   2,  14,   5,
    -35,  -8,  11,   2,   8,  15,  -3,   1,
     -1, -18,  -9,  10, -15, -25, -31, -50,
  ],
  k: [
    -65,  23,  16, -15, -56, -34,   2,  13,
     29,  -1, -20,  -7,  -8,  -4, -38, -29,
     -9,  24,   2, -16, -20,   6,  22, -22,
    -17, -20, -12, -27, -30, -25, -14, -36,
    -49,  -1, -27, -39, -46, -44, -33, -51,
    -14, -14, -22, -46, -44, -30, -15, -27,
      1,   7,  -8, -64, -43, -16,   9,   8,
    -15,  36,  12, -54,   8, -28,  24,  14,
  ],
};

// PeSTO Endgame Piece-Square Tables
const EG_PST: Record<PieceSymbol, readonly number[]> = {
  p: [
      0,   0,   0,   0,   0,   0,   0,   0,
    178, 173, 158, 134, 147, 132, 165, 187,
     94, 100,  85,  67,  56,  53,  82,  84,
     32,  24,  13,   5,  -2,   4,  17,  17,
     13,   9,  -3,  -7,  -7,  -8,   3,  -1,
      4,   7,  -6,   1,   0,  -5,  -1,  -8,
     13,   8,   8,  10,  13,   0,   2,  -7,
      0,   0,   0,   0,   0,   0,   0,   0,
  ],
  n: [
    -58, -38, -13, -28, -31, -27, -63, -99,
    -25,  -8, -25,  -2,  -9, -25, -24, -52,
    -24, -20,  10,   9,  -1,  -9, -19, -41,
    -17,   3,  22,  22,  22,  11,   8, -18,
    -18,  -6,  16,  25,  16,  17,   4, -18,
    -23,  -3,  -1,  15,  10,  -3, -20, -22,
    -42, -20, -10,  -5,  -2, -20, -23, -44,
    -29, -51, -23, -15, -22, -18, -50, -64,
  ],
  b: [
    -14, -21, -11,  -8, -7,  -9, -17, -24,
     -8,  -4,   7, -12, -3, -13,  -4, -14,
      2,  -8,   0,  -1, -2,   6,   0,   4,
     -3,   9,  12,   9, 14,  10,   3,   2,
     -6,   3,  13,  19,  7,  10,  -3,  -9,
    -12,  -3,   8,  10, 13,   3,  -7, -15,
    -14, -18,  -7,  -1,  4,  -9, -15, -27,
    -23,  -9, -23,  -5, -9, -16,  -5, -17,
  ],
  r: [
     13, 10, 18, 15, 12,  12,   8,   5,
     11, 13, 13, 11, -3,   3,   8,   3,
      7,  7,  7,  5,  4,  -3,  -5,  -3,
      4,  3, 13,  1,  2,   1,  -1,   2,
      3,  5,  8,  4, -5,  -6,  -8, -11,
     -4,  0, -5, -1, -7, -12,  -8, -16,
     -6, -6,  0,  2, -9,  -9, -11,  -3,
     -9,  2,  3, -1, -5, -13,   4, -20,
  ],
  q: [
     -9,  22,  22,  27,  27,  19,  10,  20,
    -17,  20,  32,  41,  58,  25,  30,   0,
    -20,   6,   9,  49,  47,  35,  19,   9,
      3,  22,  24,  45,  57,  40,  57,  36,
    -18,  28,  19,  47,  31,  34,  39,  23,
    -16, -27,  15,   6,   9,  17,  10,   5,
    -22, -23, -30, -16, -16, -23, -36, -32,
    -33, -28, -22, -43,  -5, -32, -20, -41,
  ],
  k: [
    -74, -35, -18, -18, -11,  15,   4, -17,
    -12,  17,  14,  17,  17,  38,  23,  11,
     10,  17,  23,  15,  20,  45,  44,  13,
     -8,  22,  24,  27,  26,  33,  26,   3,
    -18,  -4,  21,  24,  27,  23,   9, -11,
    -19,  -3,  11,  21,  23,  16,   7,  -9,
    -27, -11,   4,  13,  14,   4,  -5, -17,
    -53, -34, -21, -11, -28, -14, -24, -43,
  ],
};

const MATE_SCORE = 30000;
const INF = 40000;

const MVV_VAL: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 20,
};

interface TTEntry {
  depth: number;
  score: number;
  flag: 'exact' | 'lower' | 'upper';
  bestMoveUci: string;
}

const MAX_TT_SIZE = 32000;

/**
 * Static Tapered Evaluation from the side-to-move's perspective (for Negamax).
 */
export function evaluatePosition(chess: Chess): number {
  const board = chess.board();
  let mgWhite = 0;
  let mgBlack = 0;
  let egWhite = 0;
  let egBlack = 0;
  let phase = 0;
  let whiteBishops = 0;
  let blackBishops = 0;
  const whitePawnFiles = new Int8Array(8);
  const blackPawnFiles = new Int8Array(8);

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const cell = board[r][f];
      if (!cell) continue;
      const t = cell.type;
      phase += GAME_PHASE_INC[t];

      if (cell.color === 'w') {
        const idx = r * 8 + f;
        mgWhite += MG_VALUE[t] + MG_PST[t][idx];
        egWhite += EG_VALUE[t] + EG_PST[t][idx];
        if (t === 'b') whiteBishops++;
        if (t === 'p') whitePawnFiles[f]++;
      } else {
        const idx = (7 - r) * 8 + f; // Mirror vertically for Black
        mgBlack += MG_VALUE[t] + MG_PST[t][idx];
        egBlack += EG_VALUE[t] + EG_PST[t][idx];
        if (t === 'b') blackBishops++;
        if (t === 'p') blackPawnFiles[f]++;
      }
    }
  }

  // Bishop pair bonus
  if (whiteBishops >= 2) {
    mgWhite += 32;
    egWhite += 48;
  }
  if (blackBishops >= 2) {
    mgBlack += 32;
    egBlack += 48;
  }

  // Doubled & isolated pawn structural adjustments
  for (let f = 0; f < 8; f++) {
    if (whitePawnFiles[f] > 1) {
      mgWhite -= 14 * (whitePawnFiles[f] - 1);
      egWhite -= 20 * (whitePawnFiles[f] - 1);
    }
    if (blackPawnFiles[f] > 1) {
      mgBlack -= 14 * (blackPawnFiles[f] - 1);
      egBlack -= 20 * (blackPawnFiles[f] - 1);
    }
    if (whitePawnFiles[f] > 0) {
      const hasNeighbor = (f > 0 && whitePawnFiles[f - 1] > 0) || (f < 7 && whitePawnFiles[f + 1] > 0);
      if (!hasNeighbor) {
        mgWhite -= 12;
        egWhite -= 16;
      }
    }
    if (blackPawnFiles[f] > 0) {
      const hasNeighbor = (f > 0 && blackPawnFiles[f - 1] > 0) || (f < 7 && blackPawnFiles[f + 1] > 0);
      if (!hasNeighbor) {
        mgBlack -= 12;
        egBlack -= 16;
      }
    }
  }

  const mgScore = mgWhite - mgBlack;
  const egScore = egWhite - egBlack;
  const clampedPhase = Math.min(24, phase);
  const taperedWhiteScore = Math.round((mgScore * clampedPhase + egScore * (24 - clampedPhase)) / 24);

  return chess.turn() === 'w' ? taperedWhiteScore : -taperedWhiteScore;
}

function moveToUci(m: Move): string {
  return `${m.from}${m.to}${m.promotion ?? ''}`;
}

function scoreMoveOrder(m: Move, ttBestUci: string | undefined, killerUci: string | undefined): number {
  const uci = moveToUci(m);
  if (uci === ttBestUci) return 100000;
  let score = 0;
  if (m.captured) {
    score += 10000 + MVV_VAL[m.captured] * 100 - MVV_VAL[m.piece] * 10;
  }
  if (m.promotion) {
    score += 9000 + MVV_VAL[m.promotion] * 100;
  }
  if (uci === killerUci) {
    score += 8000;
  }
  if (m.san.includes('+')) score += 500;
  if (m.flags.includes('k') || m.flags.includes('q')) score += 350;
  return score;
}

interface SearchContext {
  startTime: number;
  deadline: number;
  nodes: number;
  aborted: boolean;
  tt: Map<string, TTEntry>;
  killers: Map<number, string>;
}

function getTTKey(chess: Chess): string {
  // Position key: piece placement + turn + castling + ep square
  const parts = chess.fen().split(' ');
  return `${parts[0]} ${parts[1]} ${parts[2]} ${parts[3]}`;
}

function quiescence(
  chess: Chess,
  alpha: number,
  beta: number,
  ply: number,
  ctx: SearchContext
): number {
  ctx.nodes++;
  if ((ctx.nodes & 511) === 0 && performance.now() > ctx.deadline) {
    ctx.aborted = true;
    return 0;
  }

  if (chess.isCheckmate()) return -MATE_SCORE + ply;
  if (chess.isDraw()) return 0;

  const inCheck = chess.inCheck();
  let standPat = evaluatePosition(chess);

  if (!inCheck) {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
  }

  // Cap quiescence depth to avoid explosion
  if (ply >= 14) return standPat;

  const moves = chess.moves({ verbose: true });
  const tacticalMoves = inCheck
    ? moves
    : moves.filter((m) => m.captured || m.promotion);

  if (tacticalMoves.length === 0) return standPat;

  tacticalMoves.sort((a, b) => scoreMoveOrder(b, undefined, undefined) - scoreMoveOrder(a, undefined, undefined));

  for (const m of tacticalMoves) {
    // Delta pruning for weak captures when not in check
    if (!inCheck && m.captured && !m.promotion) {
      const gain = MG_VALUE[m.captured] + 180;
      if (standPat + gain < alpha) continue;
    }

    chess.move(m);
    const score = -quiescence(chess, -beta, -alpha, ply + 1, ctx);
    chess.undo();

    if (ctx.aborted) return 0;
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }

  return alpha;
}

function negamax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  ply: number,
  ctx: SearchContext
): number {
  ctx.nodes++;
  if ((ctx.nodes & 511) === 0 && performance.now() > ctx.deadline) {
    ctx.aborted = true;
    return 0;
  }

  if (chess.isCheckmate()) return -MATE_SCORE + ply;
  if (chess.isDraw()) return 0;

  const inCheck = chess.inCheck();
  const effectiveDepth = inCheck && ply < 12 ? depth + 1 : depth;

  if (effectiveDepth <= 0) {
    return quiescence(chess, alpha, beta, ply, ctx);
  }

  const origAlpha = alpha;
  const key = getTTKey(chess);
  const ttEntry = ctx.tt.get(key);
  if (ttEntry && ttEntry.depth >= effectiveDepth && ply > 0) {
    if (ttEntry.flag === 'exact') return ttEntry.score;
    if (ttEntry.flag === 'lower' && ttEntry.score > alpha) alpha = ttEntry.score;
    else if (ttEntry.flag === 'upper' && ttEntry.score < beta) beta = ttEntry.score;
    if (alpha >= beta) return ttEntry.score;
  }

  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) {
    return inCheck ? -MATE_SCORE + ply : 0;
  }

  const killerUci = ctx.killers.get(ply);
  moves.sort((a, b) => scoreMoveOrder(b, ttEntry?.bestMoveUci, killerUci) - scoreMoveOrder(a, ttEntry?.bestMoveUci, killerUci));

  let bestScore = -INF;
  let bestMoveUci = moveToUci(moves[0]);

  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    chess.move(m);

    let score: number;
    // Late Move Reductions (LMR) for quiet late moves at higher depths
    if (
      i >= 4 &&
      effectiveDepth >= 3 &&
      !inCheck &&
      !m.captured &&
      !m.promotion &&
      !chess.inCheck()
    ) {
      score = -negamax(chess, effectiveDepth - 2, -alpha - 1, -alpha, ply + 1, ctx);
      if (score > alpha && !ctx.aborted) {
        score = -negamax(chess, effectiveDepth - 1, -beta, -alpha, ply + 1, ctx);
      }
    } else if (i > 0) {
      // Principal Variation Search (PVS) zero-window probe
      score = -negamax(chess, effectiveDepth - 1, -alpha - 1, -alpha, ply + 1, ctx);
      if (score > alpha && score < beta && !ctx.aborted) {
        score = -negamax(chess, effectiveDepth - 1, -beta, -alpha, ply + 1, ctx);
      }
    } else {
      score = -negamax(chess, effectiveDepth - 1, -beta, -alpha, ply + 1, ctx);
    }

    chess.undo();

    if (ctx.aborted) return 0;

    if (score > bestScore) {
      bestScore = score;
      bestMoveUci = moveToUci(m);
    }
    if (score > alpha) {
      alpha = score;
    }
    if (alpha >= beta) {
      if (!m.captured && !m.promotion) {
        ctx.killers.set(ply, moveToUci(m));
      }
      break;
    }
  }

  if (ctx.tt.size >= MAX_TT_SIZE) {
    ctx.tt.clear();
  }
  const flag: TTEntry['flag'] =
    bestScore <= origAlpha ? 'upper' : bestScore >= beta ? 'lower' : 'exact';
  ctx.tt.set(key, {
    depth: effectiveDepth,
    score: bestScore,
    flag,
    bestMoveUci,
  });

  return bestScore;
}

export interface EngineSearchResult {
  move: {
    from: Square;
    to: Square;
    san: string;
    promotion?: PieceSymbol;
  } | null;
  evalCp: number; // Always from White's perspective
  mateIn?: number;
  depth: number;
  nodes: number;
  fromBook: boolean;
}

/**
 * Computes the best chess move for a FEN position at the requested Elo tier.
 * Pure, deterministic-safe, zero UI dependencies.
 */
export function computeBestMove(
  fen: string,
  difficultyId: AIDifficultyId,
  sanHistory: string[] = []
): EngineSearchResult {
  const cfg = AI_DIFFICULTIES[difficultyId];
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });

  if (legalMoves.length === 0) {
    return { move: null, evalCp: 0, depth: 0, nodes: 0, fromBook: false };
  }

  // 1. Master Opening Book lookup when enabled
  if (cfg.useBook && sanHistory.length <= 12) {
    const bookSan = getBookMove(sanHistory);
    if (bookSan) {
      const bookMove = legalMoves.find((m) => m.san === bookSan);
      if (bookMove) {
        const staticEval = evaluatePosition(chess);
        const whiteEval = chess.turn() === 'w' ? staticEval : -staticEval;
        return {
          move: {
            from: bookMove.from,
            to: bookMove.to,
            san: bookMove.san,
            promotion: bookMove.promotion,
          },
          evalCp: whiteEval,
          depth: 0,
          nodes: 1,
          fromBook: true,
        };
      }
    }
  }

  // 2. Single legal move shortcut
  if (legalMoves.length === 1) {
    const only = legalMoves[0];
    const staticEval = evaluatePosition(chess);
    return {
      move: {
        from: only.from,
        to: only.to,
        san: only.san,
        promotion: only.promotion,
      },
      evalCp: chess.turn() === 'w' ? staticEval : -staticEval,
      depth: 1,
      nodes: 1,
      fromBook: false,
    };
  }

  // 3. Iterative Deepening Negamax with Alpha-Beta + Quiescence + TT
  const now = performance.now();
  const ctx: SearchContext = {
    startTime: now,
    deadline: now + cfg.timeBudgetMs,
    nodes: 0,
    aborted: false,
    tt: new Map<string, TTEntry>(),
    killers: new Map<number, string>(),
  };

  let bestMove: Move = legalMoves[0];
  let bestScoreSide = -INF;
  let completedDepth = 1;
  let rootScores: Array<{ move: Move; score: number }> = [];

  for (let depth = 1; depth <= cfg.maxDepth; depth++) {
    let iterBestMove = bestMove;
    let iterBestScore = -INF;
    const iterScores: Array<{ move: Move; score: number }> = [];

    // Order previous iteration's best move first
    const prevBestUci = moveToUci(bestMove);
    const ordered = [...legalMoves].sort(
      (a, b) => scoreMoveOrder(b, prevBestUci, undefined) - scoreMoveOrder(a, prevBestUci, undefined)
    );

    let alpha = -INF;
    const beta = INF;

    for (const m of ordered) {
      chess.move(m);
      const score = -negamax(chess, depth - 1, -beta, -alpha, 1, ctx);
      chess.undo();

      if (ctx.aborted) break;

      iterScores.push({ move: m, score });
      if (score > iterBestScore) {
        iterBestScore = score;
        iterBestMove = m;
      }
      if (score > alpha) {
        alpha = score;
      }
    }

    if (ctx.aborted) break;

    bestMove = iterBestMove;
    bestScoreSide = iterBestScore;
    completedDepth = depth;
    rootScores = iterScores;

    // Stop early if forced checkmate found
    if (Math.abs(bestScoreSide) > MATE_SCORE - 50) break;
    // Don't start next ply if more than 55% of budget already used
    if (performance.now() - ctx.startTime > cfg.timeBudgetMs * 0.55) break;
  }

  // 4. Elo Humanization for lower tiers (never blunder an immediate mate-in-1 if Master/GM)
  if (cfg.noiseCp > 0 && rootScores.length > 1 && bestScoreSide < MATE_SCORE - 50) {
    const sorted = [...rootScores].sort((a, b) => b.score - a.score);
    if (Math.random() < cfg.blunderChance && sorted.length >= 3) {
      // Pick from top 2..4 moves for beginner realism
      const idx = Math.min(sorted.length - 1, 1 + Math.floor(Math.random() * 3));
      bestMove = sorted[idx].move;
      bestScoreSide = sorted[idx].score;
    } else {
      // Add bounded Gaussian-like noise to top candidates
      const noisy = sorted
        .slice(0, Math.min(5, sorted.length))
        .map((item) => ({
          move: item.move,
          rawScore: item.score,
          noisyScore: item.score + (Math.random() * 2 - 1) * cfg.noiseCp,
        }))
        .sort((a, b) => b.noisyScore - a.noisyScore);
      bestMove = noisy[0].move;
      bestScoreSide = noisy[0].rawScore;
    }
  }

  const evalWhite = chess.turn() === 'w' ? bestScoreSide : -bestScoreSide;
  let mateIn: number | undefined;
  if (Math.abs(evalWhite) > MATE_SCORE - 100) {
    const pliesToMate = MATE_SCORE - Math.abs(evalWhite);
    const fullMoves = Math.max(1, Math.ceil(pliesToMate / 2));
    mateIn = evalWhite > 0 ? fullMoves : -fullMoves;
  }

  return {
    move: {
      from: bestMove.from,
      to: bestMove.to,
      san: bestMove.san,
      promotion: bestMove.promotion,
    },
    evalCp: evalWhite,
    mateIn,
    depth: completedDepth,
    nodes: ctx.nodes,
    fromBook: false,
  };
}

/**
 * Performs Coach Mode analysis: computes live evaluation, best move arrow,
 * and Grandmaster tactical motif explanation.
 */
export function analyzePositionForCoach(
  fen: string,
  sanHistory: string[] = [],
  timeBudgetMs = 420
): CoachAnalysis {
  const chess = new Chess(fen);
  if (chess.isGameOver()) {
    let evalCp = 0;
    let mateIn: number | undefined;
    if (chess.isCheckmate()) {
      evalCp = chess.turn() === 'w' ? -MATE_SCORE : MATE_SCORE;
      mateIn = chess.turn() === 'w' ? -1 : 1;
    }
    return { fen, evalCp, mateIn, depth: 0 };
  }

  // Temporarily run Master-grade analysis bounded by timeBudgetMs
  const savedBudget = AI_DIFFICULTIES.master.timeBudgetMs;
  const savedNoise = AI_DIFFICULTIES.master.noiseCp;
  AI_DIFFICULTIES.master.timeBudgetMs = timeBudgetMs;
  AI_DIFFICULTIES.master.noiseCp = 0;

  let res: EngineSearchResult;
  try {
    res = computeBestMove(fen, 'master', sanHistory);
  } finally {
    AI_DIFFICULTIES.master.timeBudgetMs = savedBudget;
    AI_DIFFICULTIES.master.noiseCp = savedNoise;
  }

  const motif = res.move
    ? explainMoveTactics(fen, {
        from: res.move.from,
        to: res.move.to,
        promotion: res.move.promotion,
      })
    : undefined;

  return {
    fen,
    evalCp: res.evalCp,
    mateIn: res.mateIn,
    bestMove: res.move ?? undefined,
    depth: res.depth,
    motif,
  };
}
