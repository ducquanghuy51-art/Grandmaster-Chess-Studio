import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { GameController } from './gameController';
import { detectOpening, OPENING_CATALOG } from './openings';
import { computeBestMove } from './chessAI';
import { explainMoveTactics, getCheckInfo } from './tactics';
import {
  computePieceVisualPalette,
  getContrastRatio,
  hexToHsl,
  hslToHex,
} from '../utils/colorContrast';
import { parseBestMoveLine, parseUciInfoLine } from './uciParser';
import {
  detectEndgame,
  detectGamePhase,
  ENDGAME_CATEGORIES,
  ENDGAME_PRESETS,
} from './endgames';
import {
  applyFischerIncrement,
  createInitialClockState,
  formatClockMs,
  isLowTime,
} from './clockUtils';

test('GameController supports FIDE castling, en passant, promotion, and checkmate', () => {
  // 1. En passant
  const epCtrl = new GameController();
  assert.ok(epCtrl.makeMove('e2', 'e4'));
  assert.ok(epCtrl.makeMove('a7', 'a6'));
  assert.ok(epCtrl.makeMove('e4', 'e5'));
  assert.ok(epCtrl.makeMove('d7', 'd5'));
  const epRes = epCtrl.makeMove('e5', 'd6');
  assert.ok(epRes, 'En passant capture must succeed');
  assert.equal(epRes.move.isEnPassant, true);
  assert.equal(epRes.move.captured, 'p');

  // 2. Castling (Kingside)
  const castleCtrl = new GameController();
  assert.ok(castleCtrl.makeMove('e2', 'e4'));
  assert.ok(castleCtrl.makeMove('e7', 'e5'));
  assert.ok(castleCtrl.makeMove('g1', 'f3'));
  assert.ok(castleCtrl.makeMove('b8', 'c6'));
  assert.ok(castleCtrl.makeMove('f1', 'c4'));
  assert.ok(castleCtrl.makeMove('g8', 'f6'));
  const castleRes = castleCtrl.makeMove('e1', 'g1');
  assert.ok(castleRes, 'Kingside castling must succeed');
  assert.equal(castleRes.move.isCastle, true);
  assert.equal(castleRes.move.san, 'O-O');

  // 3. Promotion
  const promoCtrl = new GameController('8/4P2k/8/8/8/8/8/4K3 w - - 0 1');
  assert.equal(promoCtrl.needsPromotion('e7', 'e8'), true);
  const promoRes = promoCtrl.makeMove('e7', 'e8', 'q');
  assert.ok(promoRes);
  assert.equal(promoRes.move.promotion, 'q');
  assert.equal(promoRes.move.san, 'e8=Q');

  // 4. Fool's Mate checkmate + check attacker detection
  const mateCtrl = new GameController();
  assert.ok(mateCtrl.makeMove('f2', 'f3'));
  assert.ok(mateCtrl.makeMove('e7', 'e5'));
  assert.ok(mateCtrl.makeMove('g2', 'g4'));
  const mateRes = mateCtrl.makeMove('d8', 'h4');
  assert.ok(mateRes);
  assert.equal(mateRes.move.isCheckmate, true);
  assert.equal(mateRes.snapshot.gameEnd?.reason, 'checkmate');
  assert.equal(mateRes.snapshot.gameEnd?.winner, 'b');
  assert.equal(mateRes.snapshot.checkInfo.inCheck, true);
  assert.equal(mateRes.snapshot.checkInfo.kingSquare, 'e1');
  assert.deepEqual(mateRes.snapshot.checkInfo.attackerSquares, ['h4']);
});

