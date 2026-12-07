import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Story, Table } from './story-types.mts';

export default function duplicateIds({ steps }: Lesson): Story {
  const [from, group, having, select, order] = steps;
  const source: Table = {
    title: 'NhanVien', scope: `Trích ${from.rows.length} / ${rowCount(from)} hồ sơ · SoCCCD đã che`,
    columns: from.columns, rows: from.rows, rowKeys: from.rows.map(([id]) => String(id)), weights: [1.6, 1],
  };
  const [duplicateKey] = having.rows[0];
  const members = from.rows.filter(([, key]) => key === duplicateKey).map(([id]) => String(id));
  assert.equal(members.length, having.rows[0][1]);
  assert.equal(group.rows.length, new Set(from.rows.map(([, key]) => key)).size);
  const keyColumn = 'SoCCCD';
  const keysFirst: Table = {
    ...source, columns: [keyColumn, 'MaNV'], rows: from.rows.map(([id, key]) => [key, id]), weights: [1, 1.6],
  };
  const arrangedRows = group.rows.flatMap(([key]) => keysFirst.rows.filter(row => row[0] === key));
  const groupScope = `Trích ${group.rows.length} / ${rowCount(group)} nhóm · đủ hồ sơ của hai nhóm mẫu`;
  const arranged: Table = {
    ...keysFirst, title: 'Thành viên theo khóa SoCCCD', scope: groupScope,
    rows: arrangedRows, rowKeys: arrangedRows.map(([, id]) => String(id)),
    omitted: `[… còn ${rowCount(group) - group.rows.length} nhóm khác]`,
  };
  const grouped = { ...arranged, mergeColumn: 0 };
  const counting: Table = {
    ...grouped, columns: [...grouped.columns, 'COUNT(*)'], rows: grouped.rows.map(row => [...row, '']), weights: [1.2, 1.2, 1],
  };
  const totalKey = (key: unknown) => `count-${key}`;
  const totalKeys = group.rows.map(([key]) => totalKey(key));
  const subtotalRows = group.rows.flatMap(([key, total]) => {
    const rows = counting.rows.filter(row => row[0] === key);
    assert.equal(rows.length, total);
    return [...rows, [key, '', total]];
  });
  const subtotal: Table = {
    ...counting, rows: subtotalRows, totals: totalKeys,
    rowKeys: subtotalRows.map(([key, id]) => String(id || totalKey(key))),
  };
  const compact: Table = {
    title: 'Một dòng đếm cho mỗi nhóm', scope: groupScope, omitted: arranged.omitted,
    columns: group.columns, rows: group.rows, rowKeys: totalKeys, totals: totalKeys,
  };
  const survivorKeys = having.rows.map(([key]) => totalKey(key));
  const survivors: Table = {
    ...compact, title: 'Nhóm qua HAVING', scope: '1 nhóm CCCD trong 47 nhóm · nhóm này có 2 hồ sơ',
    rows: having.rows, rowKeys: survivorKeys, totals: survivorKeys, omitted: undefined,
  };
  const masked = ([key, total]: (string | number | null)[]) => [`********${String(key).slice(-4)}`, total];
  assert.deepEqual(select.rows.map(masked), having.rows);
  assert.deepEqual(order.rows, select.rows);
  const final: Table = {
    ...survivors, title: 'Kết quả nhóm CCCD trùng',
    scope: '1 nhóm CCCD · 2 hồ sơ trong nhóm · SoCCCD đã che',
    columns: order.columns, columnKeys: having.columns, rows: order.rows.map(masked),
  };

  return {
    layout: 'single', height: 590,
    alt: 'NV015 và NV038 vào cùng nhóm CCCD và mỗi hồ sơ góp một vào số đếm 2. Nhóm chỉ có NV016 đếm được 1 và bị loại. Còn một nhóm CCCD gồm hai hồ sơ.',
    caption: 'Hình che tám chữ số đầu của CCCD. Hai nhóm minh họa có đủ thành viên, còn 45 nhóm ở ngoài phần trích. Câu SQL nhóm theo số đầy đủ và cho một dòng nhóm gồm hai hồ sơ.',
    scenes: [
      { step: 0, left: [source], right: [], note: 'Đọc mọi trạng thái của NhanVien. Theo dõi NV015, NV016 và NV038 theo mã hồ sơ.', holdMs: 1700 },
      { step: 1, left: [source], right: [], to: keysFirst, keyColumn,
        note: 'Đưa cột khóa SoCCCD sang trái. Phép nhóm dùng số đầy đủ.', holdMs: 1300 },
      { step: 1, left: [keysFirst], right: [], to: arranged, keyColumn, movingRow: 'NV038',
        note: 'Đưa cả dòng NV038 lên cạnh NV015 vì hai hồ sơ có cùng số CCCD.', holdMs: 1400 },
      { step: 1, left: [arranged], right: [], to: grouped, keyColumn,
        note: 'Gộp dọc ô khóa chung. Hai hồ sơ vẫn còn hai dòng chi tiết.', holdMs: 1750, still: true },
      { step: 1, focus: 'COUNT(*)', left: [grouped], right: [], to: counting, countedRows: grouped.rowKeys,
        note: 'Mỗi hồ sơ góp 1 vào COUNT(*) của nhóm mình.', holdMs: 1500 },
      { step: 1, focus: 'COUNT(*)', left: [counting], right: [], to: subtotal, countedRows: grouped.rowKeys,
        note: 'Số đếm hiện dưới các thành viên: 1 + 1 = 2 cho nhóm chung, 1 cho nhóm NV016.', holdMs: 2300, still: true },
      { step: 1, focus: 'COUNT(*)', left: [subtotal], right: [], to: compact,
        note: 'Thu các dòng hồ sơ và giữ một dòng đếm cho mỗi nhóm.', holdMs: 1500 },
      ...filterInPlace(2, compact, survivors,
        'Nhóm có 2 hồ sơ đạt 2 > 1. Nhóm có 1 hồ sơ sai vì 1 không lớn hơn 1.',
        'Thu nhóm mẫu có số đếm 1. Cả 45 nhóm ngoài phần trích cũng có số đếm 1.'),
      { step: 3, focus: 'AS [SoHoSo]', left: [survivors], right: [], to: final,
        note: 'Đổi tên cột COUNT(*) thành SoHoSo. Số 2 vẫn là số hồ sơ trong nhóm.', holdMs: 1700 },
      { step: 4, left: [final], right: [], keyColumn,
        note: 'ORDER BY giữ nguyên vị trí của dòng duy nhất. Cần đối chiếu 2 hồ sơ của 1 nhóm CCCD.', holdMs: 2900 },
    ],
  };
}
