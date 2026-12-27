import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';
import type {
  BoardPiece,
  CapturedSummary,
  CheckInfo,
  EndgameInfo,
  GameEndInfo,
  GamePhase,
  MoveRecord,
  OpeningInfo,
} from '../types/chess';
import { detectEndgame, detectGamePhase } from './endgames';
import { detectOpening } from './openings';
import { getCheckInfo } from './tactics';

const MATERIAL_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const CAPTURE_ORDER: Record<PieceSymbol, number> = {
  q: 0,
  r: 1,
  b: 2,
  n: 3,
  p: 4,
  k: 5,
};

export const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export interface GameSnapshot {
  fen: string;
  turn: Color;
  pieces: BoardPiece[];
  history: MoveRecord[];
  currentPly: number; // 0 = initial board, history.length = latest move
  lastMove: MoveRecord | null;
  checkInfo: CheckInfo;
  gameEnd: GameEndInfo | null;
  phase: GamePhase;
  opening: OpeningInfo | null;
  endgame: EndgameInfo | null;
  isCustomPosition: boolean;
  captured: CapturedSummary;
  canUndo: boolean;
  canRedo: boolean;
  isViewingHistory: boolean;
}

/**
 * Pure FIDE Chess Game Controller supporting Time-Travel Undo/Redo,
 * jumping to any ply in history, and branching seamlessly when a new move
 * is played from an earlier ply.
 */
export interface PgnExportMeta {
  event?: string;
  site?: string;
  white?: string;
  black?: string;
  timeControl?: string;
}

export class GameController {
  private history: MoveRecord[] = [];
  private currentPly = 0;
  private startFen = INITIAL_FEN;
  private lastTurnTimestamp = Date.now();
  private declaredEnd: GameEndInfo | null = null;
  private declaredAtPly = 0;

  constructor(initialFen = INITIAL_FEN) {
    this.startFen = initialFen;
    this.lastTurnTimestamp = Date.now();
  }

  public reset(initialFen = INITIAL_FEN): GameSnapshot {
    this.startFen = initialFen;
    this.history = [];
    this.currentPly = 0;
    this.declaredEnd = null;
    this.lastTurnTimestamp = Date.now();
    return this.getSnapshot();
  }

  /**
   * Resets to standard starting position and plays a sequence of SAN opening moves,
   * preserving full time-travel history for every move of the opening line.
   */
  public loadOpeningLine(sanMoves: string[]): GameSnapshot {
    this.reset(INITIAL_FEN);
    const chess = new Chess(INITIAL_FEN);
    const now = Date.now();

    for (let i = 0; i < sanMoves.length; i++) {
      const applied = chess.move(sanMoves[i]);
      if (!applied) break;
      const ply = i + 1;
      this.history.push({
        ply,
        moveNumber: Math.ceil(ply / 2),
        color: applied.color,
        san: applied.san,
        from: applied.from,
        to: applied.to,
        piece: applied.piece,
        captured: applied.captured,
        promotion: applied.promotion,
        flags: applied.flags,
        fen: chess.fen(),
        isCheck: chess.inCheck(),
        isCheckmate: chess.isCheckmate(),
        isCastle: applied.flags.includes('k') || applied.flags.includes('q'),
        isEnPassant: applied.flags.includes('e'),
        timestamp: now,
        thinkTimeMs: 300,
      });
    }
    this.currentPly = this.history.length;
    this.lastTurnTimestamp = Date.now();
    return this.getSnapshot();
  }

  /**
   * Builds a chess.js instance positioned exactly at `currentPly`,
   * preserving full move history up to that ply for threefold repetition & 50-move rule!
   */
  public getChessAtCurrentPly(): Chess {
    const chess = new Chess(this.startFen);
    for (let i = 0; i < this.currentPly; i++) {
      const rec = this.history[i];
      chess.move({
        from: rec.from,
        to: rec.to,
        promotion: rec.promotion,
      });
    }
    return chess;
  }

  public getLegalMovesFrom(square: Square): Move[] {
    const chess = this.getChessAtCurrentPly();
    return chess.moves({ square, verbose: true });
  }

