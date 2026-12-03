import type { FlowStep } from '../../../src/lib/run-flow.ts';
import type { Story } from './story-types.mts';

// Nguồn: bước FROM/JOIN/SELECT/ORDER BY và ví dụ danh mục trong bài 3.4.
// Theo NV001: KT khác KD, khớp KT, nhận Kế toán; bản trích không có hồ sơ thiếu cặp.
export default function story({ steps }: { query: string; steps: FlowStep[] }): Story {
  const [from, join, select, order] = steps;
  const person = from.rows.find(row => row[0] === 'NV001')!;
  const matched = join.rows.find(row => row[0] === 'NV001')!;
  const department = join.examples![0].table!;
  const kd = department.rows.find(row => row[0] === 'KD')!;
  const kt = department.rows.find(row => row[0] === 'KT')!;
  const source = { title: 'NhanVien · nv', scope: 'Trích 5 / 48 hồ sơ', columns: from.columns, rows: from.rows, weights: [1, 2, 0.8] };
  const lookup = { title: 'PhongBan · pb', scope: 'Trích 2 / 6 phòng', columns: department.columns, rows: [kd, kt], weights: [0.8, 2] };
  const sample = { title: 'Hồ sơ đang xét', columns: from.columns, rows: [person], weights: [1, 2, 0.8] };
  const pair = { title: 'Cặp khớp · NV001', columns: join.columns, rows: [matched], weights: [1, 2, 0.8, 1.5] };
  const joined = { title: 'Các cặp đã ghép', scope: 'Trích 5 / 48 cặp', columns: join.columns, rows: join.rows, weights: [1, 2, 0.8, 1.5] };
  const projected = { title: 'Bốn cột được chọn', scope: 'Trích 5 / 48 dòng', columns: select.columns, rows: select.rows, weights: [1, 2, 0.8, 1.5] };
  const sorted = { title: 'Kết quả tăng dần', scope: 'Trích 5 / 48 dòng', columns: order.columns, rows: order.rows, weights: [1, 2, 0.8, 1.5] };

  // Mỗi nhịp đưa một cột, giữ những cột đã tới và để trống cột chưa tới.
  const selectScenes: Story['scenes'] = select.columns.map((column, i) => ({
    step: 2, note: `SELECT đưa cột ${column} ra kết quả.`, left: [joined],
    right: [{ ...projected, columns: projected.columns.map((name, j) => j <= i ? name : ''),
      rows: projected.rows.map(row => row.map((value, j) => j <= i ? value : '')) }],
    move: { from: ['left', 0, 'all', i], to: ['right', 0, 'all', i] },
  }));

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
        right: [{ ...sorted, rows: current.map(row => [...row]) }],
        reorder: { table: 0, from: fromIndex, to } });
    }
  });
  if (!sortScenes.length) sortScenes.push({ step: 3, note: 'Các hàng đã theo thứ tự MaNV tăng dần.', left: [], right: [sorted] });

  return {
    alt: 'INNER JOIN đối chiếu mã phòng của NV001: KT khác KD, khớp KT và lấy Kế toán; SELECT chọn bốn cột, ORDER BY xếp mã nhân viên tăng dần.',
    caption: 'Trích 5 trong 48 hồ sơ và 2 trong 6 phòng; lần riêng NV001. Trước ORDER BY thứ tự dòng có thể khác hình.',
    scenes: [
      { step: 0, note: 'FROM lấy hồ sơ và mã phòng.', left: [source], right: [], marks: [['left', 0, -1, [0, 1, 2]]] },
      { step: 1, note: 'NV001: KT khác KD, chưa phải cặp này.', left: [sample, lookup], right: [], marks: [['left', 0, 0, 2]], rejected: [['left', 1, 0, 0]], links: [[['left', 0, 0, 2], ['left', 1, 0, 0]]] },
      { step: 1, note: 'KT bằng KT: hai dòng tạo thành một cặp.', left: [sample, lookup], right: [], marks: [['left', 0, 0, 2], ['left', 1, 1, 0]], links: [[['left', 0, 0, 2], ['left', 1, 1, 0]]] },
      { step: 1, note: 'Tên phòng đến từ dòng KT vừa khớp.', left: [sample, lookup], right: [pair], marks: [['left', 0, 0, 2], ['left', 1, 1, 0]], links: [[['left', 0, 0, 2], ['left', 1, 1, 0]]], move: { from: ['left', 1, 1, 1], to: ['right', 0, 0, 3] } },
      ...selectScenes,
      ...sortScenes,
    ],
  };
}
