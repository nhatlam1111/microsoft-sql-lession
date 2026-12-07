import type { Lesson, Ref, Scene, Story } from './story-types.mts';
import { arrive, example, project, rowAt, settle, sortInPlace, stepTable, table, takeRows } from './join-scenes.mts';

export default function story({ steps }: Lesson): Story {
  const [from, join, select, order] = steps;
  const source = stepTable(from, 'NhanVien AS nv');
  const lookup = table(example(join, 'TenPB'), 'PhongBan AS pb', 'Trích 3 / 6 phòng', ['MaPB']);
  const joined = stepTable(join, 'Sau INNER JOIN');
  const projected = project(joined, select);
  const pairs = joined.rows.map(([employee, , code]) => ({
    employee: rowAt(source, 0, employee), department: rowAt(lookup, 0, code),
  }));
  const links: [Ref, Ref][] = pairs.map(({ employee, department }) => [['left', 0, employee, 2], ['right', 0, department, 0]]);
  const accepted: Ref[] = pairs.flatMap(({ employee, department }) => [['left', 0, employee], ['right', 0, department]]);
  const focal = pairs[rowAt(joined, 0, 'NV001')];
  const noMatch: Ref = ['right', 0, rowAt(lookup, 0, 'KD'), 0];
  const joinInputs = { step: 1, left: [source], right: [lookup] };
  const scope = (count: number) => `Đã có ${count} / ${pairs.length} cặp trong phần trích`;
  const arrivals = pairs.map(({ employee, department }, index): Scene => {
    const [id, , code, name] = joined.rows[index];
    const last = index === pairs.length - 1;
    return { ...joinInputs,
      note: `${id} dùng mã ${code} và nhận tên phòng ${name}.`,
      accepted: [['left', 0, employee], ['right', 0, department]],
      joinTable: last ? joined : takeRows(joined, [...pairs.keys()].slice(0, index + 1), scope(index + 1)),
      inFlightScope: scope(index),
      ...arrive(source, lookup, joined, index, [[['left', employee, 0, 1, 2], [0, 1, 2]], [['right', department, 1], [3]]]),
      leadMs: index === 0 ? 180 : 120, holdMs: last ? 850 : index === 0 ? 520 : 280 };
  });
  return {
    layout: 'join', height: 820,
    alt: 'Năm hồ sơ dò MaPB sang PhongBan. NV001 và NV005 đều khớp KT, lấy tên Kế toán từ cùng dòng. SELECT giữ bốn cột và ORDER BY xếp theo MaNV.',
    caption: 'Hình trích 5 / 48 hồ sơ và 3 / 6 phòng. NV001 và NV005 dùng chung dòng danh mục KT. Thứ tự trước ORDER BY chỉ để minh họa.',
    scenes: [
      { step: 0, note: 'Lấy mã và họ tên hồ sơ cùng MaPB.', left: [source], right: [], holdMs: 1500 },
      { ...joinInputs, focus: 'pb.MaPB = nv.MaPB', note: 'NV001 mang mã KT. Dòng danh mục KD không khớp.',
        marks: [['left', 0, focal.employee, 2]], rejected: [noMatch],
        links: [[['left', 0, focal.employee, 2], noMatch]], holdMs: 1600, still: true },
      { ...joinInputs, focus: 'pb.MaPB = nv.MaPB', note: 'NV001 và NV005 cùng khớp KT. Cả hai lấy tên Kế toán.',
        accepted, marks: links.flat(), links, holdMs: 1800, still: true },
      ...arrivals,
      settle(1, source, lookup, joined, 'Năm cặp đang hiện, trong tổng số 48 cặp.'),
      { step: 2, note: 'SELECT giữ đủ bốn cột theo thứ tự đã viết.', left: [joined], right: [], to: projected, holdMs: 1400 },
      ...sortInPlace(3, projected, order.rows, 'NV001 đến NV005 theo mã tăng dần.'),
    ],
  };
}
