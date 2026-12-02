import type { Lesson, Ref, Story } from './story-types.mts';

// Bài 3.3: các bảng thành viên chỉ trích; số đếm thuộc toàn nhóm sau WHERE.
export default function story({ steps }: Lesson): Story {
  const [from, where, group, having, select, order] = steps;
  const kd = group.examples![0].table!;
  const it = group.examples![1].table!;
  const source = { title: 'NhanVien', scope: 'Trích 5 / 48 hồ sơ', columns: from.columns, rows: from.rows, weights: [1, 0.7, 1.4] };
  const passed = (n: number) => ({ title: 'Qua WHERE', scope: `Trích ${n} / 45 hồ sơ`, columns: where.columns, rows: where.rows.slice(0, n), weights: [1, 0.7, 1.4] });
  const sampleRows = [...kd.rows.slice(0, 2), ...it.rows.slice(0, 2)];
  const sample = { title: 'Hồ sơ qua WHERE', scope: 'Trích 4 / 45 hồ sơ', columns: kd.columns, rows: [...sampleRows, ['[...]', '']], weights: [1, 1] };
  const compared = { title: 'Sáu nhóm', scope: 'Đếm đủ 45 hồ sơ', columns: group.columns, rows: group.rows, weights: [1, 2] };
  const kdIndex = group.rows.findIndex(row => row[0] === 'KD');
  const itIndex = group.rows.findIndex(row => row[0] === 'IT');
  const excluded = group.rows.flatMap((row, index) => having.rows.some(keptRow => keptRow[0] === row[0]) ? [] : [index]);
  const kept = { title: 'Nhóm qua HAVING', scope: '1 / 6 nhóm', columns: having.columns, rows: having.rows, weights: [1, 2] };
  const selected = { title: 'Hai cột báo cáo', scope: '1 dòng', columns: select.columns, rows: select.rows, weights: [1, 1] };
  const sorted = { title: 'Kết quả', scope: '1 dòng', columns: order.columns, rows: order.rows, weights: [1, 1] };
  const ref = (side: 'left' | 'right', row: number, col?: number): Ref => col === undefined ? [side, 0, row] : [side, 0, row, col];
  return {
    alt: 'WHERE loại NV020 đã nghỉ. GROUP BY gom các hồ sơ đang làm: KD có 13, IT có 10. HAVING giữ KD vì 13 lớn hơn 10, loại cả nhóm IT vì 10 không lớn hơn 10. SELECT cho KD và SoHoSo 13; ORDER BY giữ nguyên dòng duy nhất.',
    caption: 'Nguồn trích 5 trong 48 hồ sơ. Cảnh GROUP BY trích 4 trong 45 hồ sơ qua WHERE. Dòng [...] đại diện cho các hồ sơ còn lại. Số đếm tính đủ 45 hồ sơ. Trước ORDER BY thứ tự có thể khác hình.',
    scenes: [
      { step: 0, note: 'Nguồn có 48 hồ sơ; hình trích 5 hồ sơ.', left: [source], right: [], marks: [ref('left', -1)] },
      { step: 1, note: 'NV001 đang làm: giữ cả hồ sơ.', left: [source], right: [passed(1)], marks: [ref('left', 0, 2)], move: { from: ref('left', 0), to: ref('right', 0) } },
      { step: 1, note: 'NV002 đang làm: giữ cả hồ sơ.', left: [source], right: [passed(2)], marks: [ref('left', 1, 2)], move: { from: ref('left', 1), to: ref('right', 1) } },
      { step: 1, note: 'NV020 đã nghỉ: loại hồ sơ trước khi gom.', left: [source], right: [passed(2)], marks: [ref('left', 2, 2)], rejected: [ref('left', 2)], holdMs: 1200 },
      { step: 1, note: 'NV033 đã nghỉ: loại thêm hồ sơ này.', left: [source], right: [passed(2)], marks: [ref('left', 3, 2)], rejected: [ref('left', 2), ref('left', 3)], holdMs: 1200 },
      { step: 1, note: 'NV003 đang làm: đi tiếp; tổng cộng 45 hồ sơ.', left: [source], right: [passed(3)], marks: [ref('left', 4, 2)], rejected: [ref('left', 2), ref('left', 3)], move: { from: ref('left', 4), to: ref('right', 2) } },
      { step: 2, note: 'Gom 45 hồ sơ thành 6 nhóm theo mã phòng.', left: [sample], right: [compared], marks: [...sampleRows.map((_, i) => ref('left', i, 1)), ref('right', kdIndex), ref('right', itIndex)], links: sampleRows.map((row, i): [Ref, Ref] => [ref('left', i, 1), ref('right', row[1] === 'KD' ? kdIndex : itIndex, 0)]), holdMs: 3000 },
      { step: 3, note: 'KD: 13 > 10 đúng; IT: 10 > 10 sai, loại cả nhóm.', left: [compared], right: [], marks: [ref('left', kdIndex)], rejected: excluded.map(i => ref('left', i)), holdMs: 2000 },
      { step: 3, note: 'Chỉ nhóm KD đi tiếp cùng 13 hồ sơ của nhóm.', left: [compared], right: [kept], rejected: excluded.map(i => ref('left', i)), move: { from: ref('left', kdIndex), to: ref('right', 0) } },
      { step: 4, note: 'SELECT đưa mã và số đếm vào MaPB, SoHoSo.', left: [kept], right: [selected], links: [[ref('left', 0, 0), ref('right', 0, 0)], [ref('left', 0, 1), ref('right', 0, 1)]], reveal: [ref('right', 0)] },
      { step: 5, note: 'ORDER BY: chỉ một dòng nên vị trí không đổi.', left: [selected], right: [sorted], move: { from: ref('left', 0), to: ref('right', 0) }, holdMs: 3500 },
    ],
  };
}
