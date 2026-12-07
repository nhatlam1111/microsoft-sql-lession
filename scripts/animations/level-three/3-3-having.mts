import assert from 'node:assert/strict';
import { expandedGroups, filterInPlace, grouping } from './group-scenes.mts';
import type { Lesson, Scene, Story, Table } from './story-types.mts';

export default function story({ steps }: Lesson): Story {
  const [from, where, group, having, select, order] = steps;
  const passedRows = where.animationRows;
  const rejected = from.rows.find(row => row[0] === 'NV020');
  assert(passedRows && rejected, 'Cần dữ liệu minh họa của WHERE và dòng NV020 từ FROM.');
  const sourceRows = [...passedRows, rejected]
    .sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  const source: Table = {
    title: 'NhanVien', scope: 'Trích 24 / 48 hồ sơ', columns: from.columns, rows: sourceRows,
    weights: [1.4, 1, 1.5], compactRows: true,
  };
  const passed: Table = { ...source, title: 'Qua WHERE', scope: 'Trích 23 / 45 hồ sơ', rows: passedRows };
  const { groupScenes, compact: compactGroups } = grouping(passed, ['KD', 'IT'], group.rows);
  const [moveKey, arrange, merge] = groupScenes;
  const grouped = merge.to!;
  const arrangeScenes: Scene[] = [];
  let arranging = arrange.left[0];
  for (const [target, key] of grouped.rowKeys!.entries()) {
    const rowKeys = [...arranging.rowKeys!];
    const index = rowKeys.indexOf(key);
    if (index === target) continue;
    const rows = [...arranging.rows];
    rowKeys.splice(target, 0, ...rowKeys.splice(index, 1));
    rows.splice(target, 0, ...rows.splice(index, 1));
    const next = { ...arrange.to!, rows, rowKeys };
    const first = arrangeScenes.length === 0;
    arrangeScenes.push({
      ...arrange, left: [arranging], to: next, movingRow: key,
      note: first ? `Đưa cả dòng ${key} về cạnh các hồ sơ KD. Các dòng IT dịch xuống để nhường chỗ.` : arrange.note,
      leadMs: first ? 700 : 100, holdMs: first ? 1100 : 100,
    });
    arranging = next;
  }
  const compact = { ...compactGroups, compactRows: false };
  const countScenes: Scene[] = [];
  let current = grouped;
  for (const [index, [key, total]] of compact.rows.entries()) {
    const members = grouped.rows.filter(row => row[0] === key).map(row => [...row, '']);
    const memberKeys = members.map(row => String(row[1]));
    assert.equal(memberKeys.length, total, `Hình cần đủ thành viên nhóm ${key}.`);
    const previous = compact.rows.slice(0, index).map(([department, count]) => [department, '', '', count]);
    const previousKeys = compact.rowKeys!.slice(0, index);
    const totalKey = `total-${key}`;
    const counting: Table = {
      ...grouped, title: `Đếm hồ sơ nhóm ${key}`, compactRows: false,
      scope: index === 0 ? `Trích 1 / 6 nhóm · đủ ${total} hồ sơ ${key}` : `Trích 2 / 6 nhóm · đã đếm KD, đủ ${total} hồ sơ IT`,
      columns: [...grouped.columns, 'COUNT(*)'], weights: [1, 1.4, 1.5, 1.05],
      rows: [...previous, ...members], rowKeys: [...previousKeys, ...memberKeys],
      totals: previousKeys, omitted: index === 0 ? '[… còn 5 nhóm khác]' : grouped.omitted,
    };
    const counted: Table = {
      ...counting, rows: [...counting.rows, [key, '', '', total]],
      rowKeys: [...counting.rowKeys!, totalKey], totals: [...previousKeys, totalKey],
    };
    const subtotal: Table = index === 0 ? {
      ...counting, title: 'Nhóm KD đã đếm', scope: 'Trích 1 / 6 nhóm · 13 hồ sơ KD',
      rows: [[key, '', '', total]], rowKeys: [totalKey], totals: [totalKey],
    } : compact;
    const start = index === 0
      ? 'Xem riêng nhóm KD. Nhóm IT sẽ đến lượt ngay sau đó.'
      : 'Giữ số đếm của KD, mở đủ mười hồ sơ để đếm nhóm IT.';
    countScenes.push(
      { step: 2, note: start, left: [current], right: [], to: counting, holdMs: 1800 },
      { step: 2, note: `Mỗi hồ sơ nhóm ${key} góp 1. Chèn dòng đếm ${total} dưới các thành viên.`,
        left: [counting], right: [], to: counted, countedRows: memberKeys, leadMs: 500, holdMs: 3300, still: true },
      { step: 2, note: `Thu các dòng chi tiết nhóm ${key}, giữ số đếm ${total} trên dòng nhóm.`,
        left: [counted], right: [], to: subtotal, holdMs: 1600 },
    );
    current = subtotal;
  }
  const expanded = expandedGroups(compact, group.rows, 'Sáu nhóm trước HAVING');
  const survivors: Table = {
    ...expanded, title: 'Qua HAVING', scope: '1 / 6 nhóm · 13 hồ sơ KD',
    rows: having.rows, rowKeys: having.rows.map(row => `total-${row[0]}`),
  };
  const result = { ...survivors, title: 'Báo cáo', columns: select.columns, columnKeys: survivors.columns, rows: select.rows };

  return {
    layout: 'single',
    height: 1090,
    alt: 'WHERE loại NV020 khỏi bảng chi tiết. KD có 13 hồ sơ và IT có 10. Bốn nhóm khác vào bảng, rồi HAVING chỉ giữ KD vì 13 > 10, còn 10 > 10 sai.',
    caption: 'Hình trích 24 trong 48 hồ sơ, gồm đủ 23 hồ sơ đang làm của KD và IT cùng NV020 đã nghỉ. WHERE giữ 45 hồ sơ trên toàn bảng. Bốn nhóm ngoài phần trích có tổng 22 hồ sơ. COUNT(*) trước HAVING là số đếm để xét nhóm. Thứ tự trước ORDER BY chỉ để minh họa.',
    scenes: [
      { step: 0, note: 'Nguồn có 48 hồ sơ. Hình trích 24 hồ sơ.', left: [source], right: [], holdMs: 2300 },
      ...filterInPlace(1, source, passed, 'Giữ 23 hồ sơ đang làm. Gạch NV020 vì trạng thái Đã nghỉ.',
        'Thu NV020 trước khi gom phòng. Dòng đạt vẫn giữ ba cột.'),
      moveKey, ...arrangeScenes, merge,
      ...countScenes,
      { step: 2, note: 'Đưa bốn nhóm đã đếm từ 22 hồ sơ ngoài phần trích vào bảng, ngay dưới KD và IT.',
        left: [compact], right: [], to: expanded, holdMs: 2600 },
      ...filterInPlace(3, expanded, survivors, 'KD: 13 > 10 đúng. IT: 10 > 10 sai, cùng bốn nhóm dưới ngưỡng.',
        'Thu năm dòng nhóm không đạt. IT có đúng 10 nên 10 > 10 sai.'),
      { step: 4, focus: 'SELECT MaPB, COUNT(*)', note: 'Đưa mã KD và số đếm 13 vào báo cáo trên cùng dòng.',
        left: [survivors], right: [], holdMs: 1200 },
      { step: 4, focus: 'AS [SoHoSo]', note: 'AS đổi tên cột COUNT(*) thành SoHoSo.',
        left: [survivors], right: [], to: result, holdMs: 1900 },
      { step: 5, note: 'Chỉ một dòng nên vị trí của KD giữ nguyên.',
        left: [{ ...result, columns: order.columns, rows: order.rows }], right: [], holdMs: 3500 },
    ],
  };
}
