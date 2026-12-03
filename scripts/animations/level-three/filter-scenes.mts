import assert from 'node:assert/strict';
import type { Ref, Scene, Table } from './story-types.mts';

/** These lesson excerpts use a unique record ID in the first column. */
export function batchWhere(source: Table, passed: Table, notes: { mark: string; transfer: string }): Scene[] {
  assert.deepEqual(passed.columns, source.columns, 'WHERE giữ nguyên các cột nguồn');
  const accepted = new Set(passed.rows.map(row => row[0]));
  const marks: Ref[] = [];
  const rejected: Ref[] = [];
  const moves: NonNullable<Scene['moves']> = [];
  for (const [index, row] of source.rows.entries()) {
    const ref: Ref = ['left', 0, index];
    if (accepted.has(row[0])) {
      const target = moves.length;
      assert.deepEqual(row, passed.rows[target], 'Các dòng đạt phải giữ nguyên nội dung và thứ tự trong hình');
      marks.push(ref);
      moves.push({ from: ref, to: ['right', 0, target] });
    } else {
      rejected.push(ref);
    }
  }
  assert.equal(moves.length, passed.rows.length, 'Mỗi dòng ở kết quả phải đến từ nguồn');
  const verdict = { step: 1, left: [source], accepted: marks, rejected };
  return [
    { ...verdict, note: notes.mark, right: [], holdMs: 1800 },
    { ...verdict, note: notes.transfer, right: [passed], moves, holdMs: 2100 },
  ];
}
