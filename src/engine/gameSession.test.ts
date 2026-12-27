import test from 'node:test';
import assert from 'node:assert/strict';
import { GameController } from './gameController';
import { restoreSession, type SavedSession } from './gameSession';
import { createInitialClockState } from './clockUtils';

function savedGame(controller: GameController): SavedSession {
  return {
    version: 1,
    pgn: controller.exportFullPgn(),
    ply: controller.getSnapshot().currentPly,
    clocks: createInitialClockState('blitz-3-2'),
    game: { gameMode: 'ai', playerColor: 'w', difficulty: 'club', timeControl: 'blitz-3-2' },
    flipped: false,
  };
}

test('Restores an untouched game and custom starting positions', () => {
  const controller = new GameController();
  assert.equal(restoreSession(JSON.stringify(savedGame(controller)))?.snapshot.fen, controller.exportFen());
  controller.reset('8/8/8/4k3/8/4K3/6R1/8 w - - 0 1');
  assert.equal(restoreSession(JSON.stringify(savedGame(controller)))?.snapshot.fen, controller.exportFen());
});

test('Restores the full timeline, review position, and clocks', () => {
  const controller = new GameController();
  controller.makeMove('e2', 'e4');
  controller.makeMove('e7', 'e5');
  controller.goToPly(1);
  const saved = savedGame(controller);
  saved.clocks = { whiteMs: 12345, blackMs: 67890 };
  const restored = restoreSession(JSON.stringify(saved));
  assert.ok(restored);
  assert.equal(restored.snapshot.fen, controller.exportFen());
  assert.equal(restored.snapshot.history.length, 2);
  assert.equal(restored.snapshot.currentPly, 1);
  assert.deepEqual(restored.saved.clocks, saved.clocks);
  assert.equal(restored.controller.goToPly(2).fen, controller.goToPly(2).fen);
});

test('Rejects corrupt data and restores timeout results', () => {
  assert.equal(restoreSession('{broken'), null);
  const controller = new GameController();
  const saved = savedGame(controller);
  assert.equal(restoreSession(JSON.stringify({ ...saved, ply: 50 })), null);
  assert.equal(restoreSession(JSON.stringify({ ...saved, game: {} })), null);
  saved.timeoutLoser = 'w';
  saved.clocks.whiteMs = 0;
  assert.equal(restoreSession(JSON.stringify(saved))?.snapshot.gameEnd?.reason, 'timeout');
});
