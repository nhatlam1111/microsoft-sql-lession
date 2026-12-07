import assert from 'node:assert/strict';
import type { Lesson, Ref, Story } from './story-types.mts';
import { arrive, example, project, rowAt, settle, sortInPlace, stepTable, table, takeRows } from './join-scenes.mts';

export default function story({ steps }: Lesson): Story {
  const [from, join, select, order] = steps;
  const source = stepTable(from, 'NhanVien AS nv · hồ sơ');
  const managers = table(example(join, 'HoTen'), 'NhanVien AS ql · dò quản lý', 'Trích 3 / 48 hồ sơ');
  const joined = stepTable(join, 'Sau LEFT JOIN · 48 hồ sơ', [...join.rows.filter(row => row[2] !== null), ...join.rows.filter(row => row[2] === null)]);
  const pairs = takeRows(joined, [0, 1], 'Hai cặp khớp trong phần trích');
  const firstPair = takeRows(pairs, [0], 'Một cặp khớp trong phần trích');
  const selected = project(joined, select, [0, 1, 2, 4]);
  const projected = { ...selected, columns: selected.columns.map((column, i) => i === 3 ? join.columns[4] : column) };
  const aliased = { ...selected, columnKeys: projected.columns };
  const sorted = order.rows.filter(row => joined.rows.some(candidate => candidate[0] === row[0]));
  const inputs = { step: 1, left: [source], right: [managers] };
  const links: [Ref, Ref][] = [];
  const accepted: Ref[] = [];
  const moves = pairs.rows.map(([employee, , manager], out) => {
    const nv = rowAt(source, 0, employee);
    const ql = rowAt(managers, 0, manager);
    assert.equal(source.rows[nv][2], managers.rows[ql][0]);
    links.push([['left', 0, nv, 2], ['right', 0, ql, 0]]);
    accepted.push(['left', 0, nv], ['right', 0, ql]);
    return arrive(source, managers, pairs, out, [[['left', nv, 0, 1, 2], [0, 1, 2]], [['right', ql, 0, 1], [3, 4]]]).moves;
  });
  const director = rowAt(source, 0, 'NV004');
  assert.equal(source.rows[director][2], null);
  const [trace] = links;

  return {
    layout: 'join', height: 720,
    alt: 'Một bảng NhanVien đọc dưới hai vai trò. NV005 dùng nv.MaQuanLy là NV004 để lấy ql.HoTen. Hồ sơ NV004 có MaQuanLy NULL vẫn ở lại, phần quản lý nhận NULL.',
    caption: 'Hình trích ba trong 48 hồ sơ của cùng bảng NhanVien qua hai bí danh nv và ql. LEFT JOIN giữ đủ 48 hồ sơ. Thứ tự trước ORDER BY chỉ để minh họa.',
    scenes: [
      { step: 0, note: 'Vai trò nv lấy 48 hồ sơ. Mỗi hồ sơ có cột MaQuanLy.', left: [source], right: [], holdMs: 1600 },
      { ...inputs, focus: 'ql.MaNV = nv.MaQuanLy', note: 'Trên nv, đọc MaQuanLy của NV005. Dò NV004 trong ql.MaNV.',
        accepted: [accepted[0], accepted[1]], marks: trace, links: [trace], holdMs: 2300, still: true },
      { ...inputs, focus: 'ql.MaNV = nv.MaQuanLy', note: 'NV005 dò NV004. NV001 dò NV005 bằng đúng hai cột khóa ấy.',
        accepted, marks: links.flat(), links, holdMs: 1700, still: true },
      { ...inputs, note: 'NV005 dùng mã NV004 và nhận Hoàng Minh Tuấn từ ql.', joinTable: firstPair,
        moves: moves[0], accepted: accepted.slice(0, 2),
        inFlightScope: 'NV005 và NV004 đang vào cùng một dòng', leadMs: 210, holdMs: 450 },
      { ...inputs, note: 'NV001 dùng mã NV005 và nhận Vũ Thị Lan từ ql.', joinTable: pairs,
        moves: moves[1], accepted: accepted.slice(2),
        inFlightScope: firstPair.scope, leadMs: 200, holdMs: 530, still: true },
      { ...inputs, note: 'NV004 có MaQuanLy NULL. Giữ hồ sơ, hai ô phía ql hiện NULL.', joinTable: joined,
        inFlightScope: 'Hai cặp đã tới, NV004 đang vào bảng',
        ...arrive(source, undefined, joined, 2, [[['left', director, 0, 1, 2], [0, 1, 2]]], [3, 4]),
        leadMs: 520, holdMs: 1900, still: true },
      settle(1, source, managers, joined, 'LEFT JOIN giữ đủ 48 hồ sơ.'),
      { step: 2, note: 'Giữ tên từ ql và mã quản lý từ nv.', left: [joined], right: [], to: projected, holdMs: 1600, still: true },
      { step: 2, focus: 'AS [QuanLyTrucTiep]', note: 'AS đặt tên QuanLyTrucTiep cho cột lấy từ ql.HoTen.', left: [projected], right: [], to: aliased, holdMs: 1750 },
      ...sortInPlace(3, aliased, sorted, 'Xếp theo MaNV phía nv. Hai cột quản lý của NV004 vẫn NULL.'),
    ],
  };
}
