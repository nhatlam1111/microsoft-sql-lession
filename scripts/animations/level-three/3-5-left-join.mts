import assert from 'node:assert/strict';
import type { Lesson, Ref, Scene, Story } from './story-types.mts';
import { filterInPlace } from './group-scenes.mts';
import { arrive, example, project, rowAt, settle, sortInPlace, stepTable, table, takeRows } from './join-scenes.mts';

export default function story({ steps }: Lesson): Story {
  const [from, join, where, select, order] = steps;
  const employees = ['NV021', ...where.rows.map(row => row[0])];
  const source = stepTable(from, 'NhanVien AS nv', employees.map(id => from.rows[rowAt(from, 0, id)]));
  const contracts = table(example(join, 'MaHD'), 'HopDong AS hd', 'Trích 3 / 55 hợp đồng của NV021', ['MaNV', 'MaHD']);
  const pairs = contracts.rows.map(([, id]) => join.rows[rowAt(join, 2, id)]);
  assert.equal(pairs.length, 3);
  assert.deepEqual(where.rows, join.rows.filter(row => row[2] === null));
  const joined = stepTable(join, 'Sau LEFT JOIN', [...pairs, ...where.rows], ['MaNV', 'MaHD']);
  const matches = takeRows(joined, [0, 1, 2], '3 cặp khớp trong phần trích');
  const filtered = stepTable(where, 'Sau WHERE', where.rows, ['MaNV', 'MaHD']);
  const projected = project(filtered, select);
  const accepted: Ref[] = [['left', 0, 0], ...contracts.rows.map((_, i): Ref => ['right', 0, i])];
  const links: [Ref, Ref][] = contracts.rows.map((_, i) => [['left', 0, 0, 0], ['right', 0, i, 0]]);
  const joinInputs = { step: 1, left: [source], right: [contracts] };
  const matched = pairs.map(([, , contract], index): Scene => {
    const count = index + 1;
    const target = takeRows(matches, [...Array(count).keys()], `Đã có ${count} / 3 cặp khớp trong phần trích`);
    return { ...joinInputs, joinTable: target, accepted,
      note: `NV021 đi cùng ${contract} vào dòng ${count}.`,
      inFlightScope: `Đã có ${index} / 3 cặp khớp trong phần trích`,
      ...arrive(source, contracts, target, index,
        [[['left', 0, 0, 1, 2, 3], [0, 1, 3, 4]], [['right', index, 1], [2]]]),
      leadMs: index === 0 ? 240 : 160, holdMs: count === 3 ? 1100 : 380, still: count === 3 };
  });
  const missing = where.rows.map(([id], index): Scene => {
    const target = index === 0 ? takeRows(joined, [0, 1, 2, 3], 'Đã có 4 / 5 dòng trong phần trích') : joined;
    return { ...joinInputs, joinTable: target, note: `${id} thiếu hợp đồng. Khi hồ sơ tới, MaHD hiện NULL.`,
      inFlightScope: `Đã có ${3 + index} / 5 dòng trong phần trích`,
      ...arrive(source, undefined, target, 3 + index, [[['left', rowAt(source, 0, id), 0, 1, 2, 3], [0, 1, 3, 4]]], [2]),
      leadMs: 440, holdMs: 1450, still: true };
  });

  return {
    layout: 'join', height: 750,
    alt: 'Ba hợp đồng của NV021 tạo ba cặp. NV048 và NV047 vào sau, mỗi dòng nhận MaHD NULL. WHERE giữ hai dòng, SELECT thu MaHD, ORDER BY đưa NV047 lên trước.',
    caption: 'Nguồn trích 3 / 48 hồ sơ và toàn bộ 3 hợp đồng của NV021 trong 55 hợp đồng. Hình theo 5 / 57 dòng sau LEFT JOIN. Trước ORDER BY, thứ tự chỉ để minh họa.',
    scenes: [
      { step: 0, note: 'Theo hồ sơ NV021, NV048 và NV047 từ phía nhân viên.', left: [source], right: [], holdMs: 1500 },
      { ...joinInputs, focus: 'hd.MaNV = nv.MaNV', note: 'Ba hợp đồng cùng MaNV với NV021. Hai hồ sơ còn lại chưa có cặp.',
        accepted, links, marks: links.flat(), holdMs: 2100, still: true },
      ...matched,
      ...missing,
      settle(1, source, contracts, joined, 'Bảng vừa kết có năm dòng trích, gồm hai dòng thiếu cặp.'),
      ...filterInPlace(2, joined, filtered, 'MaHD NULL đạt. Gạch ba dòng có mã hợp đồng.',
        'Ba dòng có hợp đồng thu lại. Hai hồ sơ đạt dồn lên trong cùng bảng.'),
      { step: 3, note: 'SELECT thu cột MaHD, giữ bốn cột hồ sơ.', left: [filtered], right: [], to: projected, holdMs: 1750 },
      ...sortInPlace(4, projected, order.rows, 'NV047 đứng trước NV048.'),
    ],
  };
}
