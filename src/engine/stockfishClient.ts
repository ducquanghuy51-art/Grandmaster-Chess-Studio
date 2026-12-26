import { Chess, type PieceSymbol, type Square } from 'chess.js';
import {
  AI_DIFFICULTIES,
  type AIDifficultyId,
  type CoachAnalysis,
  type EngineSource,
} from '../types/chess';
import { getBookMove } from './openings';
import { explainMoveTactics } from './tactics';
import { parseBestMoveLine, parseUciInfoLine, parseUciMove } from './uciParser';
import type { EngineSearchResult } from './chessAI';

const STOCKFISH_WORKER_URL = '/stockfish/stockfish-19-lite-single.js';

interface ActiveSearch {
  turn: 'w' | 'b';
  latestDepth: number;
  latestEvalCp: number;
  latestMateIn?: number;
  latestPvUci?: string;
  resolve: (val: {
    bestMoveUci: string | null;
    depth: number;
    evalCp: number;
    mateIn?: number;
  }) => void;
  timeoutId: number;
}

/**
 * Real Stockfish 19 NNUE WebAssembly UCI Engine Client.
 * Runs completely client-side inside a dedicated Web Worker (zero API cost, >3100 Elo).
 */
export class StockfishWasmClient {
  private worker: Worker | null = null;
  private readyPromise: Promise<boolean> | null = null;
  private isReady = false;
  private failed = false;
  private activeSearch: ActiveSearch | null = null;
  private queue: Promise<void> = Promise.resolve();

  public getStatus(): EngineSource {
    return this.isReady && !this.failed ? 'stockfish-19-wasm' : 'local-ts-fallback';
  }

  public init(): Promise<boolean> {
    if (this.failed) return Promise.resolve(false);
    if (this.isReady && this.worker) return Promise.resolve(true);
    if (this.readyPromise) return this.readyPromise;
    if (typeof window === 'undefined' || typeof Worker === 'undefined') {
      this.failed = true;
      return Promise.resolve(false);
    }

    this.readyPromise = new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        this.isReady = ok;
        if (!ok) this.failed = true;
        resolve(ok);
      };

      const bootTimer = window.setTimeout(() => {
        done(false);
      }, 9000);