  public needsPromotion(from: Square, to: Square): boolean {
    const chess = this.getChessAtCurrentPly();
    const moves = chess.moves({ square: from, verbose: true });
    return moves.some((m) => m.to === to && Boolean(m.promotion));
  }

  /**
   * Attempts a FIDE-legal move from the current ply.
   * If `currentPly < history.length`, branches cleanly from `currentPly`.
   */
  public makeMove(
    from: Square,
    to: Square,
    promotion?: PieceSymbol,
    nowMs = Date.now()
  ): { move: MoveRecord; snapshot: GameSnapshot } | null {
    if (this.declaredEnd && this.currentPly === this.declaredAtPly) return null;
    const chess = this.getChessAtCurrentPly();
    let applied: Move | null = null;
    try {
      applied = chess.move({ from, to, promotion });
    } catch {
      return null;
    }

    if (!applied) return null;

    // Truncate future branch if player makes a new move from a historical position
    if (this.currentPly < this.history.length) {
      this.history = this.history.slice(0, this.currentPly);
    }
    this.declaredEnd = null;

    const ply = this.history.length + 1;
    const thinkTimeMs = Math.max(100, nowMs - this.lastTurnTimestamp);
    this.lastTurnTimestamp = nowMs;

    const record: MoveRecord = {
      ply,
      moveNumber: Math.ceil(ply / 2),
      color: applied.color,
      san: applied.san,
      from: applied.from,
      to: applied.to,
      piece: applied.piece,
      captured: applied.captured,
      promotion: applied.promotion,
      flags: applied.flags,
      fen: chess.fen(),
      isCheck: chess.inCheck(),
      isCheckmate: chess.isCheckmate(),
      isCastle: applied.flags.includes('k') || applied.flags.includes('q'),
      isEnPassant: applied.flags.includes('e'),
      timestamp: nowMs,
      thinkTimeMs,
    };

    this.history.push(record);
    this.currentPly = this.history.length;

    return {
      move: record,
      snapshot: this.getSnapshot(),
    };
  }

  /**
   * Jump to any ply (0 = starting board, N = after Nth half-move) without losing future history.
   */
  public goToPly(ply: number): GameSnapshot {
    const clamped = Math.max(0, Math.min(this.history.length, ply));
    this.currentPly = clamped;
    this.lastTurnTimestamp = Date.now();
    return this.getSnapshot();
  }

  public undo(steps = 1): GameSnapshot {
    return this.goToPly(this.currentPly - steps);
  }

  public redo(steps = 1): GameSnapshot {
    return this.goToPly(this.currentPly + steps);
  }

  public getSanHistoryAtCurrentPly(): string[] {
    return this.history.slice(0, this.currentPly).map((m) => m.san);
  }

  /**
   * Triggers FIDE Flag Fall (Time Forfeit). Per FIDE Article 6.9, if the opponent
   * has only a bare King (zero mating material), the result is a draw instead of a win.
   */
  public flagTimeout(loserColor: Color): GameSnapshot {
    this.declaredAtPly = this.currentPly;
    const chess = this.getChessAtCurrentPly();
    const winnerColor: Color = loserColor === 'w' ? 'b' : 'w';

    // Check if winner has any non-king piece remaining (simple FIDE mating potential check)
    let winnerHasMaterial = false;
    for (const row of chess.board()) {
      for (const cell of row) {
        if (cell && cell.color === winnerColor && cell.type !== 'k') {
          winnerHasMaterial = true;
          break;
        }
      }
      if (winnerHasMaterial) break;
    }

    if (!winnerHasMaterial) {
      this.declaredEnd = {
        reason: 'timeout',
        winner: null,
        headline: 'Hòa Cờ — Hết Giờ Nhưng Thiếu Lực Lượng',
        subtitle:
          loserColor === 'w'
            ? 'Quân Trắng hết giờ nhưng Quân Đen không đủ lực lượng chiếu hết (Luật FIDE).'
            : 'Quân Đen hết giờ nhưng Quân Trắng không đủ lực lượng chiếu hết (Luật FIDE).',
      };
    } else {
      this.declaredEnd = {
        reason: 'timeout',
        winner: winnerColor,
        headline:
          winnerColor === 'w'
            ? 'Quân Trắng Thắng — Hết Giờ!'
            : 'Quân Đen Thắng — Hết Giờ!',
        subtitle:
          loserColor === 'w'
            ? 'Quân Trắng đã cạn đồng hồ thi đấu (Flag Fall).'
            : 'Quân Đen đã cạn đồng hồ thi đấu (Flag Fall).',
      };
    }

    return this.getSnapshot();
  }

