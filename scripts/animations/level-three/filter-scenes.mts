import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import type { Ref, Scene, Table } from './story-types.mts';

export function batchWhere(source: Table, passed: Table, notes: { mark: string; transfer: string }, step = 1): Scene[] {
  assert.deepEqual(passed.columns, source.columns, 'WHERE giữ nguyên các cột nguồn');
  const marks: Ref[] = [];
  const rejected: Ref[] = [];
  const moves: NonNullable<Scene['moves']> = [];
  for (const [index, row] of source.rows.entries()) {
    const ref: Ref = ['left', 0, index];
    const target = moves.length;
    if (isDeepStrictEqual(row, passed.rows[target])) {
      marks.push(ref);
      moves.push({ from: ref, to: ['right', 0, target] });
    } else {
      rejected.push(ref);
    }
  }
  assert.equal(moves.length, passed.rows.length, 'Các dòng đạt phải giữ nguyên nội dung và thứ tự trong hình');
  const verdict = { step, left: [source], accepted: marks, rejected };
  return [
    { ...verdict, note: notes.mark, right: [], holdMs: 1800 },
    { ...verdict, note: notes.transfer, right: [passed], moves, holdMs: 2100 },
  ];
}
