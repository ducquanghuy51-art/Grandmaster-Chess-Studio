import type { Color, PieceSymbol, Square } from 'chess.js';

export interface ParsedUciInfo {
  depth: number;
  evalCp?: number; // Normalized to White's perspective
  mateIn?: number; // Normalized to White's perspective (+ White mates, - Black mates)
  pvFirstUci?: string;
}

export interface ParsedUciMove {
  from: Square;
  to: Square;
  promotion?: PieceSymbol;
}

/**
 * Parses a Stockfish UCI `info` line (e.g. `info depth 16 seldepth 22 score cp 34 pv e2e4 e7e5`)
 * and normalizes evaluation from side-to-move perspective to White's perspective.
 */
export function parseUciInfoLine(line: string, turn: Color): ParsedUciInfo | null {
  if (!line.startsWith('info ')) return null;
  // Ignore upperbound/lowerbound partial lines if exact score exists, or parse depth + score
  const depthMatch = line.match(/\bdepth\s+(\d+)/);
  if (!depthMatch) return null;

  const depth = parseInt(depthMatch[1], 10);
  const sign = turn === 'w' ? 1 : -1;

  let evalCp: number | undefined;
  let mateIn: number | undefined;

  const mateMatch = line.match(/\bscore\s+mate\s+(-?\d+)/);
  const cpMatch = line.match(/\bscore\s+cp\s+(-?\d+)/);

  if (mateMatch) {
    const rawMate = parseInt(mateMatch[1], 10);
    mateIn = rawMate * sign;
    evalCp = mateIn >= 0 ? 30000 - Math.abs(mateIn) : -30000 + Math.abs(mateIn);
  } else if (cpMatch) {
    evalCp = parseInt(cpMatch[1], 10) * sign;
  } else {
    return null;
  }

  const pvMatch = line.match(/\bpv\s+([a-h][1-8][a-h][1-8][qrbn]?)/);

  return {
    depth,
    evalCp,
    mateIn,
    pvFirstUci: pvMatch?.[1],
  };
}

/**
 * Parses `bestmove e2e4 ponder e7e5` into `{ from, to, promotion }`.
 */
export function parseBestMoveLine(line: string): ParsedUciMove | null {
  const match = line.match(/^bestmove\s+([a-h][1-8])([a-h][1-8])([qrbn])?/);
  if (!match) return null;
  return {
    from: match[1] as Square,
    to: match[2] as Square,
    promotion: match[3] as PieceSymbol | undefined,
  };
}

export function parseUciMove(uci: string): ParsedUciMove | null {
  const match = uci.match(/^([a-h][1-8])([a-h][1-8])([qrbn])?$/);
  if (!match) return null;
  return {
    from: match[1] as Square,
    to: match[2] as Square,
    promotion: match[3] as PieceSymbol | undefined,
  };
}
