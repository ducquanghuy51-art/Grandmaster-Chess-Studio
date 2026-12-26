import type { AIDifficultyId, CoachAnalysis } from '../types/chess';
import {
  analyzePositionForCoach,
  computeBestMove,
  type EngineSearchResult,
} from './chessAI';

export type AIWorkerRequest =
  | {
      id: number;
      type: 'best-move';
      fen: string;
      difficulty: AIDifficultyId;
      sanHistory: string[];
    }
  | {
      id: number;
      type: 'coach-analyze';
      fen: string;
      sanHistory: string[];
      timeBudgetMs?: number;
    };

export type AIWorkerResponse =
  | {
      id: number;
      type: 'best-move-result';
      result: EngineSearchResult;
    }
  | {
      id: number;
      type: 'coach-analyze-result';
      result: CoachAnalysis;
    }
  | {
      id: number;
      type: 'error';
      message: string;
    };

self.onmessage = (event: MessageEvent<AIWorkerRequest>) => {
  const req = event.data;
  try {
    if (req.type === 'best-move') {
      const result = computeBestMove(req.fen, req.difficulty, req.sanHistory);
      const response: AIWorkerResponse = {
        id: req.id,
        type: 'best-move-result',
        result,
      };
      self.postMessage(response);
    } else if (req.type === 'coach-analyze') {
      const result = analyzePositionForCoach(
        req.fen,
        req.sanHistory,
        req.timeBudgetMs ?? 420
      );
      const response: AIWorkerResponse = {
        id: req.id,
        type: 'coach-analyze-result',
        result,
      };
      self.postMessage(response);
    }
  } catch (err) {
    const response: AIWorkerResponse = {
      id: req.id,
      type: 'error',
      message: err instanceof Error ? err.message : 'Unknown worker error',
    };
    self.postMessage(response);
  }
};
