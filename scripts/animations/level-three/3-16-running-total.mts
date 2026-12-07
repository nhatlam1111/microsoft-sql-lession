import assert from 'node:assert/strict';
import type { Lesson, Ref, Scene, Story, Table } from './story-types.mts';

const frame = 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW';
const lag = 'LAG(TongNgay) OVER (ORDER BY Thang)';
const difference = 'ss.TongNgay - ss.KyTruoc AS [ChenhLech]';
const cell = (row: number, col: number): Ref => ['left', 0, row, col];

export default function runningTotal({ steps }: Lesson): Story {
  const [monthly, compare, from, select, order] = steps;
  const base: Table = {
    title: 'TongTheoThang', scope: 'Đủ 3 dòng đầu vào · chỉ có khóa tháng và tổng tháng',
    columns: monthly.columns, rows: monthly.rows, weights: [1.4, 1.12],
  };
  const weights = [...base.weights!, 1.02, 1.07, 1.17];
  const finalRows = order.rows;
  const totals = monthly.rows.map(([, days]) => Number(days));
  assert.deepEqual(compare.rows, monthly.rows.map(([month, days], row) => [month, days,
    totals.slice(0, row + 1).reduce((sum, days) => sum + days, 0), totals[row - 1] ?? null]));
  assert.deepEqual(from.rows, compare.rows);
  assert.deepEqual(select.rows, finalRows);
  assert.deepEqual(finalRows, compare.rows.map(row =>
    [...row, row[3] === null ? null : Number(row[1]) - Number(row[3])]));

  const state = (columns: number, accumulated: number, previous: number, changed: number): Table => ({
    ...base, title: 'SoSanh', scope: 'Đủ 3 dòng · một dòng mỗi tháng',
    columns: order.columns.slice(0, columns), weights: weights.slice(0, columns),
    rows: finalRows.map((row, index) => row.slice(0, columns).map((value, col) =>
      col < 2 || index < [accumulated, previous, changed][col - 2] ? value : '')),
  });
  const frameNotes = [
    'Dòng hiện tại là tháng 8. Hai biên trùng nhau, khung chỉ có 14.',
    'Dòng hiện tại là tháng 9. Biên đầu vẫn ở tháng 8, khung cộng 14 + 20 = 34.',
    'Dòng hiện tại là tháng 10. Khung mở thêm tháng 10, cộng 14 + 20 + 11 = 45.',
  ];
  const frameScenes = frameNotes.map((note, row): Scene => ({
    step: 1, focus: frame, note, left: [state(3, row + 1, 0, 0)], right: [],
    accepted: totals.slice(0, row + 1).map((_, index) => cell(index, 1)), marks: [cell(row, 0)],
    move: { from: cell(row, 1), to: cell(row, 2), text: String(compare.rows[row][2]) },
    leadMs: 550, holdMs: 2250, still: true,
  }));
  const offsetNotes = [
    'Tháng 8 đứng đầu. Không có dòng trước nên KyTruoc là NULL.',
    'Tháng 9 đọc TongNgay = 14 của dòng tháng 8, ngay phía trên.',
    'Tháng 10 đọc TongNgay = 20 của dòng tháng 9, ngay phía trên.',
  ];
  const offsetScenes = offsetNotes.map((note, row): Scene => ({
    step: 1, focus: lag, note, left: [state(4, 3, row + 1, 0)], right: [],
    marks: [cell(row, 0)], reveal: [cell(row, 3)],
    ...(row > 0 ? { move: { from: cell(row - 1, 1), to: cell(row, 3) },
      links: [[cell(row - 1, 1), cell(row, 3)]] } : {}),
    leadMs: 550, holdMs: 2050, still: true,
  }));
  const compared = state(4, 3, 3, 0);
  const outside = { ...compared, title: 'SoSanh AS ss', scope: 'Câu ngoài đọc đủ 3 dòng với 4 cột từ SoSanh' };
  const outsideState = (limit: number): Table => ({ ...state(5, 3, 3, limit), title: 'SELECT ngoài', scope: 'Đủ 3 dòng · thêm cột ChenhLech' });
  const changed = outsideState(3);
  const ordered = { ...changed, title: 'Báo cáo tổng ngày trên đơn theo tháng', scope: 'Đủ 3 dòng theo thứ tự tháng · 5 cột' };

  return {
    layout: 'single', height: 740,
    alt: 'TongTheoThang có 14, 20, 11. Tại SoSanh, khung mở rộng từ một đến ba dòng cho lũy kế 14, 34, 45. LAG lấy NULL, 14, 20. SELECT ngoài trả chênh lệch NULL, 6, -9.',
    caption: 'Ba tháng liên tiếp trong ví dụ chính. Theo các ô TongNgay góp vào khung, rồi theo giá trị ở dòng trước sang KyTruoc. Câu ngoài trừ và giữ đủ ba tháng.',
    scenes: [
      { step: 0, left: [base], right: [], note: 'TongTheoThang gom 20 đơn thành ba dòng có tổng 14, 20 và 11.', holdMs: 2300 },
      { step: 1, focus: 'ORDER BY Thang', left: [base], right: [],
        note: 'SoSanh đọc nguyên ba dòng. Thứ tự trong OVER dùng để xác định dòng trước và khung cộng.', holdMs: 1950 },
      { step: 1, focus: 'SUM(TongNgay) OVER (', left: [base], right: [], to: state(3, 0, 0, 0),
        note: 'Mở cột LuyKe cạnh TongNgay. Ba ô vẫn trống trước khi lần khung tính.', holdMs: 1400 },
      ...frameScenes,
      { step: 1, focus: lag, left: [state(3, 3, 0, 0)], right: [], to: state(4, 3, 0, 0),
        note: 'Mở cột KyTruoc. LAG đọc TongNgay của dòng trước theo Thang.', holdMs: 1400 },
      ...offsetScenes,
      { step: 1, left: [compared], right: [],
        note: 'SoSanh bàn giao Thang, TongNgay, LuyKe và KyTruoc trên đủ ba dòng.', holdMs: 1450 },
      { step: 2, left: [compared], right: [], to: outside,
        note: 'Câu ngoài đọc SoSanh dưới bí danh ss. Cả bốn cột đi tiếp.', holdMs: 1550 },
      { step: 3, focus: difference, left: [outside], right: [], to: outsideState(0),
        note: 'Mở ChenhLech. Trừ TongNgay và KyTruoc trên cùng dòng.', holdMs: 1300 },
      { step: 3, focus: difference, left: [outsideState(2)], right: [],
        accepted: [cell(0, 1), cell(0, 3), cell(1, 1), cell(1, 3)], reveal: [cell(0, 4), cell(1, 4)],
        note: 'Tháng 8 trừ với NULL vẫn ra NULL. Tháng 9 lấy 20 − 14 = 6.', leadMs: 800, holdMs: 2200, still: true },
      { step: 3, focus: difference, left: [changed], right: [], accepted: [cell(2, 1), cell(2, 3)],
        links: [[cell(2, 1), cell(2, 4)], [cell(2, 3), cell(2, 4)]], reveal: [cell(2, 4)],
        note: 'Tháng 10 lấy 11 − 20 = −9. Chênh lệch âm vì tháng 10 có tổng thấp hơn tháng 9.', holdMs: 2350 },
      { step: 4, left: [changed], right: [], to: ordered, keyColumn: 'Thang',
        note: 'ORDER BY ngoài trình bày tháng 8, 9, 10. Bảng cuối giữ đủ năm cột và ba dòng.', holdMs: 2900 },
    ],
  };
}
