import { GameController } from './gameController';
import type { Color } from 'chess.js';
import type { ChessClockState } from './clockUtils';
import { AI_DIFFICULTIES, TIME_CONTROLS, type StudioPreferences } from '../types/chess';

export const SESSION_KEY = 'grandmaster_chess_studio_session_v1';

export interface SavedSession {
  version: 1;
  gameId?: string;
  pgn: string;
  ply: number;
  clocks: ChessClockState;
  game: Pick<StudioPreferences, 'gameMode' | 'playerColor' | 'difficulty' | 'timeControl'>;
  flipped: boolean;
  timeoutLoser?: 'w' | 'b';
  elapsedClocks?: ChessClockState;
  manualResult?: { reason: 'resign' | 'draw'; winner: Color | null; ply: number };
}

export function restoreSession(raw: string | null) {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as SavedSession;
    if (saved.version !== 1 || typeof saved.pgn !== 'string' ||
      !Number.isInteger(saved.ply) || saved.ply < 0 ||
      !saved.clocks || !Number.isFinite(saved.clocks.whiteMs) ||
      !Number.isFinite(saved.clocks.blackMs) ||
      saved.clocks.whiteMs < 0 || saved.clocks.blackMs < 0 ||
      !saved.game || !['ai', 'pvp'].includes(saved.game.gameMode) ||
      !['w', 'b'].includes(saved.game.playerColor) ||
      !(saved.game.difficulty in AI_DIFFICULTIES) ||
      !(saved.game.timeControl in TIME_CONTROLS)) return null;
    const controller = new GameController();
    const imported = controller.importPgn(saved.pgn, true);
    if (!imported.ok || saved.ply > imported.snapshot.history.length) return null;
    let snapshot = controller.goToPly(saved.ply);
    if (saved.timeoutLoser === 'w' || saved.timeoutLoser === 'b') {
      snapshot = controller.flagTimeout(saved.timeoutLoser);
    }
    const result = saved.manualResult;
    if (result && Number.isInteger(result.ply) && result.ply >= 0 && result.ply <= imported.snapshot.history.length &&
      (result.reason === 'draw' || (result.reason === 'resign' && (result.winner === 'w' || result.winner === 'b')))) {
      controller.goToPly(result.ply);
      if (result.reason === 'draw') controller.agreeDraw();
      else controller.resign(result.winner === 'w' ? 'b' : 'w');
      snapshot = controller.goToPly(saved.ply);
    }
    return { saved, controller, snapshot };
  } catch {
    return null;
  }
}

export function loadSession() {
  try {
    return restoreSession(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}
