import assert from 'node:assert/strict';
import type { FlowStep } from '../../../src/lib/run-flow.ts';
import type { TableFlowStory } from '../table-flow-story.mts';
import { calculation, filter, fromBeat, orderBeats, stepTable } from './table-story.mts';

export function ratioStory(query: string, steps: FlowStep[]): TableFlowStory {
  assert.deepEqual(steps.map(step => step.clause), ['FROM', 'WHERE', 'SELECT', 'ORDER BY']);
  const [from, where, select, order] = steps;
  const source = stepTable(from);
  const scope = filter(where, source, ['KyLuong', 'MaNV'],
    'Giữ NV001, NV004 và NV005 của kỳ 2026-09.',
    'Ba dòng của kỳ 2026-09 còn lại với số ngày công thực tế.');
  const { filtered } = scope;
  assert.deepEqual(scope.kept.toSorted(), ['NV001', 'NV004', 'NV005']);
  assert(filtered.rows.every(row => row[filtered.columns.indexOf('KyLuong')] === '2026-09'));
  const computed = calculation(query, filtered, select, { CongChuan: '20', ChenhLech: 'Phép trừ', TyLePhanTram: 'ROUND' });
  const columns = ['NgayCongThucTe', 'CongChuan', 'ChenhLech', 'TyLePhanTram'];
  const actual = (employee: string) => {
    const row = computed.target.rows[computed.target.keys.indexOf(employee)];
    return columns.map(column => row[computed.target.columns.indexOf(column)]);
  };
  assert.deepEqual(actual('NV001'), [19, 20, -1, 95]);
  assert.deepEqual(actual('NV004'), [20, 20, 0, 100]);
  assert.deepEqual(actual('NV005'), [18, 20, -2, 90]);
  computed.reveal('CongChuan', 'AS [CongChuan]',
    'Ví dụ dùng một mức 20 công chuẩn cho cả ba dòng.', ['NgayCongThucTe']);
  computed.reveal('ChenhLech', 'AS [ChenhLech]',
    'Lấy công thực tế trừ 20. NV001 có 19 − 20 = −1 công.', ['NgayCongThucTe', 'CongChuan']);
  computed.reveal('TyLePhanTram', 'ROUND(',
    'NV001 có 100,0 × 19 ÷ 20 = 95%. NULLIF giữ mẫu số 20.', ['NgayCongThucTe', 'CongChuan'], ['NV001']);
  computed.reveal('TyLePhanTram', 'ROUND(',
    'NV004 đạt 100%. NV005 đạt 90%. ROUND làm tròn đến hai chữ số thập phân.', ['NgayCongThucTe', 'CongChuan']);
  const { beats, target } = computed.finish(2, 'Ba dòng có công chuẩn, chênh lệch công và tỷ lệ phần trăm. NV001 có −1 công và 95%.');
  return {
    query,
    height: 640,
    sqlFontSize: 18,
    widths: { MaNV: 0.75, KyLuong: 0.9, NgayCongThucTe: 1.5, CongChuan: 1, ChenhLech: 1, TyLePhanTram: 1.35 },
    caption: 'Trích bảng lương để theo dõi ba nhân viên kỳ 2026-09 với 20 công chuẩn.',
    alt: 'WHERE giữ ba mã trong kỳ 2026-09. Trên dòng NV001, 19 ngày công so với 20 công chuẩn cho chênh lệch −1 công và tỷ lệ 95%.',
    timings: [
      fromBeat(from, source, 'Đọc mã nhân viên, kỳ lương và công thực tế trong BangLuong.',
        'Phần trích đầu vào gồm ba mã cần tính cùng hồ sơ bị loại.'),
      ...scope.beats,
      ...beats,
      ...orderBeats(order, target, 3, 'Xếp theo MaNV khi trình bày kết quả.', ['MaNV'],
        'Kết quả theo thứ tự NV001, NV004 và NV005. Tỷ lệ lần lượt là 95%, 100% và 90%.'),
    ],
  };
}
