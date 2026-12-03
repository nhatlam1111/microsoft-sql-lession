import assert from 'node:assert/strict';
import type { Lesson, Ref, Story } from './story-types.mts';

// Nguồn: bước FROM/JOIN/SELECT/ORDER BY và ví dụ danh mục trong bài 3.4.
export default function story({ steps }: Lesson): Story {
  const [from, join, select, order] = steps;
  const catalog = join.examples?.[0]?.table;
  assert(catalog, 'Cần mẫu danh mục PhongBan ở bước INNER JOIN');
  const source = { title: 'NhanVien · nv', scope: `Trích ${from.rows.length} / ${from.total} hồ sơ`, columns: from.columns, rows: from.rows, weights: [1, 2, 0.8] };
  const lookup = { title: 'PhongBan · pb', scope: `Trích ${catalog.rows.length} / 6 phòng`, columns: catalog.columns, rows: catalog.rows, weights: [0.8, 2] };
  const resultWeights = [1, 2, 0.8, 1.5];
  const joined = { title: 'Các cặp khớp', scope: `Trích ${join.rows.length} / ${join.total} cặp`, columns: join.columns, rows: join.rows, weights: resultWeights };
  const projected = { title: 'Bốn cột được chọn', scope: `Trích ${select.rows.length} / ${select.total} dòng`, columns: select.columns, rows: select.rows, weights: resultWeights };
  const sorted = { title: 'Tăng dần theo MaNV', scope: `Trích ${order.rows.length} / ${order.total} dòng`, columns: order.columns, rows: order.rows, weights: resultWeights };

  // Giữ nguyên vị trí của năm hồ sơ và ba dòng danh mục suốt bước JOIN.
  const person = from.rows.findIndex(row => row[0] === 'NV001');
  const kt = catalog.rows.findIndex(row => row[0] === 'KT');
  const kd = catalog.rows.findIndex(row => row[0] === 'KD');
  assert(person >= 0 && from.rows[person][2] === 'KT' && kt >= 0 && kd >= 0, 'Cần NV001 mã KT và hai dòng danh mục KD, KT');
  const personKey: Ref = ['left', 0, person, 2];
  const ktKey: Ref = ['right', 0, kt, 0];
  const kdKey: Ref = ['right', 0, kd, 0];
  const pairs = join.rows.map(row => {
    const profile = from.rows.findIndex(input => input[0] === row[0]);
    const department = catalog.rows.findIndex(input => input[0] === row[2]);
    assert(profile >= 0 && department >= 0, `Thiếu dòng nguồn để ghép ${row[0]}`);
    assert.deepEqual(row, [...from.rows[profile], catalog.rows[department][1]]);
    return { profile, department };
  });
  assert.deepEqual(join.rows.map(row => row[0]), from.rows.map(row => row[0]));
  assert.deepEqual(select.rows, join.rows);

  const joinInputs = { step: 1, left: [source], parallelTables: true };
  const pending = { ...joined, rows: joined.rows.map(row => row.map(() => '')) };
  const ready = new Set<number>();
  // Lần NV001 trước, rồi tiếp tục các dòng trong cùng mẫu, từ dưới lên.
  const joinScenes: Story['scenes'] = order.rows.map(([id], i) => {
    const row = joined.rows.findIndex(input => input[0] === id);
    assert(row >= 0, `Thiếu cặp cho ${id}`);
    const { profile, department } = pairs[row];
    const nvKey: Ref = ['left', 0, profile, 2];
    const pbKey: Ref = ['right', 0, department, 0];
    const [code, name] = catalog.rows[department];
    ready.add(row);
    return {
      ...joinInputs,
      note: `${id} · ${code} → ${name}`,
      right: [lookup, { ...joined, rows: joined.rows.map((pair, index) => ready.has(index) ? pair : pending.rows[index]) }],
      marks: [nvKey, pbKey],
      links: [[nvKey, pbKey]],
      moves: [
        { from: ['left', 0, profile, [0, 1, 2]], to: ['right', 1, row, [0, 1, 2]] },
        { from: ['right', 0, department, 1], to: ['right', 1, row, 3] },
      ],
      still: i === 0,
      holdMs: i === 0 ? 2100 : 1100,
    };
  });

  const projection: Story['scenes'][number] = {
    step: 2, note: 'SELECT đưa bốn cột của các cặp khớp ra kết quả cùng lúc.',
    left: [joined], right: [projected],
    moves: select.columns.map((_, i) => ({ from: ['left', 0, 'all', i], to: ['right', 0, 'all', i] })),
    holdMs: 1800,
  };

  // Đưa từng hàng về vị trí đích, giữ nguyên dữ liệu cả hàng.
  const current = projected.rows.map(row => [...row]);
  if (current.length !== sorted.rows.length || sorted.rows.some(row =>
    !current.some(candidate => JSON.stringify(candidate) === JSON.stringify(row)))) {
    throw new Error('Mẫu SELECT và ORDER BY không cùng các hàng');
  }
  const sortScenes: Story['scenes'] = [];
  sorted.rows.forEach((target, to) => {
    const fromIndex = current.findIndex((row, i) => i >= to && JSON.stringify(row) === JSON.stringify(target));
    if (fromIndex < 0) throw new Error('Không tìm thấy hàng cần xếp');
    if (fromIndex !== to) {
      current.splice(to, 0, current.splice(fromIndex, 1)[0]);
      sortScenes.push({ step: 3, note: `Đưa ${target[0]} về vị trí ${to + 1}.`, left: [],
        right: [{ ...sorted, title: 'Đang xếp theo MaNV', rows: current.map(row => [...row]) }],
        reorder: { table: 0, from: fromIndex, to }, holdMs: 650 });
    }
  });
  sortScenes.push({
    step: 3, note: 'NV001 đứng đầu bảng trích.', left: [], right: [sorted],
    marks: [['right', 0, 0]], holdMs: 3400,
  });

  return {
    height: 780,
    alt: 'INNER JOIN nối mã phòng của năm hồ sơ tới danh mục. NV001 bỏ qua dòng KD, khớp mã KT và lấy Kế toán. SELECT lấy bốn cột. ORDER BY đưa NV001 lên đầu bảng trích.',
    caption: 'Hình theo cùng năm trong 48 hồ sơ và ba trong sáu phòng. Cả NV001 và NV005 lấy tên Kế toán từ cùng dòng danh mục có mã KT. Năm hồ sơ trong hình đều có cặp khớp. Trước ORDER BY, thứ tự dòng có thể khác hình.',
    scenes: [
      {
        step: 0, note: 'Lấy hồ sơ từ NhanVien.', left: [source], right: [],
        marks: [['left', 0, -1, [0, 1, 2]]], holdMs: 1350,
      },
      {
        ...joinInputs, note: 'NV001 · KT ≠ KD', right: [lookup, pending],
        marks: [personKey], rejected: [kdKey], links: [[personKey, kdKey]], holdMs: 1500,
      },
      {
        ...joinInputs, note: 'NV001 · KT = KT', right: [lookup, pending],
        marks: [personKey, ktKey], links: [[personKey, ktKey]], still: true, holdMs: 1700,
      },
      ...joinScenes,
      projection,
      ...sortScenes,
    ],
  };
}
