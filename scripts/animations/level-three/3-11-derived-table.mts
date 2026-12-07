import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Story, Table } from './story-types.mts';

export default function derivedTable({ steps }: Lesson): Story {
  const [from, where, select, order] = steps;
  const expression = 'COUNT(hd.MaHD)';
  const samples = ['NV021', 'NV004'];
  const groups = samples.map(key => {
    const example = from.examples?.find(item => item.table?.rows[0]?.[1] === key);
    const members = example?.table?.rows;
    const total = from.rows.find(row => row[0] === key);
    assert(members && total && members.every(([, employee]) => employee === key) && members.length === total[1], key);
    return { key, members: members.map(([contract]) => [key, contract]), count: total[1] };
  });
  const fromGroups = groups.flatMap(group => group.members);
  const source: Table = {
    title: 'HopDong · hd',
    scope: 'Trích 4 trong 55 hợp đồng · đủ hợp đồng của hai mã mẫu',
    columns: ['MaNV', 'MaHD'], weights: [1, 1.2],
    rows: [fromGroups[0], fromGroups[3], fromGroups[1], fromGroups[2]],
    rowKeys: [0, 3, 1, 2].map(index => String(fromGroups[index][1])),
  };
  const arranged: Table = {
    ...source, rows: fromGroups, rowKeys: fromGroups.map(row => String(row[1])),
    omitted: '[… còn 44 nhóm khác]',
  };
  const grouped: Table = { ...arranged, mergeColumn: 0 };
  const counting: Table = {
    ...grouped, columns: [...grouped.columns, expression], weights: [1, 1.2, 1.2],
    columnKeys: [...grouped.columns, from.columns[1]],
    rows: grouped.rows.map(row => [...row, '']),
  };
  const subtotals: Table = {
    ...counting, totals: samples,
    rows: groups.flatMap(({ key, members, count }) => [...members.map(row => [...row, '']), [key, '', count]]),
    rowKeys: groups.flatMap(({ key, members }) => [...members.map(row => String(row[1])), key]),
  };
  const compact: Table = {
    title: 'Kết quả của câu con',
    scope: `Trích 2 trong ${rowCount(from)} mã có hợp đồng`, omitted: arranged.omitted,
    columns: ['MaNV', expression], columnKeys: from.columns, weights: [1, 1.2], totals: samples,
    rows: groups.map(({ key, count }) => [key, count]),
  };
  const excerpt: Table = {
    title: 'Nguồn t', scope: `Trích ${from.rows.length} trong ${rowCount(from)} mã có hợp đồng`,
    columns: from.columns, weights: compact.weights, rows: from.rows,
    omitted: `[… còn ${rowCount(from) - from.rows.length} mã khác]`,
  };
  const aliased: Table = { ...compact, columns: from.columns };
  const named: Table = { ...aliased, title: excerpt.title };
  const sourceRows = from.rows.filter(([key]) => where.rows.some(row => row[0] === key));
  const passed: Table = {
    ...excerpt, scope: `Trích ${sourceRows.length} trong ${rowCount(where)} mã đạt`,
    rows: sourceRows, omitted: `[… còn ${rowCount(where) - sourceRows.length} mã đạt ngoài phần trích]`,
  };
  const allPassed: Table = {
    ...passed, scope: `Đủ ${rowCount(select)} mã đạt · 2 cột`, omitted: undefined,
    rows: [...sourceRows, ...select.rows.filter(row => !sourceRows.some(([key]) => key === row[0]))],
  };
  const ordered: Table = { ...allPassed, title: 'Báo cáo đã sắp xếp', rows: order.rows };

  return {
    layout: 'single', height: 654,
    alt: 'Ba hợp đồng của NV021 và một hợp đồng của NV004 được gom theo mã. Câu ngoài đọc hai cột của t, giữ NV021 có 3 và loại NV004 có 1, rồi sắp đủ 7 mã.',
    caption: 'Bốn hợp đồng minh họa đủ hai nhóm mẫu trong 55 hợp đồng. Nguồn t có 46 mã, câu ngoài giữ 7 mã. Thứ tự trước ORDER BY dùng để minh họa.',
    scenes: [
      { step: 0, focus: 'FROM HopDong AS hd', left: [source], right: [],
        note: 'Câu con đọc 55 hợp đồng. Theo dõi đủ hợp đồng của NV021 và NV004.', holdMs: 1650 },
      { step: 0, focus: 'GROUP BY hd.MaNV', left: [source], right: [], to: arranged, keyColumn: 'MaNV',
        note: 'Đưa hợp đồng cùng mã về cạnh nhau.', holdMs: 1300 },
      { step: 0, focus: 'GROUP BY hd.MaNV', left: [arranged], right: [], to: grouped, keyColumn: 'MaNV',
        note: 'Gộp dọc ô MaNV. Cả bốn mã hợp đồng vẫn hiện.', holdMs: 1350 },
      { step: 0, focus: expression, left: [grouped], right: [], to: counting,
        note: 'Mỗi MaHD góp 1 vào số đếm của nhóm.', holdMs: 1150 },
      { step: 0, focus: expression, left: [counting], right: [], to: subtotals,
        note: 'Chèn dòng đếm vào từng nhóm. NV021 có 3, NV004 có 1.', holdMs: 2400, still: true },
      { step: 0, focus: `SELECT hd.MaNV, ${expression}`, left: [subtotals], right: [], to: compact,
        note: 'Thu dòng hợp đồng và cột MaHD. Mỗi mã còn một dòng đếm.', holdMs: 1700 },
      { step: 0, focus: 'AS [SoHopDong]', left: [compact], right: [], to: aliased,
        note: 'Đặt tên số đếm là SoHopDong.', holdMs: 1300 },
      { step: 0, focus: ') AS t', left: [named], right: [],
        note: 'AS t đặt bí danh cho nguồn chỉ có MaNV và SoHopDong.', holdMs: 1550 },
      { step: 0, left: [named], right: [], to: excerpt,
        note: 'Hiện thêm ba mã trong 46 mã của t để minh họa phép lọc.', holdMs: 2200 },
      ...filterInPlace(1, excerpt, passed, 'NV021 có 3 nên đạt. NV004 có 1 nên bị loại.',
        'Thu NV004 ngay trong bảng t. Cả hai cột vẫn giữ nguyên.'),
      { step: 1, left: [passed], right: [], to: allPassed,
        note: 'Hiện thêm ba mã đạt ngoài phần trích, đủ 7 mã qua WHERE.', holdMs: 2000 },
      { step: 2, left: [allPassed], right: [], note: 'Câu ngoài lấy đúng hai cột mà t xuất ra.', holdMs: 1300 },
      { step: 3, left: [allPassed], right: [], to: { ...ordered, title: 'Đang sắp xếp' },
        note: 'Đưa số lớn lên trước. Cùng số thì xếp mã tăng dần.', holdMs: 850 },
      { step: 3, left: [ordered], right: [], note: 'Hai mã có 3 hợp đồng đứng trước năm mã có 2.', holdMs: 3000 },
    ],
  };
}
