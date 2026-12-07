import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Ref, Story, Table } from './story-types.mts';

export default function filterAfterLead({ steps }: Lesson): Story {
  const [cte, where] = steps;
  const weights = [0.83, 1, 1.45, 1.15];
  const result: Table = {
    title: 'CongTheoKy', scope: 'Đủ 5 dòng trong CTE · giữ cả hai kỳ để tính LEAD',
    columns: cte.columns, weights, rows: cte.rows,
    rowKeys: cte.rows.map(([id, period]) => `${id}/${period}`),
  };
  const payroll: Table = {
    ...result, title: 'BangLuong sau WHERE trong CTE', columns: cte.columns.slice(0, 3),
    weights: weights.slice(0, 3), rows: cte.rows.map(row => row.slice(0, 3)),
  };
  const blank: Table = { ...result, rows: cte.rows.map(row => [...row.slice(0, 3), '']) };
  const onlyAugust: Table = {
    ...result, title: 'Chỉ hiển thị tháng 8', scope: `Đủ ${rowCount(where)} dòng qua WHERE ngoài · giữ CongKySau đã tính`,
    rows: where.rows, rowKeys: where.rows.map(([id, period]) => `${id}/${period}`),
  };
  const cell = (row: number, column: number): Ref => ['left', 0, row, column];
  assert.deepEqual(onlyAugust.rows, result.rows.filter(([, period]) => period === '2026-08'));
  assert.deepEqual(onlyAugust.rows.map(([id, , , next]) => [id, next]), [['NV001', 19], ['NV032', 19], ['NV041', null]]);

  return {
    layout: 'single', height: 675,
    alt: 'CTE giữ năm dòng của cả hai kỳ. LEAD sao chép 19 từ tháng 9 về ô kỳ sau của tháng 8 cho NV001 và NV032. WHERE ngoài loại tháng 9, hai ô 19 và ô NULL của NV041 vẫn giữ nguyên.',
    caption: 'Câu trong tính LEAD với cả hai kỳ. Câu ngoài chỉ hiện ba dòng tháng 8. Ô CongKySau của NV001 vẫn bằng 19 dù dòng tháng 9 không còn trong bảng cuối.',
    scenes: [
      { step: 0, focus: "WHERE KyLuong IN ('2026-08', '2026-09')", left: [payroll], right: [],
        note: 'CTE đọc đủ hai kỳ trong phạm vi. Có năm dòng của NV001, NV032 và NV041.', holdMs: 1750 },
      { step: 0, focus: 'PARTITION BY MaNV ORDER BY KyLuong ASC', left: [payroll], right: [], to: blank, keyColumn: 'MaNV',
        note: 'Trong mỗi MaNV, tháng 9 là dòng sau tháng 8 nếu cả hai cùng có mặt.', holdMs: 1700 },
      { step: 0, focus: 'LEAD(NgayCongThucTe)', left: [result], right: [],
        marks: [cell(0, 0), cell(0, 1), cell(2, 0), cell(2, 1)],
        links: [0, 2].map(row => [cell(row + 1, 2), cell(row, 3)]),
        moves: [0, 2].map(row => ({ from: cell(row + 1, 2), to: cell(row, 3) })),
        reveal: result.rows.map((_, row) => cell(row, 3)),
        note: 'LEAD đưa 19 từ tháng 9 về ô kỳ sau của tháng 8. NV041 nhận NULL vì thiếu dòng sau.', holdMs: 2500 },
      ...filterInPlace(1, result, onlyAugust, 'Câu ngoài giữ ba dòng tháng 8. Hai dòng tháng 9 bị gạch sau khi đã dùng để tính.',
        'Thu hai dòng tháng 9. Ô CongKySau của NV001 tháng 8 vẫn là 19.'),
      { step: 2, left: [onlyAugust], right: [], accepted: [cell(0, 3)],
        note: 'Kết quả có ba dòng tháng 8. NV001 và NV032 đều giữ 19 ở CongKySau.', holdMs: 3000 },
    ],
  };
}
