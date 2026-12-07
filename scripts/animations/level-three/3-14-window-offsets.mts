import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Ref, Scene, Story, Table } from './story-types.mts';

export default function windowOffsets({ steps }: Lesson): Story {
  const [from, where, select, order] = steps;
  const rowKey = ([employee, period]: (string | number | null)[]) => `${employee}/${period}`;
  const sourceRows = [...from.rows.slice(0, 4), ...where.rows.slice(2)];
  const baseWeights = [0.66, 0.83, 1.45];
  const weights = [...baseWeights, 1.23, 1.15, 1.15, 1.2];
  const source: Table = {
    title: 'BangLuong', scope: `Trích ${sourceRows.length} trong ${rowCount(from)} dòng lương · 3 cột dữ liệu`,
    columns: select.columns.slice(0, 3), weights: baseWeights,
    rows: sourceRows.map(row => row.slice(1)), rowKeys: sourceRows.map(row => String(row[0])),
  };
  const passed: Table = {
    ...source, scope: `Đủ ${rowCount(where)} dòng qua WHERE · kỳ tháng 8 và tháng 9 của ba mã`,
    rows: where.rows.map(row => row.slice(1)), rowKeys: where.rows.map(row => String(row[0])),
  };
  const grouped: Table = { ...passed, title: 'Các kỳ theo từng MaNV', mergeColumn: 0 };
  assert.deepEqual(select.rows.map(row => row.slice(0, 3)), passed.rows);
  assert.deepEqual(select.rows.filter(([id]) => id === 'NV041'), [['NV041', '2026-08', 10, null, null, 10, 10]]);
  const filledThrough = (count: number): Table => ({
    ...grouped, title: 'Đọc vị trí trong từng MaNV', scope: 'Đủ 5 dòng qua WHERE · giữ nguyên khóa MaNV/KyLuong',
    columns: select.columns, weights,
    rows: select.rows.map(row => row.map((value, i) => i < count ? value : '')),
  });

  // A merged MaNV is stored only on the first pay period of each group.
  const ref = (row: number, column: number): Ref => {
    const start = select.rows.findIndex(candidate => candidate[0] === select.rows[row][0]);
    return column === 0 ? ['left', 0, start, 0] : ['left', 0, row, row === start ? column : column - 1];
  };
  const fullFrame = ' OVER (\n\t\tPARTITION BY MaNV\n\t\tORDER BY KyLuong ASC\n\t\tROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n\t)';
  const expressions = ['LAG(NgayCongThucTe)', 'LEAD(NgayCongThucTe)',
    `FIRST_VALUE(NgayCongThucTe)${fullFrame}`, `LAST_VALUE(NgayCongThucTe)${fullFrame}`];
  const notes = [
    'LAG: ghim NV001 tháng 9. Dòng trước trong cùng mã có 21 ngày công.',
    'LEAD: ghim NV001 tháng 8. Dòng sau trong cùng mã có 19 ngày công.',
    'Khung bao trọn NV001. Biên đầu là tháng 8, đưa 21 về ô CongKyDau.',
    'Vẫn khung ấy. Biên cuối là tháng 9, đưa 19 về ô CongKyCuoi của tháng 8.',
  ];
  const arrows = [[0, 1], [1, 0], [0, 1], [1, 0]];
  const calculations = expressions.map((focus, index): Scene => {
    const column = index + 3;
    const [origin, target] = arrows[index];
    const receiving = ref(target, column);
    const frame = index >= 2 ? [ref(0, 2), ref(1, 2)] : [];
    return {
      step: 2, focus, left: [filledThrough(column + 1)], right: [],
      marks: [ref(target, 0), ref(target, 1)], accepted: frame,
      links: [[ref(origin, 2), receiving]], move: { from: ref(origin, 2), to: receiving },
      reveal: select.rows.map((_, row) => ref(row, column)),
      note: notes[index], leadMs: 450, holdMs: 2550, still: true,
    };
  });
  const calculated = filledThrough(7);
  const ordered: Table = {
    ...calculated, title: 'Đối chiếu ngày công theo kỳ', scope: 'Đủ 5 dòng · 7 cột kết quả',
    rows: order.rows, rowKeys: order.rows.map(rowKey), mergeColumn: undefined,
  };

  return {
    layout: 'single', height: 850,
    alt: 'Giữ khóa MaNV và KyLuong. NV001 đọc 21 ở tháng 8 và 19 ở tháng 9 trong cùng nhóm, và lấy cả hai biên của khung. NV041 chỉ có tháng 8, đồng thời thiếu dòng trước và dòng sau nên cả hai kết quả là NULL.',
    caption: 'Từ phần trích bảy dòng lương, WHERE giữ đúng năm dòng của NV001, NV032 và NV041. Bốn hàm ghi kết quả cạnh khóa MaNV/KyLuong, giữ đủ cả năm dòng.',
    scenes: [
      { step: 0, left: [source], right: [], note: 'Đọc BangLuong. Mỗi dòng được nhận diện bằng cả MaNV và KyLuong.', holdMs: 1700 },
      ...filterInPlace(1, source, passed, 'NV002 có hai kỳ trong phạm vi nhưng sai MaNV. Năm dòng của ba mã đích đạt cả hai điều kiện.',
        'Thu hai dòng NV002 trong phần trích. WHERE bàn giao đủ năm dòng của ba mã.'),
      { step: 2, focus: 'PARTITION BY MaNV ORDER BY KyLuong ASC', left: [passed], right: [], to: grouped, keyColumn: 'MaNV',
        note: 'Mỗi MaNV có một nhóm riêng. Trong nhóm, tháng 8 đứng trước tháng 9.', holdMs: 1700 },
      { step: 2, focus: 'SELECT MaNV, KyLuong, NgayCongThucTe,', left: [grouped], right: [], to: filledThrough(3),
        note: 'Mở bốn cột kết quả cạnh năm khóa MaNV/KyLuong đang có.', holdMs: 1300 },
      ...calculations,
      { step: 2, focus: 'LEAD(NgayCongThucTe)', left: [calculated], right: [],
        marks: [ref(4, 0), ref(4, 1), ref(4, 3), ref(4, 4)], accepted: [ref(4, 5), ref(4, 6)],
        note: 'NV041 chỉ có một dòng. Trước và sau đều NULL. Hai biên đều là dòng tháng 8 có 10 ngày.', holdMs: 3000 },
      { step: 3, left: [calculated], right: [], to: ordered,
        note: 'ORDER BY ngoài trình bày theo MaNV rồi KyLuong. Năm khóa và các giá trị giữ nguyên.', holdMs: 3000 },
    ],
  };
}