  /** Record a voluntary result at the current position. Reviewing earlier moves remains possible. */
  public resign(loser: Color): GameSnapshot {
    if (this.getSnapshot().gameEnd) return this.getSnapshot();
    const winner: Color = loser === 'w' ? 'b' : 'w';
    this.declaredAtPly = this.currentPly;
    this.declaredEnd = {
      reason: 'resign', winner,
      headline: winner === 'w' ? 'Quân Trắng Chiến Thắng!' : 'Quân Đen Chiến Thắng!',
      subtitle: loser === 'w' ? 'Quân Trắng xin nhận thua.' : 'Quân Đen xin nhận thua.',
    };
    return this.getSnapshot();
  }

  public agreeDraw(): GameSnapshot {
    if (this.getSnapshot().gameEnd) return this.getSnapshot();
    this.declaredAtPly = this.currentPly;
    this.declaredEnd = {
      reason: 'draw', winner: null, headline: 'Ván Đấu Hòa',
      subtitle: 'Hai bên đồng ý hòa cờ.',
    };
    return this.getSnapshot();
  }

  public getManualResult(): { reason: 'resign' | 'draw'; winner: Color | null; ply: number } | null {
    if (!this.declaredEnd || !['resign', 'draw'].includes(this.declaredEnd.reason)) return null;
    return { reason: this.declaredEnd.reason as 'resign' | 'draw', winner: this.declaredEnd.winner, ply: this.declaredAtPly };
  }

  /**
   * Exports standard FEN string for the position at `currentPly`.
   */
  public exportFen(): string {
    return this.getChessAtCurrentPly().fen();
  }

  /**
   * Exports standard FIDE PGN with Seven Tag Roster, ECO/Opening metadata,
   * TimeControl header, optional custom starting FEN, and full SAN movetext.
   */
  /** Export the entire timeline while preserving the currently reviewed position. */
  public exportFullPgn(): string {
    const ply = this.currentPly;
    try {
      this.currentPly = this.history.length;
      return this.exportPgn();
    } finally {
      this.currentPly = ply;
    }
  }

  public exportPgn(meta?: PgnExportMeta): string {
    const snap = this.getSnapshot();
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

    let resultTag = '*';
    if (snap.gameEnd) {
      if (snap.gameEnd.winner === 'w') resultTag = '1-0';
      else if (snap.gameEnd.winner === 'b') resultTag = '0-1';
      else resultTag = '1/2-1/2';
    }

    const headers: string[] = [
      `[Event "${meta?.event ?? 'Grandmaster Chess Studio Match'}"]`,
      `[Site "${meta?.site ?? 'Grandmaster Chess Studio'}"]`,
      `[Date "${dateStr}"]`,
      `[Round "-"]`,
      `[White "${meta?.white ?? 'White'}"]`,
      `[Black "${meta?.black ?? 'Black'}"]`,
      `[Result "${resultTag}"]`,
    ];

    if (meta?.timeControl) {
      headers.push(`[TimeControl "${meta.timeControl}"]`);
    }
    if (snap.opening) {
      headers.push(`[ECO "${snap.opening.eco}"]`);
      headers.push(`[Opening "${snap.opening.name}"]`);
    }
    if (this.startFen !== INITIAL_FEN) {
      headers.push(`[SetUp "1"]`);
      headers.push(`[FEN "${this.startFen}"]`);
    }

    const activeMoves = this.history.slice(0, this.currentPly);
    const tokens: string[] = [];
    for (let i = 0; i < activeMoves.length; i++) {
      const m = activeMoves[i];
      if (m.color === 'w') {
        tokens.push(`${m.moveNumber}. ${m.san}`);
      } else {
        if (i === 0) {
          tokens.push(`${m.moveNumber}... ${m.san}`);
        } else {
          tokens.push(m.san);
        }
      }
    }
    tokens.push(resultTag);

    return `${headers.join('\n')}\n\n${tokens.join(' ')}`;
  }

