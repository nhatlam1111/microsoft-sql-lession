import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { branchSceneFile, type BranchStory } from './branch-story.mts';
import type { Lesson, Ref, Table } from './story-types.mts';

export default function unionStory({ steps }: Lesson): BranchStory {
  const [leave, clock, union, order] = steps;
  const all = union.clause === 'UNION ALL';
  const leftRows = ['NV013', 'NV005', 'NV012'].map(key => {
    const row = leave.rows.find(([id]) => id === key);
    assert(row, key);
    return row;
  });
  // The UNION lesson keeps its original HTML excerpt. NV017 is outside that excerpt;
  // the two displayed copies and all 19 occurrences were checked against the same branch.
  const rightRows = [...['NV001', 'NV005'].map(key => {
    const row = clock.rows.find(([id]) => id === key);
    assert(row, key);
    return row;
  }), ['NV017'], ['NV017']];
  const a: Table = {
    title: 'Đơn nghỉ · DonNghiPhep', columns: leave.columns, rows: leftRows,
    scope: `Trích ${leftRows.length} trong ${rowCount(leave)} dòng`,
    rowKeys: leftRows.map((_, i) => `đơn-${i}`),
  };
  const b: Table = {
    title: 'Chấm công · ChamCong', columns: clock.columns, rows: rightRows,
    scope: `Trích ${rightRows.length} trong ${rowCount(clock)} dòng`,
    rowKeys: rightRows.map((_, i) => `công-${i}`),
  };
  const stack: Table = {
    title: 'Bảng chung', columns: union.columns, rows: [...a.rows, ...b.rows],
    scope: `Trích ${a.rows.length + b.rows.length} trong ${rowCount(leave) + rowCount(clock)} dòng`,
    rowKeys: [...a.rowKeys!, ...b.rowKeys!],
  };
  const duplicate = stack.rows.map((row, index) => stack.rows.findIndex(([key]) => key === row[0]) !== index);
  const remove = all ? [] : stack.rowKeys!.filter((_, i) => duplicate[i]);
  const settled = all ? stack : {
    ...stack,
    rows: stack.rows.filter((_, i) => !duplicate[i]),
    rowKeys: stack.rowKeys!.filter((_, i) => !duplicate[i]),
    scope: `Trích ${stack.rows.length - remove.length} trong ${rowCount(union)} mã`,
  };
  const sorted = settled.rows.map((row, i) => ({ row, key: settled.rowKeys![i] }))
    .sort((a, b) => String(a.row[0]).localeCompare(String(b.row[0])));
  assert.equal(rowCount(order), rowCount(union));
  const moves = ([a, b] as const).flatMap((table, branch) => table.rows.map((_, row) => ({
    from: [branch === 0 ? 'left' : 'right', 0, row] as Ref,
    to: ['working', 0, row + (branch === 0 ? 0 : a.rows.length)] as Ref,
  })));

  return {
    sceneFile: branchSceneFile,
    dependencies: ['scripts/animations/level-three/union-story.mts'],
    height: 720,
    alt: all
      ? 'Hai nhánh 9 và 76 dòng chồng vào một bảng. Giữ cả hai NV005, cả 19 lần NV017, rồi sắp 85 dòng theo mã.'
      : 'Hai nhánh 9 và 76 dòng chồng vào một bảng. NV005 và NV017 đều còn một dòng. Sắp 41 mã trong bảng chung.',
    caption: all
      ? 'Phần trích truy dấu hai lần NV005 từ hai nguồn và hai trong 19 lần NV017 của chấm công.'
      : 'Phần trích truy dấu NV005 trùng giữa hai nguồn và NV017 trùng ngay trong nhánh chấm công.',
    scenes: [
      { step: 0, left: [a], right: [], duplicates: true, note: 'Đơn nghỉ trả 9 dòng. Theo dõi mã NV005.', holdMs: 1300 },
      { step: 1, left: [a], right: [b], duplicates: true, note: 'Chấm công trả 76 dòng. NV005 có ở cả hai nhánh; NV017 lặp 19 lần ở chấm công.', holdMs: 1700 },
      { step: 2, left: [a], right: [b], joinTable: stack, moves, duplicates: true,
        note: 'Đưa từng dòng vào một cột MaNV của bảng chung.', still: !all, holdMs: 1500 },
      ...(all ? [{
        step: 2, left: [settled], right: [], center: true, duplicates: true,
        note: 'Giữ mọi lần xuất hiện. Cả bảng có 85 dòng trước khi sắp.',
      }] : [{
        step: 2, left: [stack], right: [], center: true, duplicates: true, rejectedRows: remove,
        note: 'Trong bảng chung, gạch các bản lặp của NV005 và NV017.', still: true, holdMs: 1550,
      }, {
        step: 2, left: [stack], right: [], center: true, duplicates: true, rejectedRows: remove, to: settled,
        pendingScope: 'Đang thu 2 bản lặp trong phần trích',
        note: 'Thu các bản lặp để cả bảng còn 41 mã.', holdMs: 1200,
      }]),
      { step: 3, left: [settled], right: [], center: true, duplicates: true, keyColumn: 'MaNV',
        to: { ...settled, rows: sorted.map(({ row }) => row), rowKeys: sorted.map(({ key }) => key) },
        note: 'Xếp theo MaNV tăng dần trên cả bảng chung.', holdMs: 2600 },
    ],
  };
}
