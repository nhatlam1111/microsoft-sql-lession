import type { FlowCell, FlowStep } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Ref, Scene, Story, Table } from './story-types.mts';

export default function story({ steps }: { query: string; steps: FlowStep[] }): Story {
  const filtered = steps[1].rows;
  // Một đơn trượt trạng thái, một đơn trượt mốc đầu tháng, một đơn trượt cả trạng thái lẫn mốc cuối.
  const rejectedSource = [steps[0].rows[1], steps[0].rows[2], steps[0].rows[3]];
  const source: Table = {
    title: 'DonNghiPhep', scope: 'Trích 12 / 20 đơn · 4 cột',
    columns: steps[0].columns, rows: [...filtered, ...rejectedSource], compactRows: true,
  };
  const passed: Table = {
    title: 'Sau WHERE', scope: '9 đơn đạt · 4 cột',
    columns: steps[1].columns, rows: filtered, compactRows: true,
  };
  const projected = filtered.map(row => [row[0], row[2]]);
  const results = steps[2].columns.map((name, i) => [name, steps[2].rows[0][i]]);
  const caseRows = projected.map(([id, days]) => [id, days, Number(days) >= 2 ? 1 : null, Number(days) >= 2 ? days : '0.0']);
  const input = (countThrough = -1, sumThrough = -1): Table => ({
    title: 'Đơn sau WHERE', scope: 'Đủ 9 đơn · CASE tính cạnh từng đơn',
    columns: ['MaDon', 'CASE cho COUNT', 'SoNgay', 'CASE cho SUM'], weights: [1.4, 2.2, 1.4, 2.2],
    rows: caseRows.map((row, i) => [row[0], i <= countThrough ? row[2] : '', row[1], i <= sumThrough ? row[3] : '']),
    compactRows: true,
  });
  const result = (through: number) => ({
    title: 'Một dòng kết quả', scope: 'Bảy cột trình bày dọc để dễ đọc', columns: ['Giá trị', 'Cột'],
    rows: results.map(([name, value], i) => [i <= through ? value : '', name] as FlowCell[]), weights: [1, 3],
  });
  const allDays = projected.map((_, i) => ['left', 0, i, 2] as Ref);
  const allRows = projected.map((_, i) => ['left', 0, i] as Ref);
  const passing = caseRows.flatMap((row, i) => row[2] === 1 ? [i] : []);
  const failing = caseRows.flatMap((row, i) => row[2] === null ? [i] : []);
  const expressions = ['COUNT(*)', 'SUM(SoNgay)', 'CAST(AVG(SoNgay) AS decimal(10,2))', 'MIN(SoNgay)', 'MAX(SoNgay)'];
  const notes = ['Đếm cả 9 đơn: SoDon = 9.', 'Cộng 9 giá trị SoNgay: 16.0 ngày.', 'AVG tính 16.0 ÷ 9 ≈ 1.777…; CAST làm tròn thành 1.78.', 'So 9 giá trị: nhỏ nhất là 1.0.', 'So 9 giá trị: lớn nhất là 3.0.'];
  const countFocus = 'COUNT(CASE WHEN SoNgay >= 2 THEN 1 END)';
  const sumFocus = 'SUM(CASE WHEN SoNgay >= 2 THEN SoNgay ELSE 0 END)';
  return {
    layout: 'aggregate',
    height: 760,
    alt: 'Chín đơn đã duyệt bắt đầu tháng 9 được tổng hợp thành một dòng bảy chỉ tiêu; CASE phân biệt đơn từ hai ngày.',
    caption: 'FROM trích 12 trong 20 đơn: chín đơn đạt và ba đơn bị loại. SELECT dùng đủ 9 đơn. Hai cột CASE là giá trị trung gian để minh họa, không có trong kết quả. Bảng kết quả xoay dọc chỉ để dễ đọc.',
    scenes: [
      { step: 0, note: 'Trích 12 đơn: 9 đơn sẽ đạt và 3 đơn sẽ bị loại.', left: [source], right: [], holdMs: 1500 },
      ...filterInPlace(1, source, passed, 'Loại DP010 (Từ chối), DP018 (bắt đầu 31/08), DP008 (Chờ duyệt, tháng 10).',
        'Thu ba dòng trượt. Chín đơn đạt giữ nguyên thứ tự và bốn cột.'),
      { step: 2, focus: 'SELECT COUNT(*)', note: 'Giữ MaDon và SoNgay cho phép tính. Mở hai cột CASE trên từng đơn.',
        left: [passed], right: [result(-1)], to: input(), holdMs: 1600 },
      ...expressions.map<Scene>((focus, i) => ({
        step: 2, focus, note: notes[i], left: [input()], right: [result(i)],
        aggregates: [{ keyword: ['COUNT(*)', 'SUM', 'AVG', 'MIN', 'MAX'][i], from: i === 0 ? allRows : allDays, to: ['right', 0, i, 0] }],
        reveal: [['right', 0, i, 0]], holdMs: i === 2 ? 2500 : 1500, still: i === 2,
      })),
      { step: 2, focus: countFocus, note: 'DP001: 2.0 đạt ngưỡng, CASE trả 1.', left: [input(0)], right: [result(4)], moves: [{ from: ['left', 0, 0, 2], to: ['left', 0, 0, 1] }], holdMs: 1800 },
      { step: 2, focus: countFocus, note: 'DP002: 1.0 dưới ngưỡng, không có ELSE nên CASE trả NULL.', left: [input(1)], right: [result(4)], moves: [{ from: ['left', 0, 1, 2], to: ['left', 0, 1, 1] }], holdMs: 2200 },
      { step: 2, focus: countFocus, note: 'Xét tiếp 7 đơn: đủ 5 giá trị 1 và 4 NULL.', left: [input(8)], right: [result(4)], reveal: Array.from({ length: 7 }, (_, i) => ['left', 0, i + 2, 1] as Ref), holdMs: 2300 },
      { step: 2, focus: countFocus, note: 'COUNT bỏ 4 NULL, đếm 5 giá trị 1.', left: [input(8)], right: [result(5)], marks: passing.map<Ref>(i => ['left', 0, i, 1]), rejected: failing.map<Ref>(i => ['left', 0, i, 1]), aggregates: [{ keyword: 'COUNT', from: caseRows.map<Ref>((_, i) => ['left', 0, i, 1]), to: ['right', 0, 5, 0] }], reveal: [['right', 0, 5, 0]], holdMs: 2500, still: true },
      { step: 2, focus: sumFocus, note: 'DP001 đạt ngưỡng: CASE lấy 2.0 ngày.', left: [input(8, 0)], right: [result(5)], moves: [{ from: ['left', 0, 0, 2], to: ['left', 0, 0, 3] }], holdMs: 1800 },
      { step: 2, focus: sumFocus, note: 'DP002 dưới ngưỡng: ELSE 0 làm CASE trả 0.0.', left: [input(8, 1)], right: [result(5)], moves: [{ from: ['left', 0, 1, 2], to: ['left', 0, 1, 3] }], holdMs: 2200 },
      { step: 2, focus: sumFocus, note: 'Xét tiếp 7 đơn: đủ 9 giá trị để cộng.', left: [input(8, 8)], right: [result(5)], reveal: Array.from({ length: 7 }, (_, i) => ['left', 0, i + 2, 3] as Ref), holdMs: 2300 },
      { step: 2, focus: sumFocus, note: 'SUM cộng cả 9 giá trị: 4 × 0.0 + 3 × 2.0 + 2 × 3.0 = 12.0.', left: [input(8, 8)], right: [result(6)], aggregates: [{ keyword: 'SUM', from: caseRows.map<Ref>((_, i) => ['left', 0, i, 3]), to: ['right', 0, 6, 0] }], reveal: [['right', 0, 6, 0]], holdMs: 3800 },
    ],
  };
}