      try {
        const worker = new Worker(STOCKFISH_WORKER_URL);
        this.worker = worker;

        worker.onmessage = (event: MessageEvent<unknown>) => {
          const raw = typeof event.data === 'string' ? event.data : String(event.data ?? '');
          const lines = raw.split(/\r?\n/);

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) continue;

            if (!settled) {
              if (line === 'uciok') {
                worker.postMessage('setoption name Hash value 32');
                worker.postMessage('isready');
              } else if (line === 'readyok') {
                window.clearTimeout(bootTimer);
                done(true);
              }
              continue;
            }

            if (this.activeSearch) {
              if (line.startsWith('info ')) {
                const parsed = parseUciInfoLine(line, this.activeSearch.turn);
                if (parsed) {
                  this.activeSearch.latestDepth = parsed.depth;
                  if (parsed.evalCp !== undefined) {
                    this.activeSearch.latestEvalCp = parsed.evalCp;
                  }
                  this.activeSearch.latestMateIn = parsed.mateIn;
                  if (parsed.pvFirstUci) {
                    this.activeSearch.latestPvUci = parsed.pvFirstUci;
                  }
                }
              } else if (line.startsWith('bestmove ')) {
                const search = this.activeSearch;
                this.activeSearch = null;
                window.clearTimeout(search.timeoutId);
                const best = parseBestMoveLine(line);
                search.resolve({
                  bestMoveUci: best
                    ? `${best.from}${best.to}${best.promotion ?? ''}`
                    : search.latestPvUci ?? null,
                  depth: search.latestDepth,
                  evalCp: search.latestEvalCp,
                  mateIn: search.latestMateIn,
                });
              }
            }
          }
        };

        worker.onerror = () => {
          window.clearTimeout(bootTimer);
          this.terminate();
          done(false);
        };

        worker.postMessage('uci');
      } catch {
        window.clearTimeout(bootTimer);
        done(false);
      }
    });

    return this.readyPromise;
  }

  public stopCurrentSearch(): void {
    if (this.worker && this.activeSearch) {
      this.worker.postMessage('stop');
    }
  }

  public terminate(): void {
    if (this.activeSearch) {
      window.clearTimeout(this.activeSearch.timeoutId);
      const s = this.activeSearch;
      this.activeSearch = null;
      s.resolve({ bestMoveUci: null, depth: 0, evalCp: 0 });
    }
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.isReady = false;
    this.readyPromise = null;
  }

  private runUciSearch(params: {
    fen: string;
    turn: 'w' | 'b';
    uciLimitStrength: boolean;
    uciElo: number;
    skillLevel: number;
    depth?: number;
    moveTimeMs: number;
  }): Promise<{
    bestMoveUci: string | null;
    depth: number;
    evalCp: number;
    mateIn?: number;
  }> {
    const task = this.queue.then(async () => {
      const ok = await this.init();
      if (!ok || !this.worker) {
        return { bestMoveUci: null, depth: 0, evalCp: 0 };
      }

      const worker = this.worker;
      // Abort any lingering search first
      if (this.activeSearch) {
        worker.postMessage('stop');
      }

      return new Promise<{
        bestMoveUci: string | null;
        depth: number;
        evalCp: number;
        mateIn?: number;
      }>((resolve) => {
        const timeoutId = window.setTimeout(() => {
          if (this.activeSearch) {
            worker.postMessage('stop');
          }
        }, params.moveTimeMs + 1800);

        this.activeSearch = {
          turn: params.turn,
          latestDepth: 0,
          latestEvalCp: 0,
          resolve,
          timeoutId,
        };

        worker.postMessage(
          `setoption name UCI_LimitStrength value ${params.uciLimitStrength ? 'true' : 'false'}`
        );
        if (params.uciLimitStrength) {
          const clampedElo = Math.max(1320, Math.min(3190, Math.round(params.uciElo)));
          worker.postMessage(`setoption name UCI_Elo value ${clampedElo}`);
        }
        worker.postMessage(
          `setoption name Skill Level value ${Math.max(0, Math.min(20, params.skillLevel))}`
        );
        worker.postMessage(`position fen ${params.fen}`);

        if (params.depth && params.uciLimitStrength) {
          worker.postMessage(`go depth ${params.depth} movetime ${params.moveTimeMs}`);
        } else {
          worker.postMessage(`go movetime ${params.moveTimeMs}`);
        }
      });
    });

    this.queue = task.then(
      () => undefined,
      () => undefined
    );
    return task;
  }

  /**
   * Computes the AI's move using real Stockfish 19 NNUE WASM calibrated to the chosen Elo tier.
   */
  public async computeBestMove(
    fen: string,
    difficultyId: AIDifficultyId,
    sanHistory: string[] = []
  ): Promise<EngineSearchResult & { engineSource: EngineSource }> {
    const cfg = AI_DIFFICULTIES[difficultyId];
    const chess = new Chess(fen);
    const legalMoves = chess.moves({ verbose: true });

    if (legalMoves.length === 0) {
      return {
        move: null,
        evalCp: 0,
        depth: 0,
        nodes: 0,
        fromBook: false,
        engineSource: this.getStatus(),
      };
    }

    // Use opening book only for classic start games early on (for fast GM opening variety)
    if (cfg.useBook && sanHistory.length > 0 && sanHistory.length <= 8) {
      const bookSan = getBookMove(sanHistory);
      if (bookSan) {
        const bookMove = legalMoves.find((m) => m.san === bookSan);
        if (bookMove) {
          return {
            move: {
              from: bookMove.from,
              to: bookMove.to,
              san: bookMove.san,
              promotion: bookMove.promotion,
            },
            evalCp: 0,
            depth: 0,
            nodes: 1,
            fromBook: true,
            engineSource: this.getStatus(),
          };
        }
      }
    }

    const ok = await this.init();
    if (!ok) {
      const { computeBestMove: fallbackMove } = await import('./chessAI');
      return {
        ...fallbackMove(fen, difficultyId, sanHistory),
        engineSource: 'local-ts-fallback',
      };
    }

    // For beginner (800 Elo), add slight human beginner move variance on non-forced positions
    const searchRes = await this.runUciSearch({
      fen,
      turn: chess.turn(),
      uciLimitStrength: cfg.uciLimitStrength,
      uciElo: cfg.uciElo,
      skillLevel: cfg.skillLevel,
      depth: cfg.uciDepth,
      moveTimeMs: cfg.uciMoveTimeMs,
    });

    if (searchRes.bestMoveUci) {
      const parsed = parseUciMove(searchRes.bestMoveUci);
      if (parsed) {
        const matched = legalMoves.find(
          (m) =>
            m.from === parsed.from &&
            m.to === parsed.to &&
            (!parsed.promotion || m.promotion === parsed.promotion)
        );
        if (matched) {
          // For 800 Elo beginner tier only, occasionally pick a softer legal move if not forced mate
          let chosen = matched;
          if (
            difficultyId === 'beginner' &&
            legalMoves.length > 3 &&
            Math.random() < 0.25 &&
            searchRes.mateIn === undefined
          ) {
            const alt = legalMoves[Math.floor(Math.random() * legalMoves.length)];
            if (alt) chosen = alt;
          }

          return {
            move: {
              from: chosen.from,
              to: chosen.to,
              san: chosen.san,
              promotion: chosen.promotion,
            },
            evalCp: searchRes.evalCp,
            mateIn: searchRes.mateIn,
            depth: searchRes.depth,
            nodes: 0,
            fromBook: false,
            engineSource: 'stockfish-19-wasm',
          };
        }
      }
    }

    const { computeBestMove: fallbackMove } = await import('./chessAI');
    return {
      ...fallbackMove(fen, difficultyId, sanHistory),
      engineSource: 'local-ts-fallback',
    };
  }

  /**
   * Full-strength Stockfish 19 NNUE Coach Analysis (3000+ Elo evaluation & best move arrow).
   */
  public async analyzePosition(
    fen: string,
    sanHistory: string[] = [],
    moveTimeMs = 380
  ): Promise<CoachAnalysis> {
    const chess = new Chess(fen);
    if (chess.isGameOver()) {
      let evalCp = 0;
      let mateIn: number | undefined;
      if (chess.isCheckmate()) {
        evalCp = chess.turn() === 'w' ? -30000 : 30000;
        mateIn = chess.turn() === 'w' ? -1 : 1;
      }
      return {
        fen,
        evalCp,
        mateIn,
        depth: 0,
        engineSource: this.getStatus(),
      };
    }

    const ok = await this.init();
    if (!ok) {
      const { analyzePositionForCoach } = await import('./chessAI');
      return {
        ...analyzePositionForCoach(fen, sanHistory, moveTimeMs),
        engineSource: 'local-ts-fallback',
      };
    }

    const res = await this.runUciSearch({
      fen,
      turn: chess.turn(),
      uciLimitStrength: false,
      uciElo: 3190,
      skillLevel: 20,
      moveTimeMs,
    });

    let bestMove:
      | { from: Square; to: Square; san: string; promotion?: PieceSymbol }
      | undefined;

    if (res.bestMoveUci) {
      const parsed = parseUciMove(res.bestMoveUci);
      if (parsed) {
        const legal = chess.moves({ verbose: true });
        const matched = legal.find(
          (m) =>
            m.from === parsed.from &&
            m.to === parsed.to &&
            (!parsed.promotion || m.promotion === parsed.promotion)
        );
        if (matched) {
          bestMove = {
            from: matched.from,
            to: matched.to,
            san: matched.san,
            promotion: matched.promotion,
          };
        }
      }
    }

    const motif = bestMove
      ? explainMoveTactics(fen, {
          from: bestMove.from,
          to: bestMove.to,
          promotion: bestMove.promotion,
        })
      : undefined;

    return {
      fen,
      evalCp: res.evalCp,
      mateIn: res.mateIn,
      bestMove,
      depth: res.depth,
      motif,
      engineSource: 'stockfish-19-wasm',
    };
  }
}
