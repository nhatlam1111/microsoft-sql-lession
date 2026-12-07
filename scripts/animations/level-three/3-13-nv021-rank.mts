import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Story, Table } from './story-types.mts';

export default function rankOneEmployee({ steps }: Lesson): Story {
  const [cte, where] = steps;
  const rows = cte.rows.filter(([, employee]) => employee === 'NV021' || employee === 'NV004');
  const numbered: Table = {
    title: 'XepHopDong', scope: `Trích ${rows.length} trong ${rowCount(cte)} hợp đồng · đủ 2 mã mẫu`,
    columns: where.columns, weights: [0.9, 1.3, 1.3, 0.9], mergeColumn: 0,
    rows: rows.map(([contract, employee, date, number]) => [employee, contract, date, number]),
    rowKeys: rows.map(([contract]) => String(contract)),
  };
  const base: Table = {
    ...numbered, title: 'Hợp đồng theo từng mã', columns: numbered.columns.slice(0, 3), weights: numbered.weights?.slice(0, 3),
    rows: numbered.rows.map(row => row.slice(0, 3)),
  };
  const kept: Table = {
    ...numbered, title: 'Hợp đồng của NV021', scope: `Đủ ${rowCount(where)} hợp đồng của NV021 · 4 cột`,
    rows: where.rows, rowKeys: where.rows.map(([, contract]) => String(contract)), mergeColumn: undefined,
  };
  assert.deepEqual(numbered.rows.filter(([employee]) => employee === 'NV021'), kept.rows);

  return {
    layout: 'single', height: 650,
    alt: 'Câu ngoài giữ đủ ba hợp đồng của NV021: HD2024-005, HD2021-002, HD2021-001, lần lượt mang số 1, 2 và 3.',
    caption: 'Minh họa trích đủ hợp đồng của NV021 và NV004 trong 55 hợp đồng đã đánh số. Câu ngoài lọc mã để hiện cả ba số thứ tự của NV021.',
    scenes: [
      { step: 0, focus: 'PARTITION BY MaNV', left: [base], right: [],
        note: 'Đọc đủ ba hợp đồng của NV021 và một hợp đồng của NV004.', holdMs: 1500 },
      { step: 0, focus: 'ROW_NUMBER()', left: [base], right: [], to: numbered,
        note: 'Gán ba số 1, 2, 3 cho NV021 theo ngày giảm dần. NV004 nhận số 1.', holdMs: 2100 },
      ...filterInPlace(1, numbered, kept, 'Giữ cả ba dòng NV021. NV004 bị gạch vì sai MaNV.',
        'Thu dòng NV004, giữ ba số thứ tự đã tính của NV021.'),
      { step: 2, left: [kept], right: [], keyColumn: 'SoThuTu',
        note: 'NV021 có ba dòng theo số 1, 2, 3. HD2024-005 là dòng mới nhất trong phạm vi.', holdMs: 3000 },
    ],
  };
}