  /**
   * Validates and loads a FEN position cleanly.
   */
  public importFen(
    rawFen: string
  ): { ok: true; snapshot: GameSnapshot } | { ok: false; error: string } {
    const trimmed = rawFen.trim();
    if (!trimmed) {
      return { ok: false, error: 'Vui lòng nhập chuỗi FEN hợp lệ.' };
    }
    try {
      const testChess = new Chess(trimmed);
      const validFen = testChess.fen();
      return { ok: true, snapshot: this.reset(validFen) };
    } catch {
      return {
        ok: false,
        error: 'Chuỗi FEN không đúng chuẩn FIDE (kiểm tra đủ 8 hàng, hai Vua và lượt đi).',
      };
    }
  }

  /**
   * Validates and loads a PGN game (with headers, custom FEN, or plain SAN movetext),
   * reconstructing full MoveRecord timeline for instant Undo/Redo & analysis.
   */
  public importPgn(
    rawPgn: string,
    allowEmpty = false
  ):
    | { ok: true; snapshot: GameSnapshot; headers: Record<string, string> }
    | { ok: false; error: string } {
    const trimmed = rawPgn.trim();
    if (!trimmed) {
      return { ok: false, error: 'Vui lòng dán biên bản PGN hoặc danh sách nước đi.' };
    }

    try {
      const parsed = new Chess();
      parsed.loadPgn(trimmed);
      const rawHeaders = parsed.getHeaders();
      const headers: Record<string, string> = {};
      for (const [k, v] of Object.entries(rawHeaders)) {
        if (typeof v === 'string') headers[k] = v;
      }

      const startFen = headers.FEN ? new Chess(headers.FEN).fen() : INITIAL_FEN;
      const verboseMoves = parsed.history({ verbose: true });

      this.reset(startFen);
      const replay = new Chess(startFen);
      const now = Date.now();

      for (let i = 0; i < verboseMoves.length; i++) {
        const mv = verboseMoves[i];
        const applied = replay.move({
          from: mv.from,
          to: mv.to,
          promotion: mv.promotion,
        });
        if (!applied) break;
        const ply = i + 1;
        this.history.push({
          ply,
          moveNumber: Math.ceil(ply / 2),
          color: applied.color,
          san: applied.san,
          from: applied.from,
          to: applied.to,
          piece: applied.piece,
          captured: applied.captured,
          promotion: applied.promotion,
          flags: applied.flags,
          fen: replay.fen(),
          isCheck: replay.inCheck(),
          isCheckmate: replay.isCheckmate(),
          isCastle: applied.flags.includes('k') || applied.flags.includes('q'),
          isEnPassant: applied.flags.includes('e'),
          timestamp: now,
          thinkTimeMs: 400,
        });
      }

      this.currentPly = this.history.length;
      this.lastTurnTimestamp = Date.now();

      if (!allowEmpty && this.history.length === 0 && startFen === INITIAL_FEN) {
        return {
          ok: false,
          error: 'Không tìm thấy nước đi hợp lệ nào trong biên bản PGN.',
        };
      }

      return {
        ok: true,
        snapshot: this.getSnapshot(),
        headers,
      };
    } catch {
      return {
        ok: false,
        error: 'Biên bản PGN chứa ký hiệu không hợp lệ hoặc nước đi sai luật FIDE.',
      };
    }
  }