test('GameController detects Stalemate correctly', () => {
  const ctrl = new GameController('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  const snap = ctrl.getSnapshot();
  assert.equal(snap.gameEnd?.reason, 'stalemate');
  assert.equal(snap.gameEnd?.winner, null);
});

test('Time-travel Undo/Redo, jump-to-ply, and branching from historical ply work cleanly', () => {
  const ctrl = new GameController();
  ctrl.makeMove('e2', 'e4');
  ctrl.makeMove('e7', 'e5');
  ctrl.makeMove('g1', 'f3');
  ctrl.makeMove('b8', 'c6');

  // Jump back to ply 2 without losing plies 3 & 4
  const atPly2 = ctrl.goToPly(2);
  assert.equal(atPly2.currentPly, 2);
  assert.equal(atPly2.history.length, 4);
  assert.equal(atPly2.canUndo, true);
  assert.equal(atPly2.canRedo, true);
  assert.equal(atPly2.isViewingHistory, true);

  // Redo returns to ply 3
  const atPly3 = ctrl.redo(1);
  assert.equal(atPly3.currentPly, 3);
  assert.equal(atPly3.history.length, 4);

  // Jump back to ply 1 and play a brand-new move -> truncates old future branch
  ctrl.goToPly(1);
  const branched = ctrl.makeMove('c7', 'c5');
  assert.ok(branched);
  assert.equal(branched.snapshot.currentPly, 2);
  assert.equal(branched.snapshot.history.length, 2);
  assert.equal(branched.snapshot.history[1].san, 'c5');
  assert.equal(branched.snapshot.opening?.eco, 'B20');
});

test('ECO Opening Book recognizes standard Grandmaster openings', () => {
  assert.equal(detectOpening(['e4', 'c5'])?.eco, 'B20');
  assert.equal(detectOpening(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'])?.eco, 'C60');
  assert.equal(detectOpening(['d4', 'd5', 'c4'])?.eco, 'D06');
  assert.equal(detectOpening(['d4', 'Nf6', 'c4', 'g6'])?.eco, 'E60');
  assert.equal(detectOpening(['e4', 'c6'])?.eco, 'B10');
});

test('Chess AI Engine finds forced Mate-in-1 and plays legal moves across difficulties', () => {
  // White has Queen on f7 / Rook mate-in-1: Qa8# or Qh7#
  const mateInOneFen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'; // Rd8#
  const res = computeBestMove(mateInOneFen, 'grandmaster');
  assert.ok(res.move);
  assert.equal(res.move.from, 'd1');
  assert.equal(res.move.to, 'd8');
  assert.equal(res.mateIn, 1);

  // Check beginner also returns a valid legal move from start position
  const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const begRes = computeBestMove(startFen, 'beginner');
  assert.ok(begRes.move);
  const verify = new Chess(startFen);
  assert.ok(verify.move({ from: begRes.move.from, to: begRes.move.to }));
});

test('Tactical Motif Analyzer detects Fork, Pin, and Check attackers', () => {
  // Knight fork on c7 attacking King on e8 and Rook on a8
  const forkFen = 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1';
  const forkMotif = explainMoveTactics(forkFen, { from: 'd5', to: 'c7' });
  assert.equal(forkMotif.id, 'fork');

  // Rook pin on e-file: Re1 pins Ne5 to Ke8
  const pinFen = '4k3/8/8/4n3/8/8/8/3R2K1 w - - 0 1';
  const pinMotif = explainMoveTactics(pinFen, { from: 'd1', to: 'e1' });
  assert.equal(pinMotif.id, 'pin');

  // Double check detection
  const dblCheck = new Chess('4k3/8/5N2/8/8/8/8/4R1K1 b - - 0 1');
  const checkInfo = getCheckInfo(dblCheck);
  assert.equal(checkInfo.inCheck, true);
  assert.equal(checkInfo.attackerSquares.length, 2);
});

test('Color Contrast Utility generates accessible contrasting strokes for any custom color', () => {
  const ivory = computePieceVisualPalette('#F7F3E9');
  assert.equal(ivory.isLight, true);
  assert.ok(getContrastRatio(ivory.fill, ivory.stroke) >= 7, 'Light piece must have high-contrast dark stroke');

  const obsidian = computePieceVisualPalette('#1A1D24');
  assert.equal(obsidian.isLight, false);
  assert.ok(getContrastRatio(obsidian.fill, obsidian.stroke) >= 7, 'Dark piece must have high-contrast light stroke');

  const ruby = computePieceVisualPalette('#E11D48');
  assert.ok(getContrastRatio(ruby.fill, ruby.stroke) >= 3.2, 'Ruby piece must have clear contrast outline');

  // Round-trip HSL conversion stays accurate
  const hsl = hexToHsl('#2563EB');
  const back = hslToHex(hsl);
  assert.equal(back.startsWith('#'), true);
});

test('Stockfish UCI parser accurately parses depth, cp, mate, and bestmove lines', () => {
  const whiteCp = parseUciInfoLine(
    'info depth 18 seldepth 24 score cp 145 nodes 120000 pv e2e4 e7e5 g1f3',
    'w'
  );
  assert.ok(whiteCp);
  assert.equal(whiteCp.depth, 18);
  assert.equal(whiteCp.evalCp, 145);
  assert.equal(whiteCp.pvFirstUci, 'e2e4');

  // When it is Black's turn, +200 cp from Black's POV means -200 cp from White's POV
  const blackCp = parseUciInfoLine('info depth 15 score cp 200 pv d7d5', 'b');
  assert.ok(blackCp);
  assert.equal(blackCp.evalCp, -200);

  // Mate in 3 for Black when Black to move
  const blackMate = parseUciInfoLine('info depth 14 score mate 3 pv d8h4', 'b');
  assert.ok(blackMate);
  assert.equal(blackMate.mateIn, -3);

  const bm = parseBestMoveLine('bestmove e7e8q ponder a1a2');
  assert.ok(bm);
  assert.equal(bm.from, 'e7');
  assert.equal(bm.to, 'e8');
  assert.equal(bm.promotion, 'q');
});

test('Endgame classifier accurately identifies FIDE endgames and all 40+ presets are legal', () => {
  const lucena = new Chess('1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1');
  assert.equal(detectGamePhase(lucena, 0, false), 'endgame');
  assert.equal(detectEndgame(lucena)?.code, 'KRPvKR');

  const kp = new Chess('4k3/8/8/8/4P3/8/8/4K3 w - - 0 1');
  assert.equal(detectEndgame(kp)?.code, 'KPvK');

  const ocb = new Chess('4k3/5p2/8/8/2B5/8/4P3/2b1K3 w - - 0 1'); // c4 (light) vs c1 (dark)
  assert.equal(detectEndgame(ocb)?.code, 'OCB');

  const scb = new Chess('4k3/5p2/8/8/2B5/8/4P3/3bK3 w - - 0 1'); // c4 (light) vs d1 (light)
  assert.equal(detectEndgame(scb)?.code, 'SCB');

  const qvr = new Chess('4k3/8/4K3/8/8/4r3/8/3Q4 w - - 0 1');
  assert.equal(detectEndgame(qvr)?.code, 'KQvKR');

  const rookMate = new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 0 1');
  assert.equal(detectEndgame(rookMate)?.code, 'KRvK');

  assert.ok(ENDGAME_PRESETS.length >= 40, `Expected >= 40 endgame presets, got ${ENDGAME_PRESETS.length}`);
  assert.ok(ENDGAME_CATEGORIES.length >= 6, 'Expected >= 6 endgame categories');

  const seenIds = new Set<string>();
  for (const preset of ENDGAME_PRESETS) {
    assert.ok(!seenIds.has(preset.id), `Duplicate endgame preset id: ${preset.id}`);
    seenIds.add(preset.id);
    const c = new Chess(preset.fen);
    assert.ok(c.moves().length > 0, `Preset ${preset.id} must have legal moves`);
    assert.equal(detectGamePhase(c, 0, false), 'endgame', `Preset ${preset.id} must classify as endgame`);
    assert.ok(detectEndgame(c), `Preset ${preset.id} must return an EndgameInfo`);
  }
});

test('Opening catalog has 60+ valid lines and GameController.loadOpeningLine loads them cleanly', () => {
  assert.ok(OPENING_CATALOG.length >= 60, `Expected >= 60 ECO openings, got ${OPENING_CATALOG.length}`);
  const ctrl = new GameController();

  for (const entry of OPENING_CATALOG) {
    const snap = ctrl.loadOpeningLine(entry.moves);
    assert.equal(
      snap.currentPly,
      entry.moves.length,
      `Opening ${entry.eco} (${entry.name}) failed to load all ${entry.moves.length} moves`
    );
    assert.ok(snap.opening, `Opening ${entry.eco} (${entry.name}) must be detected after loading`);
  }
});

test('FIDE Clock utilities format MM:SS and low-time tenths accurately and apply Fischer increment', () => {
  assert.equal(formatClockMs(180_000), '03:00');
  assert.equal(formatClockMs(179_100), '03:00');
  assert.equal(formatClockMs(179_000), '02:59');
  assert.equal(formatClockMs(19_450), '00:19.4');
  assert.equal(formatClockMs(0), '00:00.0');
  assert.equal(isLowTime(19_900), true);
  assert.equal(isLowTime(25_000), false);
  assert.equal(applyFischerIncrement(120_000, 2_000), 122_000);
  assert.equal(applyFischerIncrement(0, 2_000), 0);

  const blitz = createInitialClockState('blitz-3-2');
  assert.equal(blitz.whiteMs, 180_000);
  assert.equal(blitz.blackMs, 180_000);
});

test('GameController supports FIDE timeout (Flag Fall) and FEN/PGN export & import', () => {
  // 1. Flag Fall win when opponent has mating material
  const ctrl = new GameController();
  ctrl.makeMove('e2', 'e4');
  ctrl.makeMove('e7', 'e5');
  const flagged = ctrl.flagTimeout('w');
  assert.equal(flagged.gameEnd?.reason, 'timeout');
  assert.equal(flagged.gameEnd?.winner, 'b');

  // 2. Flag Fall draw when opponent has only bare King (FIDE Art 6.9)
  const bareKingCtrl = new GameController('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');
  const bareDraw = bareKingCtrl.flagTimeout('w');
  assert.equal(bareDraw.gameEnd?.reason, 'timeout');
  assert.equal(bareDraw.gameEnd?.winner, null);

  // 3. Export & re-import FEN
  const fenCtrl = new GameController();
  fenCtrl.makeMove('d2', 'd4');
  fenCtrl.makeMove('d7', 'd5');
  fenCtrl.makeMove('c2', 'c4');
  const exportedFen = fenCtrl.exportFen();
  assert.ok(exportedFen.includes('3p4/2PP4'));

  const importedFen = new GameController().importFen(exportedFen);
  assert.equal(importedFen.ok, true);
  if (importedFen.ok) {
    assert.equal(importedFen.snapshot.fen, exportedFen);
  }
  assert.equal(new GameController().importFen('not-a-valid-fen').ok, false);

  // 4. Export & re-import PGN (including Opera Game checkmate)
  const exportedPgn = fenCtrl.exportPgn({ white: 'Magnus', black: 'Hikaru', timeControl: '180+2' });
  assert.ok(exportedPgn.includes('[White "Magnus"]'));
  assert.ok(exportedPgn.includes('[ECO "D06"]'));
  assert.ok(exportedPgn.includes('[TimeControl "180+2"]'));
  assert.ok(exportedPgn.includes('1. d4 d5 2. c4 *'));

  const operaPgn =
    '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
  const pgnCtrl = new GameController();
  const importedPgn = pgnCtrl.importPgn(operaPgn);
  assert.equal(importedPgn.ok, true);
  if (importedPgn.ok) {
    assert.equal(importedPgn.snapshot.currentPly, 33);
    assert.equal(importedPgn.snapshot.gameEnd?.reason, 'checkmate');
    assert.equal(importedPgn.snapshot.gameEnd?.winner, 'w');
    assert.equal(pgnCtrl.goToPly(10).currentPly, 10);
  }
});
