import type { Lesson, Ref, Story, Table } from './story-types.mts';
import { batchWhere } from './filter-scenes.mts';

// Mã bổ sung đã đối chiếu HRM_Demo.sql; kiểm live riêng khi dữ liệu thay đổi.
export default function story({ steps }: Lesson): Story {
  const [, , group, having, select, order] = steps;
  const kd = [...group.examples![0].table!.rows.map(r => String(r[0])), 'NV023', 'NV025', 'NV028', 'NV032', 'NV036', 'NV038', 'NV040', 'NV045'];
  const it = [...group.examples![1].table!.rows.map(r => String(r[0])), 'NV035', 'NV039', 'NV043', 'NV046', 'NV048'];
  const ref = (side: 'left' | 'right', row: number, col?: number): Ref => col === undefined ? [side, 0, row] : [side, 0, row, col];
  const passedRows = [...kd.map(id => [id, 'KD', 'Đang làm']), ...it.map(id => [id, 'IT', 'Đang làm'])].sort((a, b) => a[0].localeCompare(b[0]));
  const sourceRows = [...passedRows, ['NV020', 'KD', 'Đã nghỉ']].sort((a, b) => a[0].localeCompare(b[0]));
  const source: Table = { title: 'NhanVien', scope: 'Trích 24 / 48 hồ sơ', columns: ['MaNV', 'MaPB', 'TrangThai'], rows: sourceRows, weights: [1, .8, 1.5], compactRows: true };
  const passed: Table = { title: 'Qua WHERE', scope: 'Trích 23 / 45 hồ sơ', columns: source.columns, rows: passedRows, weights: source.weights, compactRows: true };
  const grouped: Table = { title: 'Hai nhóm sau GROUP BY', scope: 'Trích 2 / 6 nhóm · đủ 13 KD và 10 IT', columns: ['MaPB', 'MaNV'], rows: [...kd.map(id => ['KD', id]), ...it.map(id => ['IT', id])], mergeColumn: 0, compactRows: true };
  const sizes: Table = { title: 'Sáu nhóm', scope: 'Cột đếm tạm · 22 hồ sơ ở bốn phòng khác', columns: group.columns, rows: group.rows, weights: [1, 1.7] };
  const survivors: Table = { title: 'Qua HAVING', scope: '1 / 6 nhóm · 13 hồ sơ KD', columns: having.columns, rows: having.rows, weights: [1, 1.7] };
  const result: Table = { title: 'Báo cáo', scope: '1 nhóm · 2 cột', columns: select.columns, rows: select.rows, weights: survivors.weights };
  const beforeAlias = { ...result, columns: survivors.columns };
  const judged: Table = { ...sizes, scope: '6 nhóm · 45 hồ sơ · cột đếm tạm' };
  const keys = passedRows.map((_, i) => ref('left', i, 1));
  const joins = passedRows.map(([employee], i) => ({ from: ref('left', i, 0), to: ref('right', grouped.rows.findIndex(row => row[1] === employee), 1) }));
  const kdIndex = sizes.rows.findIndex(row => row[0] === 'KD');
  const itIndex = sizes.rows.findIndex(row => row[0] === 'IT');
  return {
    height: 1000,
    alt: 'WHERE giữ 45 hồ sơ trên toàn bảng. Trong phần trích, 23 hồ sơ đi tiếp và NV020 bị loại. GROUP BY chuyển 23 hồ sơ vào hai nhóm KD, IT. Hai đường COUNT(*) nối KD tới 13 và IT tới 10 cùng lúc. HAVING chỉ giữ KD vì 13 > 10, còn 10 > 10 sai.',
    caption: 'Hình trích 24 trong 48 hồ sơ, gồm đủ 23 hồ sơ đang làm của KD và IT cùng NV020 đã nghỉ. WHERE giữ 45 hồ sơ trên toàn bảng. GROUP BY tạo sáu nhóm, trong đó bốn phòng còn lại có 22 hồ sơ. Cột số đếm ở bảng sáu nhóm là cột tạm để xét nhóm, chưa phải cột kết quả. Thứ tự trước ORDER BY chỉ để minh họa.',
    scenes: [
      { step: 0, note: 'Nguồn có 48 hồ sơ; hình trích 24.', left: [source], right: [], holdMs: 2500 },
      ...batchWhere(source, passed, { mark: '23 hồ sơ đang làm được giữ; NV020 đã nghỉ bị loại.', transfer: 'Chuyển nguyên 23 dòng đạt sang kết quả WHERE.' }),
      { step: 2, note: 'GROUP BY xét MaPB trên từng hồ sơ đã qua WHERE.', left: [passed], right: [], marks: keys, holdMs: 1800 },
      { step: 2, note: 'Cùng MaPB vào cùng nhóm. Hình gom đủ hai nhóm KD và IT.', left: [passed], right: [grouped], marks: keys, moves: joins, holdMs: 2500, still: true },
      { step: 2, note: 'Đếm tạm từng nhóm để xét điều kiện; 22 hồ sơ còn lại thuộc bốn phòng khác.', left: [grouped], right: [sizes], aggregates: [
        { keyword: 'COUNT(*)', from: kd.map((_, i) => ref('left', i)), to: ref('right', kdIndex, 1) },
        { keyword: 'COUNT(*)', from: it.map((_, i) => ref('left', kd.length + i)), to: ref('right', itIndex, 1) },
      ], reveal: sizes.rows.map((_, i) => ref('right', i, 1)), holdMs: 4500 },
      { step: 3, note: 'KD: 13 > 10 đúng, giữ. IT: 10 > 10 sai, loại như bốn nhóm còn lại.', left: [judged], right: [], marks: [ref('left', kdIndex)], rejected: judged.rows.flatMap((_, i) => i === kdIndex ? [] : [ref('left', i)]), holdMs: 3500 },
      { step: 3, note: 'Chỉ KD đi tiếp. IT có đúng 10, mà 10 > 10 sai.', left: [judged], right: [survivors], marks: [ref('left', kdIndex)], rejected: judged.rows.flatMap((_, i) => i === kdIndex ? [] : [ref('left', i)]), move: { from: ref('left', kdIndex), to: ref('right', 0) }, holdMs: 3000 },
      { step: 4, note: 'SELECT đưa mã KD và số đếm 13 ra hai cột cùng lúc.', left: [survivors], right: [beforeAlias],
        moves: [0, 1].map(column => ({ from: ['left', 0, 'all', column], to: ['right', 0, 'all', column] })), holdMs: 1800 },
      { step: 4, focus: 'AS [SoHoSo]', note: 'AS đặt tiêu đề SoHoSo cho cột số đếm.', left: [survivors], right: [result],
        marks: [['right', 0, -1, 1]], holdMs: 2000 },
      { step: 5, note: 'Chỉ một dòng nên ORDER BY không đổi vị trí.', left: [result], right: [{ ...result, columns: order.columns, rows: order.rows }], holdMs: 3500 },
    ],
  };
}
