import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Story, Table } from './story-types.mts';

export default function rowNumber({ steps }: Lesson): Story {
  const [from, where, select, order] = steps;
  const sample = from.rows.filter(([, employee]) => employee === 'NV021' || employee === 'NV004');
  assert.deepEqual(sample.map(row => row[3]), [1, 2, 3, 1]);
  const arranged: Table = {
    title: 'HopDong', scope: `Trích ${sample.length} trong ${rowCount(from)} hợp đồng đạt mốc ngày · đủ 2 mã mẫu`,
    columns: ['MaNV', 'MaHD', 'NgayBatDau'], weights: [0.9, 1.3, 1.3],
    rows: sample.map(([contract, employee, date]) => [employee, contract, date]),
    rowKeys: sample.map(row => String(row[0])),
  };
  const inOrder = (indices: number[]) => ({
    ...arranged, rows: indices.map(i => arranged.rows[i]), rowKeys: indices.map(i => arranged.rowKeys![i]),
  });
  const initial = inOrder([2, 3, 0, 1]);
  const byEmployee = inOrder([2, 0, 1, 3]);
  const grouped = { ...arranged, mergeColumn: 0 };
  const numbered: Table = {
    ...grouped, title: 'XepHopDong', columns: [...grouped.columns, 'SoThuTu'], weights: [0.9, 1.3, 1.3, 0.9],
    rows: grouped.rows.map((row, i) => [...row, sample[i][3]]),
  };
  const winners = numbered.rows.filter(row => row[3] === 1);
  const kept: Table = {
    ...numbered, title: 'XepHopDong · xh', scope: `Trích ${winners.length} trong ${rowCount(where)} dòng có SoThuTu = 1`,
    rows: winners, rowKeys: winners.map(row => String(row[1])),
  };
  const projected: Table = {
    ...kept, scope: `Trích ${winners.length} trong ${rowCount(select)} dòng · 3 cột`, columns: select.columns,
    rows: winners.map(row => row.slice(0, 3)), weights: arranged.weights, mergeColumn: undefined,
  };
  const finalRows = [...projected.rows].sort(([a], [b]) => String(a).localeCompare(String(b)));
  const ordered: Table = {
    ...projected, title: 'Hợp đồng mới nhất theo từng nhân viên',
    scope: `Trích ${winners.length} trong ${rowCount(order)} dòng · 3 cột`,
    rows: finalRows, rowKeys: finalRows.map(row => String(row[1])),
  };

  return {
    layout: 'single', height: 650,
    alt: 'Ba hợp đồng của NV021 được xếp mới trước và nhận số 1, 2, 3. NV004 bắt đầu lại từ 1. Câu ngoài chỉ giữ hai dòng mẫu có số 1, thu cột số thứ tự và xếp theo mã nhân viên.',
    caption: 'Phần trích gồm đủ hợp đồng đạt mốc của NV021 và NV004. CTE đánh số cả 55 hợp đồng. Câu ngoài giữ 46 dòng, mỗi mã có hợp đồng trong phạm vi giữ một dòng.',
    scenes: [
      { step: 0, focus: "WHERE NgayBatDau <= '20261021'", left: [initial], right: [],
        note: 'Mốc ngày đã giữ 55 hợp đồng. Theo dõi đủ hợp đồng của NV021 và NV004.', holdMs: 1750 },
      { step: 0, focus: 'PARTITION BY MaNV', left: [initial], right: [], to: byEmployee, keyColumn: 'MaNV',
        note: 'Đưa hợp đồng cùng MaNV vào một nhóm. Hai nhóm giữ đủ bốn dòng.', holdMs: 1300 },
      { step: 0, focus: 'ORDER BY NgayBatDau DESC, MaHD DESC', left: [byEmployee], right: [], to: grouped,
        note: 'Trong từng mã, ngày mới đứng trước. Nếu bằng ngày, xếp mã hợp đồng giảm dần.', holdMs: 1950 },
      { step: 0, focus: 'ROW_NUMBER()', left: [grouped], right: [], to: numbered,
        note: 'NV021 có số 1, 2, 3. Qua ranh giới sang NV004, bắt đầu lại từ 1.', still: true, holdMs: 2400 },
      { step: 0, left: [numbered], right: [],
        note: 'Câu ngoài đọc 55 dòng đã có SoThuTu từ XepHopDong.', holdMs: 1250 },
      ...filterInPlace(1, numbered, kept, 'Hai dòng mang số 1 đạt. NV021 có hai dòng mang số 2 và 3 bị gạch.',
        'Thu hai dòng bị gạch. HD2024-005 và HD2015-001 giữ nguyên số 1.'),
      { step: 2, left: [kept], right: [], to: projected,
        note: 'Đã dùng SoThuTu để lọc, giờ thu cột này khỏi bảng báo cáo.', holdMs: 1350 },
      { step: 3, left: [projected], right: [], to: ordered, movingRow: 'HD2015-001',
        note: 'ORDER BY ngoài xếp NV004 trước NV021. Báo cáo đầy đủ có 46 dòng.', holdMs: 2850 },
    ],
  };
}
