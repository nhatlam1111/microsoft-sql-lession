import type { FlowCell, FlowStep } from '../../../src/lib/run-flow.ts';
import type { Ref, Scene, Story } from './story-types.mts';

export default function story({ steps }: { query: string; steps: FlowStep[] }): Story {
  const source = steps[0].rows;
  const filtered = steps[1].rows;
  const projected = filtered.map(row => [row[0], row[2]]);
  const results = steps[2].columns.map((name, i) => [name, steps[2].rows[0][i]]);
  const input = { title: 'Đơn sau WHERE', scope: 'Đủ 9 đơn · trích 2 cột', columns: ['MaDon', 'SoNgay'], rows: projected };
  const result = (through: number) => ({
    title: 'Một dòng kết quả', scope: 'Bảy cột trình bày dọc để dễ đọc', columns: ['Cột', 'Giá trị'],
    rows: results.map(([name, value], i) => [name, i <= through ? value : ''] as FlowCell[]), weights: [3, 1],
  });
  const caseRows = projected.map(([id, days]) => [id, days, Number(days) >= 2 ? 1 : null, Number(days) >= 2 ? days : '0.0']);
  const caseTable = (column: 2 | 3) => ({
    title: 'Giá trị CASE của 9 đơn', scope: column === 2 ? 'COUNT đếm giá trị khác NULL' : 'SUM cộng cả 9 giá trị',
    columns: ['MaDon', 'SoNgay', column === 2 ? 'CASE COUNT' : 'CASE SUM'],
    rows: caseRows.map(row => [row[0], row[1], row[column]]),
  });
  const caseRefs = (side: 'left' | 'right', column: number): Ref[] => caseRows.map((_, i) => [side, 0, i, column]);
  const passing = caseRows.flatMap((row, i) => row[2] === 1 ? [i] : []);
  const failing = caseRows.flatMap((row, i) => row[2] === null ? [i] : []);
  const allDays = projected.map((_, i) => ['left', 0, i, 1] as ['left', number, number, number]);
  const allRows = projected.map((_, i) => ['left', 0, i] as ['left', number, number]);
  const expressions = ['COUNT(*)', 'SUM(SoNgay)', 'CAST(AVG(SoNgay) AS decimal(10,2))', 'MIN(SoNgay)', 'MAX(SoNgay)'];
  const notes = ['Đếm cả 9 đơn: SoDon = 9.', 'Cộng 9 giá trị SoNgay: 16.0 ngày.', 'AVG tính 16.0 ÷ 9 ≈ 1.777…; CAST đưa về 1.78.', 'So 9 giá trị: nhỏ nhất là 1.0.', 'So 9 giá trị: lớn nhất là 3.0.'];
  return {
    alt: 'Chín đơn đã duyệt bắt đầu tháng 9 được tổng hợp thành một dòng bảy chỉ tiêu; CASE phân biệt đơn từ hai ngày.',
    caption: 'FROM trích 5 trong 20 đơn; WHERE giữ 9 đơn. SELECT dùng đủ 9 đơn; bảng kết quả xoay dọc chỉ để dễ đọc.',
    scenes: [
      { step: 0, note: 'FROM chọn bảng nguồn: trích 5 trong 20 đơn.', left: [{ title: 'DonNghiPhep', scope: 'Trích 5 / 20 đơn', columns: steps[0].columns, rows: source }], right: [] },
      { step: 1, note: 'DP001 đạt; 8 đơn còn lại lấy từ đủ kết quả WHERE.', left: [{ title: 'Trích nguồn', scope: '5 / 20 đơn', columns: steps[0].columns, rows: source }], right: [{ title: 'Sau WHERE', scope: 'Đủ 9 đơn · trích 2 cột', columns: ['MaDon', 'SoNgay'], rows: projected }], marks: [['left', 0, 0]], rejected: [1, 2, 3, 4].map(i => ['left', 0, i]), moves: [{ from: ['left', 0, 0, 0], to: ['right', 0, 0, 0] }, { from: ['left', 0, 0, 2], to: ['right', 0, 0, 1] }], holdMs: 1200 },
      ...expressions.map<Scene>((focus, i) => ({
        step: 2, focus, note: notes[i], left: [input], right: [result(i)], marks: i === 0 ? allRows : allDays,
        links: (i === 0 ? allRows : allDays).map(ref => [ref, ['right', 0, i, 1]]), reveal: [['right', 0, i, 1]], holdMs: 1400,
      })),
      { step: 2, focus: 'COUNT(CASE WHEN SoNgay >= 2 THEN 1 END)', note: 'Xét cả 9 đơn. Đơn đạt nhận 1, đơn dưới ngưỡng nhận NULL.', left: [input], right: [caseTable(2)], marks: allDays, links: caseRows.map<[Ref, Ref]>((_, i) => [['left', 0, i, 1], ['right', 0, i]]), reveal: caseRefs('right', 2), holdMs: 2500 },
      { step: 2, focus: 'COUNT(CASE WHEN SoNgay >= 2 THEN 1 END)', note: 'COUNT bỏ 4 NULL, đếm 5 giá trị 1.', left: [caseTable(2)], right: [result(5)], marks: passing.map<Ref>(i => ['left', 0, i, 2]), rejected: failing.map<Ref>(i => ['left', 0, i, 2]), links: passing.map<[Ref, Ref]>(i => [['left', 0, i, 2], ['right', 0, 5, 1]]), reveal: [['right', 0, 5, 1]], holdMs: 1800 },
      { step: 2, focus: 'SUM(CASE WHEN SoNgay >= 2 THEN SoNgay ELSE 0 END)', note: 'Xét cả 9 đơn. Đơn đạt góp SoNgay, đơn dưới ngưỡng góp 0.0.', left: [input], right: [caseTable(3)], marks: allDays, links: caseRows.map<[Ref, Ref]>((_, i) => [['left', 0, i, 1], ['right', 0, i]]), reveal: caseRefs('right', 2), holdMs: 2500 },
      { step: 2, focus: 'SUM(CASE WHEN SoNgay >= 2 THEN SoNgay ELSE 0 END)', note: '4 × 0.0 + 3 × 2.0 + 2 × 3.0 = 12.0 ngày.', left: [caseTable(3)], right: [result(6)], marks: caseRefs('left', 2), links: caseRows.map<[Ref, Ref]>((_, i) => [['left', 0, i, 2], ['right', 0, 6, 1]]), reveal: [['right', 0, 6, 1]], holdMs: 2500 },
    ],
  };
}
