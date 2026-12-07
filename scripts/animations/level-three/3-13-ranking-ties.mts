import assert from 'node:assert/strict';
import type { Lesson, Story, Table } from './story-types.mts';

export default function rankingTies({ steps }: Lesson): Story {
  const [where, select] = steps;
  const [a, b, c, d] = select.rows;
  assert(a[2] === b[2] && c[2] === d[2] && a[2] !== c[2]);
  assert.deepEqual(select.rows.map(row => row.slice(3)), [[1, 1, 1, 1], [2, 1, 1, 1], [3, 3, 2, 2], [4, 3, 2, 3]]);
  const weights = [1.25, 0.8, 1.2, 0.85, 0.65, 1.15, 0.7];
  const source: Table = {
    title: 'HopDong sau WHERE', scope: 'Đủ 4 hợp đồng được chọn · hai cặp cùng ngày',
    columns: where.columns, weights: weights.slice(0, 3), rows: where.rows,
  };
  const withColumns = (count: number, title: string): Table => ({
    ...source, title, columns: select.columns.slice(0, count), weights: weights.slice(0, count),
    rows: select.rows.map(row => row.slice(0, count)),
  });
  const rowNumber = withColumns(4, 'Đánh số từng hợp đồng');
  const rank = { ...withColumns(5, 'Đồng hạng theo ngày'), mergeColumn: 2 };
  const denseRank = { ...withColumns(6, 'Đồng hạng theo ngày'), mergeColumn: 2 };
  const tiles = withColumns(7, 'Bốn cách tính trên cùng bốn dòng');

  return {
    layout: 'single', height: 550,
    alt: 'Bốn hợp đồng nhận số thứ tự 1, 2, 3, 4. Hai cặp cùng ngày nhận RANK 1, 1, 3, 3 và DENSE_RANK 1, 1, 2, 2. NTILE của bốn dòng lần lượt là 1, 1, 2, 3.',
    caption: 'Bốn hợp đồng được chọn theo MaHD. Chúng được tính chung. RANK và DENSE_RANK so ngày bắt đầu, còn ROW_NUMBER và NTILE dùng thêm MaHD để phân định vị trí.',
    scenes: [
      { step: 0, left: [source], right: [],
        note: 'WHERE giữ đúng bốn mã hợp đồng. Mỗi ngày trong bảng có hai dòng.', holdMs: 1750 },
      { step: 1, focus: 'ROW_NUMBER() OVER (ORDER BY NgayBatDau DESC, MaHD DESC)', left: [source], right: [],
        to: rowNumber, note: 'Ngày giảm dần, cùng ngày dùng MaHD. Bốn dòng nhận số 1, 2, 3, 4.', still: true, holdMs: 2350 },
      { step: 1, focus: 'RANK() OVER (ORDER BY NgayBatDau DESC)', left: [rowNumber], right: [],
        to: rank, keyColumn: 'NgayBatDau', note: 'So ngày: hai dòng đầu cùng hạng 1. Vị trí tiếp theo là 3, nên cặp sau cùng hạng 3.', still: true, holdMs: 2600 },
      { step: 1, focus: 'DENSE_RANK() OVER (ORDER BY NgayBatDau DESC)', left: [rank], right: [],
        to: denseRank, keyColumn: 'NgayBatDau', note: 'Đếm ngày khác nhau: cặp đầu cùng hạng 1, cặp sau cùng hạng 2.', still: true, holdMs: 2400 },
      { step: 1, focus: 'NTILE(3) OVER (ORDER BY NgayBatDau DESC, MaHD DESC)', left: [denseRank], right: [],
        to: tiles, note: 'Chia theo vị trí thành 2 + 1 + 1 dòng. Cặp cùng ngày 2023-06-01 vào hai nhóm khác nhau.', holdMs: 2800 },
      { step: 2, left: [tiles], right: [],
        note: 'Bảng trả về vẫn có bốn dòng, xếp ngày giảm dần rồi MaHD giảm dần.', holdMs: 2900 },
    ],
  };
}
