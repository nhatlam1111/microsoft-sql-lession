import type { Lesson, Ref, Story } from './story-types.mts';

// Dữ liệu và phạm vi theo AnimatedFlow bài 3.2; thứ tự trước ORDER BY chỉ là minh họa.
export default function story({ steps }: Lesson): Story {
  const [from, where, group, select, order] = steps;
  const bgd = group.examples![0].table!;
  const ns = group.examples![1].table!;
  const source = { title: 'NhanVien', scope: 'Trích 5 / 48 hồ sơ', columns: from.columns, rows: from.rows, weights: [1, 0.8, 1.4] };
  const passed = { title: 'Qua WHERE', scope: 'Trích 3 / 45 hồ sơ', columns: where.columns, rows: where.rows.slice(0, 3), weights: [1, 0.8, 1.4] };
  const sampleRows = [...bgd.rows, ...ns.rows.slice(0, 2)];
  const sample = { title: 'Hồ sơ qua WHERE', scope: 'Trích 4 / 45 hồ sơ', columns: bgd.columns, rows: [...sampleRows, ['[...]', '']], weights: [1, 1] };
  const grouped = { title: 'Sáu nhóm', scope: '45 hồ sơ · 6 nhóm', columns: group.columns, rows: group.rows, weights: [1, 1.5] };
  const all = { title: 'Sáu nhóm sau SELECT', scope: '45 hồ sơ · 6 nhóm', columns: select.columns, rows: select.rows, weights: [1, 1] };
  const sorted = { title: 'Báo cáo đã sắp xếp', scope: '45 hồ sơ · 6 nhóm', columns: order.columns, rows: order.rows, weights: [1, 1] };
  const ref = (side: 'left' | 'right', row: number, col?: number): Ref => col === undefined ? [side, 0, row] : [side, 0, row, col];
  const sampleGroups = sampleRows.map(row => group.rows.findIndex(([code]) => code === row[1]));
  const markedGroups = [...new Set(sampleGroups)].map(i => ref('right', i));
  const ordered = [...select.rows];
  const sorting: Story['scenes'] = [];
  order.rows.forEach((row, to) => {
    const from = ordered.findIndex(candidate => candidate[0] === row[0]);
    if (from === to) return;
    ordered.splice(to, 0, ordered.splice(from, 1)[0]);
    sorting.push({ step: 4, note: `Đưa ${row[0]} (${row[1]} hồ sơ) vào vị trí ${to + 1}.`, left: [], right: [{ ...sorted, rows: [...ordered] }], reorder: { table: 0, from, to }, holdMs: 1000 });
  });
  return {
    alt: 'WHERE loại NV020 đã nghỉ; GROUP BY gom hồ sơ BGD và NS theo mã phòng. SELECT đếm từng nhóm; ORDER BY xếp sáu nhóm theo số hồ sơ giảm dần.',
    caption: 'Bảng nguồn trích 5 trong 48 hồ sơ; bảng gom nhóm trích 4 trong 45 hồ sơ. Sáu nhóm được tính trên toàn bộ 45 hồ sơ. Trước ORDER BY thứ tự có thể khác hình.',
    scenes: [
      { step: 0, note: 'Nguồn có 48 hồ sơ; hình trích 5 hồ sơ.', left: [source], right: [], marks: [ref('left', -1)] },
      { step: 1, note: 'Xét trạng thái NV001.', left: [source], right: [], marks: [ref('left', 0, 2)], holdMs: 700 },
      { step: 1, note: 'NV001 đang làm: giữ.', left: [source], right: [{ ...passed, rows: passed.rows.slice(0, 1), scope: 'Đang xét phần trích' }], marks: [ref('left', 0, 2)], move: { from: ref('left', 0), to: ref('right', 0) }, holdMs: 800 },
      { step: 1, note: 'Xét trạng thái NV002.', left: [source], right: [{ ...passed, rows: passed.rows.slice(0, 1), scope: 'Đang xét phần trích' }], marks: [ref('left', 1, 2)], holdMs: 700 },
      { step: 1, note: 'NV002 đang làm: giữ.', left: [source], right: [{ ...passed, rows: passed.rows.slice(0, 2), scope: 'Đang xét phần trích' }], marks: [ref('left', 1, 2)], move: { from: ref('left', 1), to: ref('right', 1) }, holdMs: 800 },
      { step: 1, note: 'Xét trạng thái NV020.', left: [source], right: [{ ...passed, rows: passed.rows.slice(0, 2), scope: 'Đang xét phần trích' }], marks: [ref('left', 2, 2)], holdMs: 700 },
      { step: 1, note: 'NV020 đã nghỉ: loại.', left: [source], right: [{ ...passed, rows: passed.rows.slice(0, 2), scope: 'Đang xét phần trích' }], marks: [ref('left', 2, 2)], rejected: [ref('left', 2)], holdMs: 1000 },
      { step: 1, note: 'Xét trạng thái NV003.', left: [source], right: [{ ...passed, rows: passed.rows.slice(0, 2), scope: 'Đang xét phần trích' }], marks: [ref('left', 3, 2)], rejected: [ref('left', 2)], holdMs: 700 },
      { step: 1, note: 'NV003 đang làm: giữ.', left: [source], right: [passed], marks: [ref('left', 3, 2)], rejected: [ref('left', 2)], move: { from: ref('left', 3), to: ref('right', 2) }, holdMs: 800 },
      { step: 1, note: 'Xét trạng thái NV033.', left: [source], right: [{ ...passed, rows: passed.rows.slice(0, 3), scope: 'Đang xét phần trích' }], marks: [ref('left', 4, 2)], rejected: [ref('left', 2)], holdMs: 700 },
      { step: 1, note: 'NV033 đã nghỉ: loại.', left: [source], right: [passed], marks: [ref('left', 4, 2)], rejected: [ref('left', 2), ref('left', 4)], holdMs: 1000 },
      { step: 2, note: 'Cùng mã vào một nhóm. BGD có 2, NS có 5 hồ sơ.', left: [sample], right: [grouped], marks: [...sampleRows.map((_, i) => ref('left', i, 1)), ...markedGroups], links: sampleGroups.map((groupIndex, i) => [ref('left', i, 1), ref('right', groupIndex, 0)]), holdMs: 3500 },
      { step: 3, note: 'SELECT đưa mã chung của cả 6 nhóm ra kết quả.', left: [grouped], right: [{ ...all, columns: [select.columns[0], ''], rows: select.rows.map(row => [row[0], '']) }], move: { from: ['left', 0, 'all', 0], to: ['right', 0, 'all', 0] }, holdMs: 1500 },
      { step: 3, note: 'COUNT(*) đếm riêng từng nhóm. AS đặt tên SoHoSo.', left: [grouped], right: [all], move: { from: ['left', 0, 'all', 1], to: ['right', 0, 'all', 1] }, holdMs: 2500 },
      ...sorting,
      { step: 4, note: 'Số hồ sơ giảm dần; nếu bằng nhau, mã phòng tăng dần.', left: [all], right: [sorted], marks: [ref('right', -1), ref('right', 0), ref('right', 5)], holdMs: 3500 },
    ],
  };
}