  public getSnapshot(): GameSnapshot {
    const chess = this.getChessAtCurrentPly();
    const board = chess.board();
    const pieces: BoardPiece[] = [];
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const cell = board[r][f];
        if (cell) {
          pieces.push({
            square: cell.square,
            type: cell.type,
            color: cell.color,
          });
        }
      }
    }

    const activeHistory = this.history.slice(0, this.currentPly);
    const lastMove = this.currentPly > 0 ? this.history[this.currentPly - 1] : null;
    const checkInfo = getCheckInfo(chess);
    const gameEnd = (this.currentPly === this.declaredAtPly ? this.declaredEnd : null) ?? this.computeGameEnd(chess);
    const isCustomPosition = this.startFen !== INITIAL_FEN;
    const opening = isCustomPosition ? null : detectOpening(activeHistory.map((m) => m.san));
    const phase = detectGamePhase(chess, this.currentPly, Boolean(opening));
    const endgame = phase === 'endgame' ? detectEndgame(chess) : null;
    const captured = this.computeCaptured(activeHistory);

    return {
      fen: chess.fen(),
      turn: chess.turn(),
      pieces,
      history: [...this.history],
      currentPly: this.currentPly,
      lastMove,
      checkInfo,
      gameEnd,
      phase,
      opening,
      endgame,
      isCustomPosition,
      captured,
      canUndo: this.currentPly > 0,
      canRedo: this.currentPly < this.history.length,
      isViewingHistory: this.currentPly < this.history.length,
    };
  }

  private computeCaptured(activeHistory: MoveRecord[]): CapturedSummary {
    const byWhite: PieceSymbol[] = [];
    const byBlack: PieceSymbol[] = [];
    let whiteScore = 0;
    let blackScore = 0;

    for (const m of activeHistory) {
      if (m.captured) {
        if (m.color === 'w') {
          byWhite.push(m.captured);
          whiteScore += MATERIAL_VALUES[m.captured];
        } else {
          byBlack.push(m.captured);
          blackScore += MATERIAL_VALUES[m.captured];
        }
      }
      if (m.promotion) {
        const promoBonus = MATERIAL_VALUES[m.promotion] - MATERIAL_VALUES.p;
        if (m.color === 'w') whiteScore += promoBonus;
        else blackScore += promoBonus;
      }
    }

    byWhite.sort((a, b) => CAPTURE_ORDER[a] - CAPTURE_ORDER[b]);
    byBlack.sort((a, b) => CAPTURE_ORDER[a] - CAPTURE_ORDER[b]);

    return {
      byWhite,
      byBlack,
      materialDiff: whiteScore - blackScore,
    };
  }

  private computeGameEnd(chess: Chess): GameEndInfo | null {
    if (!chess.isGameOver()) return null;

    if (chess.isCheckmate()) {
      const winner: Color = chess.turn() === 'w' ? 'b' : 'w';
      return {
        reason: 'checkmate',
        winner,
        headline: winner === 'w' ? 'Quân Trắng Chiến Thắng!' : 'Quân Đen Chiến Thắng!',
        subtitle: 'Chiếu hết (Checkmate) — Vua không còn nước đi hợp lệ.',
      };
    }

    if (chess.isStalemate()) {
      return {
        reason: 'stalemate',
        winner: null,
        headline: 'Hòa Cờ — Hòa Pat!',
        subtitle: 'Stalemate — Bên đến lượt không bị chiếu nhưng không còn nước đi hợp lệ.',
      };
    }

    if (chess.isThreefoldRepetition()) {
      return {
        reason: 'threefold-repetition',
        winner: null,
        headline: 'Hòa Cờ — Lặp Thế 3 Lần',
        subtitle: 'Cùng một thế cờ đã xuất hiện 3 lần theo luật FIDE.',
      };
    }

    if (chess.isInsufficientMaterial()) {
      return {
        reason: 'insufficient-material',
        winner: null,
        headline: 'Hòa Cờ — Không Đủ Lực Lượng',
        subtitle: 'Lực lượng còn lại trên bàn không đủ để chiếu hết.',
      };
    }

    if (chess.isDrawByFiftyMoves()) {
      return {
        reason: 'fifty-move-rule',
        winner: null,
        headline: 'Hòa Cờ — Luật 50 Nước',
        subtitle: 'Đã qua 50 nước liên tiếp không ăn quân hoặc tiến tốt.',
      };
    }

    return {
      reason: 'draw',
      winner: null,
      headline: 'Ván Đấu Hòa',
      subtitle: 'Kết thúc hòa theo quy chuẩn FIDE.',
    };
  }
}
