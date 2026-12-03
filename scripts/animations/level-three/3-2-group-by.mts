import { batchWhere } from './filter-scenes.mts';
import type { Lesson, Ref, Story } from './story-types.mts';

// Bảy thành viên lấy từ ví dụ nhóm BGD, NS; NV020 bị lọc ở WHERE.
export default function story({ steps }: Lesson): Story {
  const [from, where, , select, order] = steps;
  const sourceRows = from.rows;
  const passedRows = where.rows;
  const orderedRows = passedRows.map(([employee, department]) => [department, employee])
    .sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  const source = { title: 'NhanVien', scope: 'Trích 8 / 48 hồ sơ', columns: from.columns, rows: sourceRows, weights: [1, 0.8, 1.4] };
  const passed = { title: 'Qua WHERE', scope: 'Trích 7 / 45 hồ sơ', columns: where.columns, rows: passedRows, weights: [1, 0.8, 1.4] };
  const grouped = { title: 'Hai nhóm sau GROUP BY', scope: 'Trích 2 / 6 nhóm · 7 / 45 hồ sơ', columns: ['MaPB', 'MaNV'], rows: orderedRows, weights: [1, 1], mergeColumn: 0 };
  const all = { title: 'Sáu nhóm sau SELECT', scope: 'Toàn bộ 45 hồ sơ · 6 nhóm', columns: select.columns, rows: select.rows, weights: [1, 1] };
  const sorted = { title: 'Báo cáo đã sắp xếp', scope: 'Toàn bộ 45 hồ sơ · 6 nhóm', columns: order.columns, rows: order.rows, weights: [1, 1] };
  const ref = (side: 'left' | 'right', row: number, col?: number): Ref => col === undefined ? [side, 0, row] : [side, 0, row, col];
  const keys = passedRows.map((_, i) => ref('left', i, 1));
  const joins = passedRows.map(([employee], i) => ({ from: ref('left', i, 0), to: ref('right', orderedRows.findIndex(row => row[1] === employee), 1) }));
  const ordered = [...select.rows];
  const sorting: Story['scenes'] = [];
  order.rows.forEach((row, to) => {
    const index = ordered.findIndex(candidate => candidate[0] === row[0]);
    if (index === to) return;
    ordered.splice(to, 0, ordered.splice(index, 1)[0]);
    sorting.push({ step: 4, note: `Đưa ${row[0]} (${row[1]} hồ sơ) vào vị trí ${to + 1}.`, left: [], right: [{ ...sorted, title: 'Đang sắp xếp', rows: [...ordered] }], reorder: { table: 0, from: index, to }, holdMs: 1000 });
  });
  return {
    alt: 'NV020 đã nghỉ bị WHERE loại. GROUP BY chuyển đủ hai hồ sơ BGD và năm hồ sơ NS vào nhóm theo mã phòng; COUNT đếm riêng từng nhóm thành BGD, 2 và NS, 5. Sáu nhóm được sắp theo số hồ sơ.',
    caption: 'Nguồn trích 8 trong 48 hồ sơ; sau lọc là đủ 7 hồ sơ của BGD và NS trong 45 hồ sơ đang làm. Bốn phòng còn lại có 38 hồ sơ, mỗi phòng cũng được đếm riêng. Thứ tự trước ORDER BY chỉ minh họa.',
    scenes: [
      { step: 0, note: 'Nguồn có 48 hồ sơ; hình trích 8 hồ sơ.', left: [source], right: [], marks: [ref('left', -1)] },
      ...batchWhere(source, passed, { mark: 'Bảy hồ sơ đang làm đạt điều kiện; NV020 đã nghỉ bị loại.', transfer: 'Chuyển cả bảy hồ sơ đạt sang bảng qua WHERE.' }),
      { step: 2, note: 'GROUP BY xét MaPB trên từng hồ sơ đã qua WHERE.', left: [passed], right: [], marks: keys, holdMs: 1800 },
      { step: 2, note: 'Cùng MaPB vào cùng nhóm; ô MaPB gộp lại, từng MaNV vẫn riêng.', left: [passed], right: [grouped], marks: keys, moves: joins, holdMs: 3500 },
      { step: 3, note: 'COUNT(*) đếm riêng từng nhóm: BGD 2, NS 5. Bốn nhóm kia cũng đếm riêng, cộng 38 hồ sơ.', left: [grouped], right: [all],
        aggregates: [
          { keyword: 'COUNT(*)', from: [ref('left', 0), ref('left', 1)], to: ref('right', select.rows.findIndex(row => row[0] === 'BGD'), 1) },
          { keyword: 'COUNT(*)', from: Array.from({ length: 5 }, (_, i) => ref('left', i + 2)), to: ref('right', select.rows.findIndex(row => row[0] === 'NS'), 1) },
        ],
        reveal: select.rows.map((_, i) => ref('right', i, 1)), holdMs: 3500 },
      ...sorting,
      { step: 4, note: 'Số hồ sơ giảm dần. Sáu số đang khác nhau nên chưa cần xét mã phòng.', left: [all], right: [sorted], marks: [ref('right', -1)], holdMs: 3500 },
    ],
  };
}
