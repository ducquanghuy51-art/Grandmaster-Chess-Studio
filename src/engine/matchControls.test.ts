import test from 'node:test';
import assert from 'node:assert/strict';
import { GameController } from './gameController';
import { restoreSession, type SavedSession } from './gameSession';
import { createInitialClockState, formatElapsedMs } from './clockUtils';

test('Voluntary results stop play and export the correct PGN result', () => {
  const game = new GameController();
  game.makeMove('e2', 'e4');
  assert.equal(game.resign('w').gameEnd?.winner, 'b');
  assert.equal(game.makeMove('e7', 'e5'), null);
  assert.match(game.exportPgn(), /\[Result "0-1"\]/);
  assert.equal(game.goToPly(0).gameEnd, null);
  assert.equal(game.goToPly(1).gameEnd?.reason, 'resign');
  game.goToPly(0);
  assert.ok(game.makeMove('d2', 'd4'));
  assert.equal(game.getManualResult(), null);
  game.agreeDraw();
  assert.match(game.exportPgn(), /\[Result "1\/2-1\/2"\]/);
});

test('Voluntary results and elapsed clocks survive saving while reviewing', () => {
  const game = new GameController();
  game.makeMove('e2', 'e4');
  game.makeMove('e7', 'e5');
  game.resign('b');
  game.goToPly(1);
  const saved: SavedSession = {
    version: 1, pgn: game.exportFullPgn(), ply: 1, clocks: createInitialClockState('unlimited'),
    elapsedClocks: { whiteMs: 12345, blackMs: 4567 }, manualResult: game.getManualResult()!,
    game: { gameMode: 'ai', playerColor: 'w', difficulty: 'club', timeControl: 'unlimited' }, flipped: false,
  };
  const restored = restoreSession(JSON.stringify(saved));
  assert.ok(restored);
  assert.equal(restored.snapshot.gameEnd, null);
  assert.deepEqual(restored.saved.elapsedClocks, saved.elapsedClocks);
  assert.equal(restored.controller.goToPly(2).gameEnd?.winner, 'w');
  assert.equal(restored.controller.getManualResult()?.reason, 'resign');
});

test('Elapsed clocks format seconds and hours without countdown rounding', () => {
  assert.equal(formatElapsedMs(-1), '00:00');
  assert.equal(formatElapsedMs(61999), '01:01');
  assert.equal(formatElapsedMs(3661000), '1:01:01');
});
