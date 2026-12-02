import type { Lesson, Story, Table } from './story-types.mts';

// Nguồn: các bước và bảng ví dụ của bài 3.5; thứ tự trước ORDER BY chỉ là minh họa.
export default function story({ steps }: Lesson): Story {
  const [from, join, where, select, order] = steps;
  const nv021 = from.rows.find(row => row[0] === 'NV021')!;
  const nv047 = from.rows.find(row => row[0] === 'NV047')!;
  const contracts = join.examples![0].table!;
  const joined = join.rows;
  const matches = contracts.rows.map(contract => joined.find(row => row[2] === contract[1])!);
  const missing = joined.find(row => row[0] === 'NV047')!;
  const person = (row: typeof nv021): Table => ({ title: 'NhanVien · nv', columns: from.columns, rows: [row], weights: [1, 2, 0.8, 1.5] });
  const hd: Table = { title: 'HopDong · hd', scope: '3 / 55 hợp đồng · đều thuộc NV021', columns: contracts.columns, rows: contracts.rows, weights: [1, 1.7] };
  const compact = (rows: typeof joined, title: string, scope?: string): Table => ({ title, scope, columns: join.columns.slice(0, 3), rows: rows.map(row => row.slice(0, 3)), weights: [1, 1.8, 1.55] });
  const full = (rows: typeof select.rows, title: string): Table => ({ title, columns: select.columns, rows, weights: [1, 2, 0.8, 1.5] });
  const scenes: Story['scenes'] = [
    { step: 0, note: 'FROM lấy danh sách hồ sơ gốc.', left: [{ ...full(from.rows, 'NhanVien · nv'), scope: 'Trích 5 / 48 hồ sơ' }], right: [], marks: [['left', 0, -1]] },
    { step: 1, note: 'Đối chiếu MaNV: NV021 khớp ba hợp đồng.', left: [person(nv021), hd], right: [], marks: [['left', 0, 0, 0], ['left', 1, 0, 0], ['left', 1, 1, 0], ['left', 1, 2, 0]], links: [[['left', 0, 0, 0], ['left', 1, 0, 0]], [['left', 0, 0, 0], ['left', 1, 1, 0]], [['left', 0, 0, 0], ['left', 1, 2, 0]]], holdMs: 1500 },
  ];
  for (let i = 0; i < matches.length; i++) {
    scenes.push({ step: 1, note: `Cặp ${i + 1}: lấy MaHD từ hợp đồng khớp.`, left: [person(nv021), hd], right: [compact(matches.slice(0, i + 1), 'Các cặp của NV021')], marks: [['left', 0, 0, 0], ['left', 1, i, 0]], links: [[['left', 0, 0, 0], ['left', 1, i, 0]]], move: { from: ['left', 1, i, 1], to: ['right', 0, i, 2] }, holdMs: 1000 });
  }
  scenes.push(
    { step: 1, note: 'NV047 không có hợp đồng khớp trong toàn bảng.', left: [person(nv047), hd], right: [], marks: [['left', 0, 0, 0]], rejected: [['left', 1, 0, 0], ['left', 1, 1, 0], ['left', 1, 2, 0]], holdMs: 1500 },
    { step: 1, note: 'Giữ hồ sơ NV047; MaHD phía hợp đồng là NULL.', left: [person(nv047)], right: [compact([missing], 'Dòng được giữ'), full([nv047], 'Thông tin hồ sơ giữ lại')], move: { from: ['left', 0, 0, [0, 1]], to: ['right', 0, 0, [0, 1]] }, reveal: [['right', 0, 0, 2]], holdMs: 1700 },
    { step: 2, note: 'Kiểm MaHD từng dòng: NULL mới được giữ.', left: [compact(joined, 'Sau LEFT JOIN', 'Trích 5 / 57 dòng')], right: [], marks: [['left', 0, 1, 2], ['left', 0, 2, 2]], rejected: [['left', 0, 0, 2], ['left', 0, 3, 2], ['left', 0, 4, 2]], holdMs: 1500 },
    { step: 2, note: 'NV048 có MaHD NULL đi tiếp.', left: [compact(joined, 'Sau LEFT JOIN', 'Trích 5 / 57 dòng')], right: [compact(where.rows.slice(0, 1), 'Sau WHERE', '1 / 2 dòng')], move: { from: ['left', 0, 1], to: ['right', 0, 0] }, holdMs: 900 },
    { step: 2, note: 'NV047 có MaHD NULL cũng đi tiếp.', left: [compact(joined, 'Sau LEFT JOIN', 'Trích 5 / 57 dòng')], right: [compact(where.rows, 'Sau WHERE', 'Đủ 2 / 2 dòng')], move: { from: ['left', 0, 2], to: ['right', 0, 1] }, holdMs: 1300 },
    ...select.columns.map((column, i): Story['scenes'][number] => ({
      step: 3, note: `SELECT đưa cột ${column} ra kết quả.`,
      left: [{ title: 'Sau WHERE · 2 dòng', columns: where.columns, rows: where.rows, weights: [1, 1.8, 0.8, 0.7, 1.5] }],
      right: [{ ...full(select.rows, 'Bốn cột được chọn'), columns: select.columns.map((name, j) => j <= i ? name : ''), rows: select.rows.map(row => row.map((value, j) => j <= i ? value : '')) }],
      rejected: [['left', 0, -1, 2]], move: { from: ['left', 0, 'all', [0, 1, 3, 4][i]], to: ['right', 0, 'all', i] }, holdMs: 1000,
    })),
    { step: 4, note: 'So MaNV: NV047 đứng trước NV048.', left: [], right: [full(select.rows, 'Trước ORDER BY')], marks: [['right', 0, 0, 0], ['right', 0, 1, 0]], holdMs: 1300 },
    { step: 4, note: 'Nhấc cả dòng NV047 lên trước NV048.', left: [], right: [full(order.rows, 'Tăng dần theo MaNV')], reorder: { table: 0, from: 1, to: 0 }, holdMs: 2500 },
  );
  return { alt: 'LEFT JOIN ghép ba hợp đồng của NV021, giữ NV047 với MaHD NULL; WHERE giữ hai dòng thiếu hợp đồng, SELECT chọn bốn cột và ORDER BY xếp mã tăng dần.', caption: 'Trích hồ sơ và ba trong 55 hợp đồng của NV021; hai hồ sơ không có hợp đồng là NV047 và NV048. Thứ tự trước ORDER BY chỉ để minh họa.', scenes };
}
