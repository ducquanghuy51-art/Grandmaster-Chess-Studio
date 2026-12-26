import { useCallback, useEffect, useRef, useState } from 'react';
import type { AIDifficultyId, CoachAnalysis, EngineSource } from '../types/chess';
import type { EngineSearchResult } from '../engine/chessAI';
import { StockfishWasmClient } from '../engine/stockfishClient';

/**
 * Manages the real Stockfish 19 NNUE WebAssembly Web Worker (>3000 Elo).
 * Boots eagerly off the main thread so both AI moves and Coach Mode analysis
 * run at true Grandmaster strength with zero API cost and zero UI lag.
 */
export function useAIWorker() {
  const clientRef = useRef<StockfishWasmClient | null>(null);
  const [engineSource, setEngineSource] = useState<EngineSource>('stockfish-19-wasm');

  useEffect(() => {
    const client = new StockfishWasmClient();
    clientRef.current = client;

    client.init().then((ok) => {
      if (clientRef.current === client) {
        setEngineSource(ok ? 'stockfish-19-wasm' : 'local-ts-fallback');
      }
    });

    return () => {
      client.terminate();
      if (clientRef.current === client) {
        clientRef.current = null;
      }
    };
  }, []);

  const stopSearch = useCallback(() => {
    clientRef.current?.stopCurrentSearch();
  }, []);

  const requestBestMove = useCallback(
    async (
      fen: string,
      difficulty: AIDifficultyId,
      sanHistory: string[]
    ): Promise<EngineSearchResult & { engineSource: EngineSource }> => {
      if (!clientRef.current) {
        clientRef.current = new StockfishWasmClient();
      }
      const res = await clientRef.current.computeBestMove(fen, difficulty, sanHistory);
      setEngineSource(res.engineSource);
      return res;
    },
    []
  );

  const requestCoachAnalysis = useCallback(
    async (
      fen: string,
      sanHistory: string[],
      timeBudgetMs = 380
    ): Promise<CoachAnalysis> => {
      if (!clientRef.current) {
        clientRef.current = new StockfishWasmClient();
      }
      const res = await clientRef.current.analyzePosition(fen, sanHistory, timeBudgetMs);
      if (res.engineSource) {
        setEngineSource(res.engineSource);
      }
      return res;
    },
    []
  );

  return { requestBestMove, requestCoachAnalysis, stopSearch, engineSource };
}
