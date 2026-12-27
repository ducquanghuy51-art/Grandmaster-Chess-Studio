import { TIME_CONTROLS, type TimeControlId } from '../types/chess';

export interface ChessClockState {
  whiteMs: number;
  blackMs: number;
}

export const LOW_TIME_THRESHOLD_MS = 20_000;

export function createInitialClockState(timeControl: TimeControlId): ChessClockState {
  const cfg = TIME_CONTROLS[timeControl] ?? TIME_CONTROLS.unlimited;
  return {
    whiteMs: cfg.initialMs,
    blackMs: cfg.initialMs,
  };
}

export function applyFischerIncrement(currentMs: number, incrementMs: number): number {
  if (currentMs <= 0) return 0;
  return currentMs + Math.max(0, incrementMs);
}

export function isLowTime(ms: number): boolean {
  return ms > 0 && ms < LOW_TIME_THRESHOLD_MS;
}

/**
 * Formats remaining clock milliseconds in FIDE / Lichess tournament style:
 * - >= 20s: MM:SS (e.g. "03:00", "14:58")
 * - <  20s: 00:SS.t with tenths of a second (e.g. "00:18.4", "00:00.0")
 */
export function formatClockMs(rawMs: number): string {
  const clamped = Math.max(0, rawMs);
  if (clamped < LOW_TIME_THRESHOLD_MS) {
    const tenthsTotal = Math.floor(clamped / 100);
    const secs = Math.floor(tenthsTotal / 10);
    const tenths = tenthsTotal % 10;
    return `00:${secs.toString().padStart(2, '0')}.${tenths}`;
  }
  const totalSeconds = Math.ceil(clamped / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/** Wall time spent on each side while the game is running in untimed mode. */
export function formatElapsedMs(ms: number): string {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  const mmss = String(minutes).padStart(2, '0') + ':' + String(remainder).padStart(2, '0');
  return hours ? hours + ':' + mmss : mmss;
}
