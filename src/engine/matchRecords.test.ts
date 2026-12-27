import test from 'node:test';
import assert from 'node:assert/strict';
import { addRecord, resultForMatch, type MatchRecord } from './matchRecords';

test('Records results from the human perspective and avoids duplicate games', () => {
  assert.equal(resultForMatch('ai', 'b', 'b'), 'win');
  assert.equal(resultForMatch('ai', 'w', 'b'), 'loss');
  assert.equal(resultForMatch('pvp', 'b', 'w'), 'white');
  assert.equal(resultForMatch('ai', 'w', null), 'draw');
  const record: MatchRecord = { id: '1', completedAt: 1, mode: 'ai', difficulty: 'club',
    result: 'win', winner: 'w', plies: 20 };
  const records = addRecord([], record);
  assert.equal(addRecord(records, record), records);
});
