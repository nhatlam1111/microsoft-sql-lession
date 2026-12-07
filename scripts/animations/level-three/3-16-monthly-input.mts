import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import type { Lesson, Story, Table } from './story-types.mts';

// Second half of the live source projection, after the ten rows in the HTML step.
const remainingOrders = [
  ['DP016', '2026-09-14', 1], ['DP002', '2026-09-15', 1], ['DP013', '2026-09-16', 3],
  ['DP003', '2026-09-21', 3], ['DP014', '2026-09-25', 1], ['DP010', '2026-09-28', 3],
  ['DP008', '2026-10-12', 2], ['DP020', '2026-10-19', 3], ['DP009', '2026-10-20', 1], ['DP015', '2026-10-26', 5],
];

export default function monthlyInput({ steps }: Lesson): Story {
  const [from, where, group, select, order] = steps;
  const source: Table = {
    title: 'DonNghiPhep', scope: `Đủ ${rowCount(from)} đơn đang lưu · 3 cột dữ liệu`,
    columns: from.columns, rows: [...from.rows, ...remainingOrders], compactRows: true, weights: [1, 1.4, 1],
  };
  const passed: Table = { ...source, title: 'Sau WHERE', scope: `Đủ ${rowCount(where)} đơn từ tháng 8 đến hết tháng 10` };
  assert.deepEqual(where.rows, from.rows);
  assert.equal(source.rows.length, rowCount(where));
  assert(source.rows.every(([, start]) => String(start) >= '2026-08-01' && String(start) < '2026-11-01'));
  const [monthColumn, totalColumn] = group.columns;
  const months = group.rows.map(([month, total]) => {
    const memberRows = passed.rows.filter(([, start]) => String(start).slice(0, 7) === String(month).slice(0, 7));
    assert.equal(memberRows.reduce((sum, [, , days]) => sum + Number(days), 0), total);
    return { month: String(month), total, rows: memberRows.map(row => [month, ...row]) };
  });
  const monthlyRows = months.flatMap(month => month.rows);
  assert.equal(monthlyRows.length, source.rows.length);
  const keysFirst: Table = {
    ...passed, title: 'Khóa tháng của ngày bắt đầu', scope: 'Đủ 20 đơn · Thang là ngày cuối tháng của TuNgay',
    columns: [monthColumn, ...passed.columns], weights: [1.4, 1, 1.4, 1],
    rows: monthlyRows, rowKeys: monthlyRows.map(([, key]) => String(key)),
  };
  const grouped = { ...keysFirst, title: 'Các đơn cùng tháng', mergeColumn: 0 };
  const summing: Table = {
    ...grouped, columns: [...grouped.columns, 'SUM(SoNgay)'], columnKeys: [...grouped.columns, totalColumn],
    weights: [...grouped.weights!, 1.25], rows: grouped.rows.map(row => [...row, '']),
  };
  const monthKeys = months.map(({ month }) => month);
  const subtotalRows = months.flatMap(({ month, total, rows }) => [...rows.map(row => [...row, '']), [month, '', '', '', total]]);
  const subtotal: Table = { ...summing, title: 'Tổng dưới các đơn cùng tháng', totals: monthKeys,
    scope: '20 đơn và ba dòng tổng · Chỉ các dòng đơn góp vào SUM',
    rows: subtotalRows, rowKeys: subtotalRows.map(([month, key]) => String(key || month)) };
  const compact: Table = {
    title: 'TongTheoThang', scope: 'Đủ 3 dòng · mỗi tháng một dòng tổng', columns: [monthColumn, summing.columns.at(-1)!],
    columnKeys: group.columns, rows: group.rows, rowKeys: monthKeys, weights: [1.4, 1.25], totals: monthKeys,
  };
  const aliased = { ...compact, columns: group.columns };
  const selected = { ...aliased, columns: select.columns, rows: select.rows };
  const final = { ...selected, title: 'Bảng tổng ngày trên đơn theo tháng', columns: order.columns, rows: order.rows };
  assert.deepEqual(final.rows, group.rows);
  const augustKeys = months[0].rows.map(([, key]) => String(key));

  return {
    layout: 'single', height: 1040,
    alt: 'Hai mươi đơn qua khoảng ngày. Tháng 8 có các số 2, 2, 5, 2, 3 cộng thành 14. Các nhóm tháng 9 và 10 cho 20 và 11. TongTheoThang giữ đúng ba dòng tổng tháng.',
    caption: 'Tất cả 20 đơn mẫu nằm trong phạm vi, ở mọi trạng thái. Mỗi đơn góp nguyên SoNgay vào tháng của TuNgay. Bảng cuối có ba dòng theo tháng 8, 9, 10.',
    scenes: [
      { step: 0, left: [source], right: [], note: 'Đọc MaDon, TuNgay và SoNgay trên 20 đơn đang lưu.', holdMs: 1850 },
      { step: 1, left: [source], right: [], to: passed, keptRows: source.rows.map(([key]) => String(key)),
        note: 'Cả 20 đơn đều bắt đầu từ 01/08 đến trước 01/11/2026. Giữ mọi trạng thái.', holdMs: 1850 },
      { step: 2, focus: 'EOMONTH(TuNgay)', left: [passed], right: [], to: keysFirst, keyColumn: monthColumn,
        note: 'Mở khóa Thang từ ngày cuối tháng của TuNgay. DP018 bắt đầu 31/08 nên thuộc tháng 8.', holdMs: 1800 },
      { step: 2, left: [keysFirst], right: [], to: grouped, keyColumn: monthColumn,
        note: 'Gộp dọc các ô Thang giống nhau để thấy ba nhóm. Mỗi đơn vẫn có một dòng.', holdMs: 1550 },
      { step: 2, focus: 'SUM(SoNgay)', left: [grouped], right: [], to: summing, countedRows: augustKeys,
        note: 'Xét đủ năm đơn tháng 8. DP018 góp nguyên 3 ngày vào nhóm này.', holdMs: 1350 },
      { step: 2, focus: 'SUM(SoNgay)', left: [summing], right: [], to: subtotal, countedRows: augustKeys,
        note: 'Chèn tổng dưới từng nhóm. Tháng 8 có 2 + 2 + 5 + 2 + 3 = 14. Hai tháng sau có 20 và 11.', holdMs: 2800, still: true },
      { step: 2, left: [subtotal], right: [], to: compact,
        note: 'Thu các dòng đơn, giữ một dòng tổng cho mỗi tháng trong TongTheoThang.', holdMs: 1700 },
      { step: 2, focus: 'AS [TongNgay]', left: [compact], right: [], to: aliased,
        note: 'Đặt bí danh TongNgay cho tổng. Ba khóa tháng và ba số tổng giữ nguyên.', holdMs: 1400 },
      { step: 3, left: [aliased], right: [], to: selected,
        note: 'SELECT ngoài lấy đúng hai cột Thang và TongNgay từ TongTheoThang.', holdMs: 1250 },
      { step: 4, left: [selected], right: [], to: final, keyColumn: monthColumn,
        note: 'Xếp tháng 8, 9, 10 với tổng 14, 20, 11. Đây là ba tổng tháng dùng ở câu tiếp theo.', holdMs: 2900 },
    ],
  };
}
