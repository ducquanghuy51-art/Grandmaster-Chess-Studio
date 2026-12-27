import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Color, Move, PieceSymbol, Square } from 'chess.js';
import { Pause, Volume2, VolumeX, RotateCw, SlidersHorizontal, Sparkles, History } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { loadSession, SESSION_KEY, type SavedSession } from './engine/gameSession';
import { addRecord, loadRecords, newGameId, RECORDS_KEY, resultForMatch } from './engine/matchRecords';
import {
  AI_DIFFICULTIES,
  TIME_CONTROLS,
  type AIDifficultyId,
  type CoachAnalysis,
  type EndgamePreset,
  type GameMode,
  type GameScreenState,
  type MoveRecord,
  type StudioPreferences,
  type TimeControlId,
} from './types/chess';
import { BOARD_THEMES } from './themes/boardThemes';
import { GameController, type GameSnapshot } from './engine/gameController';
import {
  applyFischerIncrement,
  createInitialClockState,
  type ChessClockState,
} from './engine/clockUtils';
import type { OpeningCatalogEntry } from './engine/openings';
import { soundEngine } from './audio/soundEngine';
import { useAIWorker } from './hooks/useAIWorker';
import { ChessBoard } from './components/ChessBoard';
import { EvaluationBar } from './components/EvaluationBar';
import { MoveHistoryPanel } from './components/MoveHistoryPanel';
import { StudioSidebar } from './components/StudioSidebar';
import { CoachPanel } from './components/CoachPanel';
import { PlayerStrip } from './components/PlayerStrip';
import { TitleScreen } from './components/TitleScreen';
import { GameOverModal, PauseModal } from './components/GameModals';
import { FenPgnModal } from './components/FenPgnModal';

const PREFS_STORAGE_KEY = 'grandmaster_chess_studio_prefs_v1';

const DEFAULT_PREFS: StudioPreferences = {
  theme: 'royal-marble',
  pieceStyle: 'staunton',
  pieceColors: {
    white: '#F5EFE2',
    black: '#1C1E24',
  },
  soundEnabled: true,
  soundVolume: 0.72,
  coachMode: true,
  showCheckRay: true,
  showCoordinates: true,
  difficulty: 'club',
  gameMode: 'ai',
  playerColor: 'w',
  timeControl: 'unlimited',
};

