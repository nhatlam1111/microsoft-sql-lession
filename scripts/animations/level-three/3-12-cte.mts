import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Story, Table } from './story-types.mts';

export default function cte({ steps }: Lesson): Story {
  const [orders, totals, outer, where, , order] = steps;
  const expression = 'SUM(SoNgay)';
  const kinds = ['Nghỉ ốm', 'Việc riêng', 'Phép năm'];
  const groups = kinds.map(kind => {
    const members = orders.rows.filter(([, name]) => name === kind).map(([id, name, days]) => [name, id, days]);
    const total = totals.rows.find(([name]) => name === kind);
    assert(total && members.reduce((sum, row) => sum + Number(row[2]), 0) === total[1], kind);
    return { kind, members, total };
  });
  const approved: Table = {
    title: 'DonDaDuyetThang9', scope: `Đủ ${rowCount(orders)} đơn đã duyệt bắt đầu trong tháng 9 · 3 cột`,
    columns: orders.columns, weights: [1, 1.3, 1], rows: orders.rows, compactRows: true,
  };
  const keysFirst: Table = {
    ...approved, columns: ['LoaiNghi', 'MaDon', 'SoNgay'], weights: [1.3, 1, 1],
    rows: orders.rows.map(([id, name, days]) => [name, id, days]),
    rowKeys: orders.rows.map(row => String(row[0])),
  };
  const arranged: Table = {
    ...keysFirst, rows: groups.flatMap(group => group.members),
    rowKeys: groups.flatMap(group => group.members.map(row => String(row[1]))),
  };
  const grouped: Table = { ...arranged, mergeColumn: 0 };
  const summing: Table = {
    ...grouped, title: 'Đang tính TongTheoLoai', scope: '9 đơn từ DonDaDuyetThang9 · thêm cột minh họa SUM',
    columns: [...grouped.columns, expression], weights: [1.3, 1, 1, 1.2],
    columnKeys: [...grouped.columns, totals.columns[1]],
    rows: grouped.rows.map(row => [...row, '']),
  };
  const subtotals: Table = {
    ...summing, totals: kinds,
    rows: groups.flatMap(({ kind, members, total }) => [...members.map(row => [...row, '']), [kind, '', '', total[1]]]),
    rowKeys: groups.flatMap(({ kind, members }) => [...members.map(row => String(row[1])), kind]),
  };
  const compact: Table = {
    title: 'TongTheoLoai', scope: `Đủ ${rowCount(totals)} loại nghỉ · một dòng mỗi loại`,
    columns: ['LoaiNghi', expression], columnKeys: totals.columns, weights: [1.3, 1.2], totals: kinds, compactRows: true,
    rows: groups.map(group => group.total),
  };
  const aliased: Table = { ...compact, columns: totals.columns };
  const source: Table = { ...aliased, title: 'TongTheoLoai · tl', columns: outer.columns, columnKeys: undefined, totals: undefined };
  const passed: Table = {
    ...source, scope: `Đủ ${rowCount(where)} loại có tổng từ 5 ngày · 2 cột`,
    rows: source.rows.filter(([kind]) => where.rows.some(row => row[0] === kind)),
  };
  const ordered: Table = { ...passed, title: 'Báo cáo đã sắp xếp', rows: order.rows };
  const sickLeaveOrders = groups[0].members.map(row => String(row[1]));

  return {
    layout: 'single', height: 862,
    alt: 'Chín đơn của DonDaDuyetThang9 được gom thành ba nhóm trong TongTheoLoai. Ba đơn Nghỉ ốm có 1, 2 và 2 ngày cộng được đúng 5. Câu ngoài giữ Phép năm 9 ngày và Nghỉ ốm 5 ngày.',
    caption: 'Kết quả logic của hai CTE cho các đơn đã duyệt bắt đầu trong tháng 9/2026. Minh họa đi từ đủ 9 đơn qua 3 loại nghỉ đến 2 loại đạt ngưỡng.',
    scenes: [
      { step: 0, left: [approved], right: [],
        note: 'DonDaDuyetThang9 xuất 9 đơn, mỗi đơn có MaDon, LoaiNghi và SoNgay.', holdMs: 2600 },
      { step: 1, focus: 'FROM DonDaDuyetThang9', left: [approved], right: [],
        note: 'TongTheoLoai đọc lại đủ 9 đơn theo đúng các cột vừa xuất.', holdMs: 1150 },
      { step: 1, focus: 'GROUP BY LoaiNghi', left: [approved], right: [], to: keysFirst, keyColumn: 'LoaiNghi',
        note: 'Đưa loại nghỉ sang trái. Mỗi mã đơn vẫn đi cùng số ngày.', holdMs: 1050 },
      { step: 1, focus: 'GROUP BY LoaiNghi', left: [keysFirst], right: [], to: arranged, keyColumn: 'LoaiNghi',
        note: 'Gom các đơn cùng loại về cạnh nhau, vẫn đủ 9 đơn.', holdMs: 1150 },
      { step: 1, focus: 'GROUP BY LoaiNghi', left: [arranged], right: [], to: grouped, keyColumn: 'LoaiNghi',
        note: 'Gộp dọc ô LoaiNghi. Các mã đơn và SoNgay vẫn đọc được.', holdMs: 1350 },
      { step: 1, focus: expression, left: [grouped], right: [], to: summing, countedRows: sickLeaveOrders,
        note: 'Ba đơn Nghỉ ốm đóng góp 1, 2 và 2 ngày.', holdMs: 1200 },
      { step: 1, focus: expression, left: [summing], right: [], to: subtotals, countedRows: sickLeaveOrders,
        note: 'Chèn dòng tổng dưới từng nhóm. Nghỉ ốm có 1 + 2 + 2 = 5 ngày.', holdMs: 2800, still: true },
      { step: 1, focus: `SELECT LoaiNghi, ${expression}`, left: [subtotals], right: [], to: compact,
        note: 'Thu chi tiết từng đơn, giữ một dòng tổng cho mỗi loại.', holdMs: 1850 },
      { step: 1, focus: 'AS [TongNgay]', left: [compact], right: [], to: aliased,
        note: 'TongTheoLoai xuất LoaiNghi và TongNgay.', holdMs: 1750 },
      { step: 2, left: [source], right: [],
        note: 'Câu ngoài đọc cả ba tổng từ TongTheoLoai với bí danh tl.', holdMs: 1600 },
      ...filterInPlace(3, source, passed, 'Nghỉ ốm đúng 5 ngày nên đạt cùng Phép năm. Việc riêng có 2 ngày nên bị loại.',
        'Thu Việc riêng. Giữ hai loại đã qua ngưỡng 5 ngày.'),
      { step: 4, left: [passed], right: [], note: 'SELECT lấy LoaiNghi và TongNgay.', holdMs: 1250 },
      { step: 5, left: [passed], right: [], to: { ...ordered, title: 'Đang sắp xếp' }, movingRow: 'Nghỉ ốm',
        note: 'Xếp theo tổng giảm dần. Nếu bằng tổng, xếp tên loại tăng dần.', holdMs: 850 },
      { step: 5, left: [ordered], right: [],
        note: 'Báo cáo có Phép năm 9 ngày, rồi đến Nghỉ ốm 5 ngày.', holdMs: 3000 },
    ],
  };
}
