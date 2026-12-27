import type { Color } from 'chess.js';
import type { GameMode, AIDifficultyId } from '../types/chess';

export const RECORDS_KEY = 'grandmaster_chess_studio_records_v1';
export interface MatchRecord {
  id: string;
  completedAt: number;
  mode: GameMode;
  difficulty: AIDifficultyId;
  result: 'win' | 'draw' | 'loss' | 'white' | 'black';
  winner: Color | null;
  plies: number;
}

export function loadRecords(): MatchRecord[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(RECORDS_KEY) ?? '[]');
    return Array.isArray(data) ? data.filter((r): r is MatchRecord =>
      r && typeof r.id === 'string' && Number.isFinite(r.completedAt) &&
      ['win', 'draw', 'loss', 'white', 'black'].includes(r.result)) : [];
  } catch { return []; }
}

export function addRecord(records: MatchRecord[], record: MatchRecord): MatchRecord[] {
  if (records.some((r) => r.id === record.id)) return records;
  return [record, ...records].slice(0, 1000);
}

export function resultForMatch(mode: GameMode, player: Color, winner: Color | null): MatchRecord['result'] {
  if (!winner) return 'draw';
  if (mode === 'pvp') return winner === 'w' ? 'white' : 'black';
  return winner === player ? 'win' : 'loss';
}

export function newGameId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}
