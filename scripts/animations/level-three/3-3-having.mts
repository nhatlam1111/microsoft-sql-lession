import type { Lesson, Ref, Story } from './story-types.mts';

// Bài 3.3: các bảng thành viên chỉ trích; số đếm thuộc toàn nhóm sau WHERE.
export default function story({ steps }: Lesson): Story {
  const [from, where, group, having, select, order] = steps;
  const kd = group.examples![0].table!;
  const it = group.examples![1].table!;
  const source = { title: 'NhanVien', scope: 'Trích 5 / 48 hồ sơ', columns: from.columns, rows: from.rows, weights: [1, 0.7, 1.4] };
  const passed = (n: number) => ({ title: 'Qua WHERE', scope: `Trích ${n} / 45 hồ sơ`, columns: where.columns, rows: where.rows.slice(0, n), weights: [1, 0.7, 1.4] });
  const kdTable = { title: 'Nhóm KD', scope: 'Trích 5 / 13 hồ sơ', columns: kd.columns, rows: kd.rows };
  const itTable = { title: 'Nhóm IT', scope: 'Trích 5 / 10 hồ sơ', columns: it.columns, rows: it.rows };
  const groupRow = (code: string) => group.rows.find(row => row[0] === code)!;
  const kdCount = { title: 'Nhóm KD', scope: 'Đếm cả 13 hồ sơ', columns: group.columns, rows: [groupRow('KD')], weights: [1, 2] };
  const itCount = { title: 'Nhóm IT', scope: 'Đếm cả 10 hồ sơ', columns: group.columns, rows: [groupRow('IT')], weights: [1, 2] };
  const compared = { title: 'Hai nhóm để xét', scope: 'Trích 2 / 6 nhóm', columns: group.columns, rows: [groupRow('KD'), groupRow('IT')], weights: [1, 2] };
  const kept = { title: 'Nhóm qua HAVING', scope: '1 / 6 nhóm', columns: having.columns, rows: having.rows, weights: [1, 2] };
  const selected = { title: 'Hai cột báo cáo', scope: '1 dòng', columns: select.columns, rows: select.rows, weights: [1, 1] };
  const sorted = { title: 'Kết quả', scope: '1 dòng', columns: order.columns, rows: order.rows, weights: [1, 1] };
  const ref = (side: 'left' | 'right', row: number, col?: number): Ref => col === undefined ? [side, 0, row] : [side, 0, row, col];
  return {
    alt: 'WHERE loại NV020 đã nghỉ. GROUP BY gom các hồ sơ đang làm: KD có 13, IT có 10. HAVING giữ KD vì 13 lớn hơn 10, loại cả nhóm IT vì 10 không lớn hơn 10. SELECT cho KD và SoHoSo 13; ORDER BY giữ nguyên dòng duy nhất.',
    caption: 'Nguồn trích 5 trong 48 hồ sơ; các bảng KD và IT trích 5 thành viên của mỗi nhóm, số đếm tính cả nhóm. Trước ORDER BY thứ tự có thể khác hình.',
    scenes: [
      { step: 0, note: 'Nguồn có 48 hồ sơ; hình trích 5 hồ sơ.', left: [source], right: [], marks: [ref('left', -1)] },
      { step: 1, note: 'NV001 đang làm: giữ cả hồ sơ.', left: [source], right: [passed(1)], marks: [ref('left', 0, 2)], move: { from: ref('left', 0), to: ref('right', 0) } },
      { step: 1, note: 'NV002 đang làm: giữ cả hồ sơ.', left: [source], right: [passed(2)], marks: [ref('left', 1, 2)], move: { from: ref('left', 1), to: ref('right', 1) } },
      { step: 1, note: 'NV020 đã nghỉ: loại hồ sơ trước khi gom.', left: [source], right: [passed(2)], marks: [ref('left', 2, 2)], rejected: [ref('left', 2)], holdMs: 1200 },
      { step: 1, note: 'NV033 đã nghỉ: loại thêm hồ sơ này.', left: [source], right: [passed(2)], marks: [ref('left', 3, 2)], rejected: [ref('left', 2), ref('left', 3)], holdMs: 1200 },
      { step: 1, note: 'NV003 đang làm: đi tiếp; tổng cộng 45 hồ sơ.', left: [source], right: [passed(3)], marks: [ref('left', 4, 2)], rejected: [ref('left', 2), ref('left', 3)], move: { from: ref('left', 4), to: ref('right', 2) } },
      { step: 2, note: 'Các hồ sơ cùng mã KD thuộc một nhóm 13 hồ sơ.', left: [kdTable], right: [kdCount], links: kd.rows.flatMap((_, i): [Ref, Ref][] => [[ref('left', i, 1), ref('right', 0, 0)], [ref('left', i, 0), ref('right', 0, 1)]]), reveal: [ref('right', 0)] },
      { step: 2, note: 'Các hồ sơ cùng mã IT thuộc một nhóm 10 hồ sơ.', left: [itTable], right: [itCount], links: it.rows.flatMap((_, i): [Ref, Ref][] => [[ref('left', i, 1), ref('right', 0, 0)], [ref('left', i, 0), ref('right', 0, 1)]]), reveal: [ref('right', 0)] },
      { step: 3, note: 'KD: 13 > 10 đúng; IT: 10 > 10 sai, loại cả nhóm.', left: [compared], right: [], marks: [ref('left', 0)], rejected: [ref('left', 1)], holdMs: 1500 },
      { step: 3, note: 'Chỉ nhóm KD đi tiếp cùng 13 hồ sơ của nhóm.', left: [compared], right: [kept], rejected: [ref('left', 1)], move: { from: ref('left', 0), to: ref('right', 0) } },
      { step: 4, note: 'SELECT đưa mã và số đếm vào MaPB, SoHoSo.', left: [kept], right: [selected], links: [[ref('left', 0, 0), ref('right', 0, 0)], [ref('left', 0, 1), ref('right', 0, 1)]], reveal: [ref('right', 0)] },
      { step: 5, note: 'ORDER BY: chỉ một dòng nên vị trí không đổi.', left: [selected], right: [sorted], move: { from: ref('left', 0), to: ref('right', 0) }, holdMs: 3500 },
    ],
  };
}