function loadInitialPrefs(): StudioPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<StudioPreferences>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      pieceColors: {
        ...DEFAULT_PREFS.pieceColors,
        ...(parsed.pieceColors ?? {}),
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [boot] = useState(loadSession);
  const [prefs, setPrefs] = useState<StudioPreferences>(() => ({
    ...loadInitialPrefs(), ...(boot?.saved.game ?? {}),
  }));
  const [screen, setScreen] = useState<GameScreenState>(() =>
    boot ? (boot.snapshot.gameEnd ? 'gameover' : 'paused') : shouldAutostart() ? 'playing' : 'title'
  );
  const controllerRef = useRef<GameController>(boot?.controller ?? new GameController());
  const [hasSession, setHasSession] = useState(Boolean(boot));
  const [records, setRecords] = useState(loadRecords);
  const gameIdRef = useRef(boot?.saved.gameId ?? newGameId());
  const [mobilePanel, setMobilePanel] = useState<'settings' | 'coach' | 'history' | null>(() =>
    window.matchMedia('(pointer: coarse) and (orientation: landscape) and (min-width: 700px)').matches
      ? 'coach' : null
  );
  useEffect(() => {
    const compact = window.matchMedia('(orientation: portrait), (max-width: 599px)');
    const onResize = () => setMobilePanel(compact.matches ? null : 'coach');
    compact.addEventListener('change', onResize);
    return () => compact.removeEventListener('change', onResize);
  }, []);

  const [snapshot, setSnapshot] = useState<GameSnapshot>(() =>
    boot?.snapshot ?? controllerRef.current.getSnapshot()
  );

  const [flipped, setFlipped] = useState<boolean>(
    () => boot?.saved.flipped ?? (prefs.gameMode === 'ai' && prefs.playerColor === 'b')
  );
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Move[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
    color: Color;
  } | null>(null);

  const [aiThinking, setAiThinking] = useState(false);
  const [coachAnalysis, setCoachAnalysis] = useState<CoachAnalysis | null>(null);
  const [analyzingCoach, setAnalyzingCoach] = useState(false);
  const [dismissedGameOver, setDismissedGameOver] = useState(false);
  const [activeEndgamePreset, setActiveEndgamePreset] = useState<EndgamePreset | null>(null);
  const [showFenPgnModal, setShowFenPgnModal] = useState(false);
  const [clocks, setClocks] = useState<ChessClockState>(() =>
    boot?.saved.clocks ?? createInitialClockState(prefs.timeControl)
  );
  const lastLowTimeBeepSecRef = useRef<{ w: number; b: number }>({ w: 99, b: 99 });

  // Version tokens to cancel stale async worker responses after undo/reset
  const aiRequestTokenRef = useRef(0);
  const coachRequestTokenRef = useRef(0);

  const { requestBestMove, requestCoachAnalysis, stopSearch, engineSource } = useAIWorker();
  const theme = BOARD_THEMES[prefs.theme];
  const fullPgn = useMemo(() => controllerRef.current.exportFullPgn(), [snapshot]);
  const latestSession = useRef<SavedSession | null>(null);
  if (screen !== 'title') {
    latestSession.current = {
      version: 1, gameId: gameIdRef.current, pgn: fullPgn, ply: snapshot.currentPly, clocks, flipped,
      game: { gameMode: prefs.gameMode, playerColor: prefs.playerColor,
        difficulty: prefs.difficulty, timeControl: prefs.timeControl },
      ...(snapshot.gameEnd?.reason === 'timeout'
        ? { timeoutLoser: clocks.whiteMs <= 0 ? 'w' as const : 'b' as const } : {}),
    };
  }

  const saveSession = useCallback(() => {
    try {
      if (latestSession.current) localStorage.setItem(SESSION_KEY, JSON.stringify(latestSession.current));
    } catch {
      // Storage may be unavailable in private browser sessions.
    }
  }, []);

  useEffect(() => {
    if (screen !== 'title') {
      setHasSession(true);
      saveSession();
    }
  }, [snapshot, prefs, flipped, screen, saveSession]);

  useEffect(() => {
    if (screen === 'title') return;
    const timer = window.setInterval(saveSession, 1000);
    return () => window.clearInterval(timer);
  }, [screen, saveSession]);

  const pauseForBackground = useCallback(() => {
    saveSession();
    if (screen !== 'playing') return;
    aiRequestTokenRef.current++;
    coachRequestTokenRef.current++;
    stopSearch();
    setAiThinking(false);
    setAnalyzingCoach(false);
    setScreen('paused');
  }, [screen, saveSession, stopSearch]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') pauseForBackground();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', saveSession);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', saveSession);
    };
  }, [pauseForBackground, saveSession]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let disposed = false;
    const listeners: Array<{ remove: () => Promise<void> }> = [];
    const register = async () => {
      const state = await NativeApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) pauseForBackground();
      });
      const back = await NativeApp.addListener('backButton', () => {
        if (showFenPgnModal) setShowFenPgnModal(false);
        else if (pendingPromotion) setPendingPromotion(null);
        else if (screen === 'playing' && mobilePanel && window.matchMedia('(orientation: portrait), (max-width: 599px)').matches) setMobilePanel(null);
        else if (screen === 'playing') setScreen('paused');
        else if (screen === 'paused' || screen === 'gameover') setScreen('title');
        else void NativeApp.minimizeApp();
      });
      if (disposed) { await state.remove(); await back.remove(); }
      else listeners.push(state, back);
    };
    void register();
    return () => { disposed = true; listeners.forEach((listener) => void listener.remove()); };
  }, [screen, mobilePanel, pendingPromotion, showFenPgnModal, pauseForBackground]);

  useEffect(() => {
    if (screen === 'playing') return;
    aiRequestTokenRef.current++;
    coachRequestTokenRef.current++;
    stopSearch();
    setAiThinking(false);
    setAnalyzingCoach(false);
  }, [screen, stopSearch]);

  useEffect(() => {
    if (screen !== 'gameover' || !snapshot.gameEnd) return;
    const winner = snapshot.gameEnd.winner;
    setRecords((previous) => {
      const next = addRecord(previous, {
        id: gameIdRef.current, completedAt: Date.now(), mode: prefs.gameMode,
        difficulty: prefs.difficulty, winner, plies: snapshot.currentPly,
        result: resultForMatch(prefs.gameMode, prefs.playerColor, winner),
      });
      if (next !== previous) {
        try { localStorage.setItem(RECORDS_KEY, JSON.stringify(next)); } catch { /* Storage unavailable */ }
      }
      return next;
    });
  }, [screen, snapshot.gameEnd, snapshot.currentPly, prefs.gameMode, prefs.playerColor, prefs.difficulty]);

  const giveHaptic = useCallback((ended: boolean, won: boolean) => {
    if (!Capacitor.isNativePlatform()) return;
    const feedback = ended
      ? Haptics.notification({ type: won ? NotificationType.Success : NotificationType.Warning })
      : Haptics.impact({ style: ImpactStyle.Light });
    void feedback.catch(() => {});
  }, []);

  // Mirror screen state onto document.body.dataset.state for Game Shell compliance
  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Persist user studio preferences
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  // Keep Web Audio engine synchronized with preferences
  useEffect(() => {
    soundEngine.setEnabled(prefs.soundEnabled);
    soundEngine.setVolume(prefs.soundVolume);
  }, [prefs.soundEnabled, prefs.soundVolume]);

  const updatePrefs = useCallback((patch: Partial<StudioPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const setPieceColor = useCallback((side: 'white' | 'black', hex: string) => {
    setPrefs((prev) => ({
      ...prev,
      pieceColors: {
        ...prev.pieceColors,
        [side]: hex,
      },
    }));
  }, []);

  const resetPieceColors = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      pieceColors: { ...DEFAULT_PREFS.pieceColors },
    }));
  }, []);

  const playMoveAudio = useCallback(
    (move: MoveRecord, nextSnap: GameSnapshot, mode: GameMode, humanColor: Color) => {
      if (nextSnap.gameEnd) {
        if (nextSnap.gameEnd.winner === null) {
          soundEngine.playGameOver('draw');
        } else if (mode === 'ai') {
          soundEngine.playGameOver(nextSnap.gameEnd.winner === humanColor ? 'win' : 'loss');
        } else {
          soundEngine.playGameOver('win');
        }
        return;
      }

      if (move.isCheck) {
        soundEngine.playCheck();
      } else if (move.promotion) {
        soundEngine.playPromote();
      } else if (move.isCastle) {
        soundEngine.playCastle();
      } else if (move.captured) {
        soundEngine.playCapture();
      } else {
        soundEngine.playMove(0, 0.96 + Math.random() * 0.08);
      }
    },
    []
  );

  const clearSelection = useCallback(() => {
    setSelectedSquare(null);
    setLegalMoves([]);
    setPendingPromotion(null);
  }, []);

  const resetClocksForControl = useCallback((tc: TimeControlId) => {
    setClocks(createInitialClockState(tc));
    lastLowTimeBeepSecRef.current = { w: 99, b: 99 };
  }, []);

  const startNewGame = useCallback(
    (opts?: {
      mode?: GameMode;
      difficulty?: AIDifficultyId;
      playerColor?: Color;
      timeControl?: TimeControlId;
    }) => {
      aiRequestTokenRef.current++;
      coachRequestTokenRef.current++;
      stopSearch();
      setAiThinking(false);
      setCoachAnalysis(null);
      setDismissedGameOver(false);
      setActiveEndgamePreset(null);
      clearSelection();

      const nextMode = opts?.mode ?? prefs.gameMode;
      const nextDiff = opts?.difficulty ?? prefs.difficulty;
      const nextColor = opts?.playerColor ?? prefs.playerColor;
      const nextTimeControl = opts?.timeControl ?? prefs.timeControl;

      if (opts) {
        setPrefs((prev) => ({
          ...prev,
          gameMode: nextMode,
          difficulty: nextDiff,
          playerColor: nextColor,
          timeControl: nextTimeControl,
        }));
      }

      resetClocksForControl(nextTimeControl);
      if (window.matchMedia('(orientation: portrait), (max-width: 599px)').matches) setMobilePanel(null);
      gameIdRef.current = newGameId();
      const fresh = controllerRef.current.reset();
      setSnapshot(fresh);
      setFlipped(nextMode === 'ai' && nextColor === 'b');
      setScreen('playing');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [
      clearSelection,
      prefs.difficulty,
      prefs.gameMode,
      prefs.playerColor,
      prefs.timeControl,
      resetClocksForControl,
      stopSearch,
    ]
  );

  const startEndgamePreset = useCallback(
    (preset: EndgamePreset) => {
      aiRequestTokenRef.current++;
      coachRequestTokenRef.current++;
      stopSearch();
      setAiThinking(false);
      setCoachAnalysis(null);
      setDismissedGameOver(false);
      setActiveEndgamePreset(preset);
      clearSelection();

      const nextColor = preset.recommendedSide;
      setPrefs((prev) => ({
        ...prev,
        playerColor: nextColor,
      }));

      resetClocksForControl(prefs.timeControl);
      if (window.matchMedia('(orientation: portrait), (max-width: 599px)').matches) setMobilePanel(null);
      gameIdRef.current = newGameId();
      const fresh = controllerRef.current.reset(preset.fen);
      setSnapshot(fresh);
      setFlipped(nextColor === 'b');
      setScreen('playing');
    },
    [clearSelection, prefs.timeControl, resetClocksForControl, stopSearch]
  );

  const handleLoadOpening = useCallback(
    (entry: OpeningCatalogEntry) => {
      aiRequestTokenRef.current++;
      coachRequestTokenRef.current++;
      stopSearch();
      setAiThinking(false);
      setCoachAnalysis(null);
      setDismissedGameOver(false);
      setActiveEndgamePreset(null);
      clearSelection();

      resetClocksForControl(prefs.timeControl);
      if (window.matchMedia('(orientation: portrait), (max-width: 599px)').matches) setMobilePanel(null);
      gameIdRef.current = newGameId();
      const fresh = controllerRef.current.loadOpeningLine(entry.moves);
      setSnapshot(fresh);
      setFlipped(prefs.gameMode === 'ai' && prefs.playerColor === 'b');
      setScreen('playing');
    },
    [clearSelection, prefs.gameMode, prefs.playerColor, prefs.timeControl, resetClocksForControl, stopSearch]
  );

  const handleImportFen = useCallback(
    (rawFen: string): { ok: boolean; error?: string } => {
      const res = controllerRef.current.importFen(rawFen);
      if (!res.ok) return { ok: false, error: res.error };

      aiRequestTokenRef.current++;
      coachRequestTokenRef.current++;
      stopSearch();
      setAiThinking(false);
      setCoachAnalysis(null);
      setDismissedGameOver(false);
      setActiveEndgamePreset(null);
      clearSelection();
      resetClocksForControl(prefs.timeControl);
      if (window.matchMedia('(orientation: portrait), (max-width: 599px)').matches) setMobilePanel(null);
      gameIdRef.current = newGameId();
      setSnapshot(res.snapshot);
      setScreen(res.snapshot.gameEnd ? 'gameover' : 'playing');
      return { ok: true };
    },
    [clearSelection, prefs.timeControl, resetClocksForControl, stopSearch]
  );

  const handleImportPgn = useCallback(
    (rawPgn: string): { ok: boolean; error?: string } => {
      const res = controllerRef.current.importPgn(rawPgn);
      if (!res.ok) return { ok: false, error: res.error };

      aiRequestTokenRef.current++;
      coachRequestTokenRef.current++;
      stopSearch();
      setAiThinking(false);
      setCoachAnalysis(null);
      setDismissedGameOver(false);
      setActiveEndgamePreset(null);
      clearSelection();
      resetClocksForControl(prefs.timeControl);
      if (window.matchMedia('(orientation: portrait), (max-width: 599px)').matches) setMobilePanel(null);
      gameIdRef.current = newGameId();
      setSnapshot(res.snapshot);
      setScreen(res.snapshot.gameEnd ? 'gameover' : 'playing');
      return { ok: true };
    },
    [clearSelection, prefs.timeControl, resetClocksForControl, stopSearch]
  );

  const handleStartFromTitle = useCallback(() => {
    startNewGame();
  }, [startNewGame]);

  // Execute a validated move on the controller (+ apply Fischer clock increment)
  const commitMove = useCallback(
    (from: Square, to: Square, promotion?: PieceSymbol) => {
      const result = controllerRef.current.makeMove(from, to, promotion);
      if (!result) return false;

      const tcCfg = TIME_CONTROLS[prefs.timeControl];
      if (tcCfg && tcCfg.initialMs > 0 && tcCfg.incrementMs > 0) {
        const moverColor = result.move.color;
        setClocks((prev) => ({
          ...prev,
          [moverColor === 'w' ? 'whiteMs' : 'blackMs']: applyFischerIncrement(
            moverColor === 'w' ? prev.whiteMs : prev.blackMs,
            tcCfg.incrementMs
          ),
        }));
      }

      clearSelection();
      setDismissedGameOver(false);
      setSnapshot(result.snapshot);
      playMoveAudio(result.move, result.snapshot, prefs.gameMode, prefs.playerColor);
      giveHaptic(Boolean(result.snapshot.gameEnd),
        result.snapshot.gameEnd?.winner === prefs.playerColor);

      if (result.snapshot.gameEnd) {
        setScreen('gameover');
      }
      return true;
    },
    [clearSelection, giveHaptic, playMoveAudio, prefs.gameMode, prefs.playerColor, prefs.timeControl]
  );

  // High-precision FIDE Tournament Clock ticker (pauses cleanly when paused, inspecting history, or modal open)
  useEffect(() => {
    const tcCfg = TIME_CONTROLS[prefs.timeControl];
    if (!tcCfg || tcCfg.initialMs <= 0) return;
    if (screen !== 'playing') return;
    if (snapshot.gameEnd || snapshot.isViewingHistory || showFenPgnModal) return;

    const activeSide = snapshot.turn;
    let lastTick = performance.now();

    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = Math.max(0, now - lastTick);
      lastTick = now;

      setClocks((prev) => {
        const key = activeSide === 'w' ? 'whiteMs' : 'blackMs';
        const remaining = Math.max(0, prev[key] - delta);

        // Subtle horological low-time audio ticks at 10s, 5s, 3s, 2s, 1s
        const secCeil = Math.ceil(remaining / 1000);
        if (
          remaining > 0 &&
          (secCeil === 10 || secCeil === 5 || secCeil <= 3) &&
          secCeil < lastLowTimeBeepSecRef.current[activeSide]
        ) {
          lastLowTimeBeepSecRef.current[activeSide] = secCeil;
          soundEngine.playLowTimeTick();
        }

        return { ...prev, [key]: remaining };
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [
    prefs.timeControl,
    screen,
    showFenPgnModal,
    snapshot.gameEnd,
    snapshot.isViewingHistory,
    snapshot.turn,
  ]);

  // Trigger FIDE Flag Fall (Timeout) when an active timed player hits 0ms
  useEffect(() => {
    const tcCfg = TIME_CONTROLS[prefs.timeControl];
    if (!tcCfg || tcCfg.initialMs <= 0) return;
    if (screen !== 'playing' || snapshot.gameEnd) return;

    const loser: Color | null =
      clocks.whiteMs <= 0 ? 'w' : clocks.blackMs <= 0 ? 'b' : null;
    if (!loser) return;

    aiRequestTokenRef.current++;
    stopSearch();
    setAiThinking(false);
    const flaggedSnap = controllerRef.current.flagTimeout(loser);
    giveHaptic(true, flaggedSnap.gameEnd?.winner === prefs.playerColor);
    setSnapshot(flaggedSnap);
    setScreen('gameover');

    if (flaggedSnap.gameEnd?.winner === null) {
      soundEngine.playGameOver('draw');
    } else if (prefs.gameMode === 'ai') {
      soundEngine.playGameOver(
        flaggedSnap.gameEnd?.winner === prefs.playerColor ? 'win' : 'loss'
      );
    } else {
      soundEngine.playGameOver('win');
    }
  }, [
    clocks.blackMs,
    clocks.whiteMs,
    giveHaptic,
    prefs.gameMode,
    prefs.playerColor,
    prefs.timeControl,
    screen,
    snapshot.gameEnd,
    stopSearch,
  ]);

  const isHumanTurn = useMemo(() => {
    if (snapshot.gameEnd) return false;
    if (prefs.gameMode === 'pvp') return true;
    return snapshot.turn === prefs.playerColor;
  }, [prefs.gameMode, prefs.playerColor, snapshot.gameEnd, snapshot.turn]);

  // Handle clicking a square on the 8x8 board
  const handleSquareClick = useCallback(
    (square: Square) => {
      if (screen !== 'playing' || aiThinking || snapshot.gameEnd) return;
      if (prefs.gameMode === 'ai' && snapshot.turn !== prefs.playerColor && !snapshot.isViewingHistory) {
        return;
      }

      // If a square is already selected and user clicked a legal destination -> move!
      if (selectedSquare && legalMoves.some((m) => m.to === square)) {
        if (controllerRef.current.needsPromotion(selectedSquare, square)) {
          setPendingPromotion({
            from: selectedSquare,
            to: square,
            color: snapshot.turn,
          });
          return;
        }
        commitMove(selectedSquare, square);
        return;
      }

      // Clicking the same square toggles off selection
      if (selectedSquare === square) {
        clearSelection();
        return;
      }

      // Otherwise check if square has a piece belonging to the side to move
      const clickedPiece = snapshot.pieces.find((p) => p.square === square);
      if (clickedPiece && clickedPiece.color === snapshot.turn) {
        const moves = controllerRef.current.getLegalMovesFrom(square);
        setSelectedSquare(square);
        setLegalMoves(moves);
      } else {
        clearSelection();
      }
    },
    [
      aiThinking,
      clearSelection,
      commitMove,
      legalMoves,
      prefs.gameMode,
      prefs.playerColor,
      screen,
      selectedSquare,
      snapshot.gameEnd,
      snapshot.isViewingHistory,
      snapshot.pieces,
      snapshot.turn,
    ]
  );

  // Handle drag-and-drop piece move
  const handlePieceDrop = useCallback(
    (from: Square, to: Square) => {
      if (screen !== 'playing' || aiThinking || snapshot.gameEnd) return;
      if (prefs.gameMode === 'ai' && snapshot.turn !== prefs.playerColor && !snapshot.isViewingHistory) {
        return;
      }
      const moves = controllerRef.current.getLegalMovesFrom(from);
      if (!moves.some((m) => m.to === to)) {
        clearSelection();
        return;
      }
      if (controllerRef.current.needsPromotion(from, to)) {
        setPendingPromotion({ from, to, color: snapshot.turn });
        return;
      }
      commitMove(from, to);
    },
    [
      aiThinking,
      clearSelection,
      commitMove,
      prefs.gameMode,
      prefs.playerColor,
      screen,
      snapshot.gameEnd,
      snapshot.isViewingHistory,
      snapshot.turn,
    ]
  );

  // Time-travel navigation handlers
  const handleGoToPly = useCallback(
    (ply: number) => {
      aiRequestTokenRef.current++;
      stopSearch();
      setAiThinking(false);
      clearSelection();
      const next = controllerRef.current.goToPly(ply);
      setSnapshot(next);
      if (!next.gameEnd && screen === 'gameover') {
        setScreen('playing');
      }
    },
    [clearSelection, screen, stopSearch]
  );

  const handleUndoOne = useCallback(() => {
    handleGoToPly(snapshot.currentPly - 1);
  }, [handleGoToPly, snapshot.currentPly]);

  const handleRedoOne = useCallback(() => {
    handleGoToPly(snapshot.currentPly + 1);
  }, [handleGoToPly, snapshot.currentPly]);

  // Smart Undo in AI mode: steps back to player's turn (typically 2 plies)
  const handleSmartUndo = useCallback(() => {
    if (prefs.gameMode !== 'ai') {
      handleUndoOne();
      return;
    }
    const steps = snapshot.turn === prefs.playerColor && snapshot.currentPly >= 2 ? 2 : 1;
    handleGoToPly(snapshot.currentPly - steps);
  }, [handleGoToPly, handleUndoOne, prefs.gameMode, prefs.playerColor, snapshot.currentPly, snapshot.turn]);

  // Orchestrate AI Move when it is AI's turn on the latest ply
  useEffect(() => {
    if (screen !== 'playing') return;
    if (prefs.gameMode !== 'ai') return;
    if (snapshot.gameEnd) return;
    if (snapshot.isViewingHistory) return;
    if (snapshot.turn === prefs.playerColor) return;

    const token = ++aiRequestTokenRef.current;
    setAiThinking(true);
    const sanHistory = controllerRef.current.getSanHistoryAtCurrentPly();
    const startMs = performance.now();

    const timer = window.setTimeout(() => {
      requestBestMove(snapshot.fen, prefs.difficulty, sanHistory)
        .then((res) => {
          if (token !== aiRequestTokenRef.current) return;
          const elapsed = performance.now() - startMs;
          const minDelay = 280;
          const finish = () => {
            if (token !== aiRequestTokenRef.current) return;
            setAiThinking(false);
            if (res.move) {
              commitMove(res.move.from, res.move.to, res.move.promotion);
            }
          };
          if (elapsed < minDelay) {
            window.setTimeout(finish, minDelay - elapsed);
          } else {
            finish();
          }
        })
        .catch(() => {
          if (token === aiRequestTokenRef.current) {
            setAiThinking(false);
          }
        });
    }, 120);

    return () => {
      window.clearTimeout(timer);
      aiRequestTokenRef.current++;
    };
  }, [
    commitMove,
    prefs.difficulty,
    prefs.gameMode,
    prefs.playerColor,
    requestBestMove,
    screen,
    snapshot.fen,
    snapshot.gameEnd,
    snapshot.isViewingHistory,
    snapshot.turn,
  ]);

  // Orchestrate live Coach Mode analysis whenever position changes
  const runCoachAnalysis = useCallback(
    (forceBudgetMs = 380) => {
      const token = ++coachRequestTokenRef.current;
      setAnalyzingCoach(true);
      const sanHistory = controllerRef.current.getSanHistoryAtCurrentPly();

      requestCoachAnalysis(snapshot.fen, sanHistory, forceBudgetMs)
        .then((analysis) => {
          if (token !== coachRequestTokenRef.current) return;
          setCoachAnalysis(analysis);
          setAnalyzingCoach(false);
        })
        .catch(() => {
          if (token === coachRequestTokenRef.current) {
            setAnalyzingCoach(false);
          }
        });
    },
    [requestCoachAnalysis, snapshot.fen]
  );

  useEffect(() => {
    if (screen !== 'playing' && screen !== 'gameover') return;
    if (!prefs.coachMode) {
      setCoachAnalysis(null);
      return;
    }
    const timer = window.setTimeout(() => {
      runCoachAnalysis(360);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [prefs.coachMode, runCoachAnalysis, screen, snapshot.fen]);

  const handleRequestHint = useCallback(() => {
    if (!prefs.coachMode) {
      updatePrefs({ coachMode: true });
    } else {
      runCoachAnalysis(520);
    }
  }, [prefs.coachMode, runCoachAnalysis, updatePrefs]);

  // Global Keyboard Shortcuts (Title Start, Pause, Time-Travel, Flip, Mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartFromTitle();
        }
        return;
      }

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        if (showFenPgnModal) {
          if (e.key === 'Escape') setShowFenPgnModal(false);
        } else if (pendingPromotion) {
          setPendingPromotion(null);
        } else if (screen === 'playing') {
          setScreen('paused');
        } else if (screen === 'paused') {
          setScreen('playing');
        }
        return;
      }

      if (screen !== 'playing' || showFenPgnModal) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleUndoOne();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleRedoOne();
      } else if (e.key === 'Home') {
        e.preventDefault();
        handleGoToPly(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        handleGoToPly(snapshot.history.length);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        updatePrefs({ soundEnabled: !prefs.soundEnabled });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleGoToPly,
    handleRedoOne,
    handleStartFromTitle,
    handleUndoOne,
    pendingPromotion,
    prefs.soundEnabled,
    screen,
    showFenPgnModal,
    snapshot.history.length,
    updatePrefs,
  ]);

  // Render Title Screen when in 'title' state
  if (screen === 'title') {
    return (
      <TitleScreen
        prefs={prefs}
        theme={theme}
        onUpdatePrefs={updatePrefs}
        onStartGame={handleStartFromTitle}
        records={records}
        onResumeGame={hasSession ? () => {
          const saved = latestSession.current;
          if (saved) setPrefs((prev) => ({ ...prev, ...saved.game }));
          setScreen(snapshot.gameEnd ? 'gameover' : 'paused');
        } : undefined}
      />
    );
  }

  // Determine top & bottom player identity based on board orientation (`flipped`)
  const topColor: Color = flipped ? 'w' : 'b';
  const bottomColor: Color = flipped ? 'b' : 'w';

  const getPlayerInfo = (side: Color) => {
    const isAi = prefs.gameMode === 'ai' && side !== prefs.playerColor;
    const diffCfg = AI_DIFFICULTIES[prefs.difficulty];
    return {
      name: isAi
        ? `Stockfish 19 (${diffCfg.label})`
        : prefs.gameMode === 'ai'
          ? 'Bạn'
          : side === 'w'
            ? 'Người chơi 1'
            : 'Người chơi 2',
      subtitle: isAi ? diffCfg.eloLabel : side === 'w' ? 'Quân Trắng' : 'Quân Đen',
      pieceColor: side === 'w' ? prefs.pieceColors.white : prefs.pieceColors.black,
      capturedColor: side === 'w' ? prefs.pieceColors.black : prefs.pieceColors.white,
      capturedPieces: side === 'w' ? snapshot.captured.byWhite : snapshot.captured.byBlack,
      materialAdvantage:
        side === 'w'
          ? Math.max(0, snapshot.captured.materialDiff)
          : Math.max(0, -snapshot.captured.materialDiff),
      isActiveTurn: !snapshot.gameEnd && snapshot.turn === side,
      isThinking: isAi && aiThinking,
    };
  };

  const topPlayer = getPlayerInfo(topColor);
  const bottomPlayer = getPlayerInfo(bottomColor);

  return (
    <div
      className="game-shell w-full flex flex-col transition-colors duration-300"
      style={{
        backgroundColor: theme.pageBg,
        backgroundImage: theme.pageGradient,
        color: theme.textPrimary,
      }}
    >
      {/* Compact Game Shell Utility Strip (Zero marketing chrome) */}
      <div
        className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="font-display text-xs sm:text-base font-bold tracking-wider whitespace-nowrap"
            style={{ color: theme.textPrimary }}
          >
            <span className="sm:hidden">GRANDMASTER</span>
            <span className="hidden sm:inline">GRANDMASTER CHESS STUDIO</span>
          </span>
          <span className="hidden md:inline text-xs whitespace-nowrap" style={{ color: theme.textMuted }}>
            · {theme.name}
          </span>
        </div>

        {/* Clear Labeled Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFlipped((v) => !v)}
            aria-label="Xoay bàn cờ"
            title="Xoay góc nhìn bàn cờ (Phím F)"
            className="flex items-center gap-1.5 px-2 sm:px-3 h-8 sm:h-9 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            style={{
              backgroundColor: theme.surfaceBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.borderSubtle}`,
            }}
          >
            <RotateCw className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Xoay</span>
            <span className="hidden sm:inline">Xoay bàn</span>
          </button>

          <button
            type="button"
            onClick={() => updatePrefs({ soundEnabled: !prefs.soundEnabled })}
            aria-label={prefs.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            aria-pressed={prefs.soundEnabled}
            title="Bật hoặc tắt âm thanh (Phím M)"
            className="flex items-center gap-1.5 px-2 sm:px-3 h-8 sm:h-9 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            style={{
              backgroundColor: prefs.soundEnabled ? theme.surfaceBg : theme.surfaceElevated,
              color: prefs.soundEnabled ? theme.textPrimary : theme.textMuted,
              border: `1px solid ${theme.borderSubtle}`,
            }}
          >
            {prefs.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="sm:hidden">{prefs.soundEnabled ? 'Loa' : 'Tắt'}</span>
            <span className="hidden sm:inline">
              {prefs.soundEnabled ? 'Âm thanh' : 'Tắt tiếng'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('paused')}
            aria-label="Tạm dừng ván đấu"
            title="Tạm dừng ván đấu (Esc / P)"
            className="flex items-center gap-1.5 px-2 sm:px-3 h-8 sm:h-9 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            style={{
              backgroundColor: theme.surfaceBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.borderSubtle}`,
            }}
          >
            <Pause className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Dừng</span>
            <span className="hidden sm:inline">Tạm dừng</span>
          </button>
        </div>
      </div>

      {/* Main Responsive 3-Zone Chess Arena */}
      <main style={{ '--dock-bg': theme.pageBg } as React.CSSProperties} data-panel={mobilePanel ?? "none"} className="studio-arena flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 pb-6 pt-1 grid grid-cols-1 gap-4 items-start">
        {/* Left Dock: Match Controls & Full-Spectrum Color Studio */}
        <div className={`studio-settings-dock ${mobilePanel === 'settings' ? 'panel-active' : ''}`}>
          <StudioSidebar
            prefs={prefs}
            theme={theme}
            onUpdatePrefs={updatePrefs}
            onSetPieceColor={setPieceColor}
            onResetColors={resetPieceColors}
            onNewGame={startNewGame}
            onFlipBoard={() => setFlipped((v) => !v)}
          />
        </div>

        {/* Center Focal Anchor: Player Bars + Eval Bar + 8x8 Chessboard */}
        <div className="studio-board-column flex flex-col items-center w-full">
          <div className="w-full max-w-[650px] space-y-2.5">
            {/* Top Player Strip (+ FIDE Tournament Clock when timed) */}
            <PlayerStrip
              name={topPlayer.name}
              subtitle={topPlayer.subtitle}
              color={topColor}
              pieceColor={topPlayer.pieceColor}
              capturedColor={topPlayer.capturedColor}
              capturedPieces={topPlayer.capturedPieces}
              materialAdvantage={topPlayer.materialAdvantage}
              pieceStyle={prefs.pieceStyle}
              isActiveTurn={topPlayer.isActiveTurn}
              isThinking={topPlayer.isThinking}
              clockMs={
                TIME_CONTROLS[prefs.timeControl]?.initialMs > 0
                  ? topColor === 'w'
                    ? clocks.whiteMs
                    : clocks.blackMs
                  : null
              }
              clockIncrementSec={Math.round((TIME_CONTROLS[prefs.timeControl]?.incrementMs ?? 0) / 1000)}
              theme={theme}
            />

            {/* Evaluation Bar (always mounted to prevent board shift) + Interactive Board */}
            <div className="flex items-stretch gap-2 sm:gap-2.5">
              <EvaluationBar
                active={prefs.coachMode}
                analysis={coachAnalysis}
                flipped={flipped}
                theme={theme}
                whiteColor={prefs.pieceColors.white}
                blackColor={prefs.pieceColors.black}
              />

              <div className="flex-1 min-w-0">
                <ChessBoard
                  pieces={snapshot.pieces}
                  turn={snapshot.turn}
                  flipped={flipped}
                  theme={theme}
                  pieceStyle={prefs.pieceStyle}
                  pieceColors={prefs.pieceColors}
                  selectedSquare={selectedSquare}
                  legalMoves={legalMoves}
                  lastMove={snapshot.lastMove}
                  checkInfo={snapshot.checkInfo}
                  showCheckRay={prefs.showCheckRay}
                  showCoordinates={prefs.showCoordinates}
                  coachMode={prefs.coachMode}
                  coachAnalysis={coachAnalysis}
                  pendingPromotion={pendingPromotion}
                  disabled={
                    screen !== 'playing' ||
                    aiThinking ||
                    (!isHumanTurn && !snapshot.isViewingHistory)
                  }
                  onSquareClick={handleSquareClick}
                  onPieceDrop={handlePieceDrop}
                  onSelectPromotion={(pType) => {
                    if (pendingPromotion) {
                      commitMove(pendingPromotion.from, pendingPromotion.to, pType);
                    }
                  }}
                  onCancelPromotion={() => setPendingPromotion(null)}
                />
              </div>
            </div>

            {/* Bottom Player Strip (+ FIDE Tournament Clock when timed) */}
            <PlayerStrip
              name={bottomPlayer.name}
              subtitle={bottomPlayer.subtitle}
              color={bottomColor}
              pieceColor={bottomPlayer.pieceColor}
              capturedColor={bottomPlayer.capturedColor}
              capturedPieces={bottomPlayer.capturedPieces}
              materialAdvantage={bottomPlayer.materialAdvantage}
              pieceStyle={prefs.pieceStyle}
              isActiveTurn={bottomPlayer.isActiveTurn}
              isThinking={bottomPlayer.isThinking}
              clockMs={
                TIME_CONTROLS[prefs.timeControl]?.initialMs > 0
                  ? bottomColor === 'w'
                    ? clocks.whiteMs
                    : clocks.blackMs
                  : null
              }
              clockIncrementSec={Math.round((TIME_CONTROLS[prefs.timeControl]?.incrementMs ?? 0) / 1000)}
              theme={theme}
            />
          </div>
        </div>

        {/* Right Dock: Paired ECO Opening & Endgame Library, Coach Insights & Move History */}
        <nav className="studio-mobile-nav" aria-label="Công cụ ván đấu">
          <div className="studio-mobile-summary">
            <div><span>Ván đấu hiện tại</span><br />
              <strong>{snapshot.gameEnd ? 'Đã kết thúc' : snapshot.turn === 'w' ? 'Trắng đi' : 'Đen đi'}</strong>
            </div>
            <span>{snapshot.lastMove ? `Nước cuối · ${snapshot.lastMove.san}` : 'Vị trí xuất phát'}</span>
          </div>
          {([
            ['settings', SlidersHorizontal, 'Thiết lập'],
            ['coach', Sparkles, 'Phân tích'],
            ['history', History, 'Biên bản'],
          ] as const).map(([id, Icon, label]) => (
            <button key={id} type="button" aria-pressed={mobilePanel === id}
              onClick={() => setMobilePanel((current) => current === id ? null : id)}>
              <Icon size={17} aria-hidden="true" /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="studio-analysis-dock flex flex-col gap-4">
          <div className={`studio-coach-panel ${mobilePanel === 'coach' ? 'panel-active' : ''}`}>
          <CoachPanel
            phase={snapshot.phase}
            opening={snapshot.opening}
            endgame={snapshot.endgame}
            activeEndgameId={activeEndgamePreset?.id ?? null}
            activePresetGoal={activeEndgamePreset?.goal ?? null}
            coachMode={prefs.coachMode}
            coachAnalysis={coachAnalysis}
            analyzing={analyzingCoach}
            engineSource={engineSource}
            theme={theme}
            onToggleCoach={() => updatePrefs({ coachMode: !prefs.coachMode })}
            onRequestHint={handleRequestHint}
            onLoadOpening={handleLoadOpening}
            onStartEndgame={startEndgamePreset}
          />

          </div>
          <div className={`studio-history-panel ${mobilePanel === 'history' ? 'panel-active' : ''}`}>
          <MoveHistoryPanel
            history={snapshot.history}
            currentPly={snapshot.currentPly}
            canUndo={snapshot.canUndo}
            canRedo={snapshot.canRedo}
            isViewingHistory={snapshot.isViewingHistory}
            theme={theme}
            onGoToPly={handleGoToPly}
            onUndo={handleUndoOne}
            onRedo={handleRedoOne}
            onSmartUndo={handleSmartUndo}
            onOpenFenPgn={() => setShowFenPgnModal(true)}
            isAiMode={prefs.gameMode === 'ai'}
          />
          </div>
        </div>
      </main>

      {/* FEN / PGN Import & Export Studio Modal */}
      {showFenPgnModal && (
        <FenPgnModal
          theme={theme}
          currentFen={controllerRef.current.exportFen()}
          currentPgn={controllerRef.current.exportPgn({
            white: getPlayerInfo('w').name,
            black: getPlayerInfo('b').name,
            timeControl: TIME_CONTROLS[prefs.timeControl]?.pgnTag ?? '-',
          })}
          onImportFen={handleImportFen}
          onImportPgn={handleImportPgn}
          onClose={() => setShowFenPgnModal(false)}
        />
      )}

      {/* Pause Modal */}
      {screen === 'paused' && (
        <PauseModal
          theme={theme}
          moveCount={snapshot.history.length}
          opening={snapshot.opening}
          onResume={() => setScreen('playing')}
          onRestart={() => startNewGame()}
          onBackToTitle={() => {
            aiRequestTokenRef.current++;
            setAiThinking(false);
            setScreen('title');
          }}
        />
      )}

      {/* Game Over Modal (Checkmate / Stalemate / FIDE Draw) */}
      {screen === 'gameover' && snapshot.gameEnd && !dismissedGameOver && (
        <GameOverModal
          theme={theme}
          gameEnd={snapshot.gameEnd}
          moveCount={snapshot.history.length}
          opening={snapshot.opening}
          onPlayAgain={() => startNewGame()}
          onReviewBoard={() => {
            setDismissedGameOver(true);
            setScreen('playing');
          }}
          onBackToTitle={() => {
            aiRequestTokenRef.current++;
            setAiThinking(false);
            setScreen('title');
          }}
        />
      )}
    </div>
  );
}
