import assert from 'node:assert/strict';
import type { Lesson, Story, Table } from './story-types.mts';

// 3.6: trích từ RunFlow và hai bảng ví dụ trong drawer của bài.
// Theo NV021: ba hợp đồng cùng mã → một đạt mốc → lương kỳ 2026-09.
export default function story({ steps }: Lesson): Story {
  const [, joinContract, joinPay, select] = steps;
  const joinedRow = joinPay.rows.find(row => row[0] === 'NV021');
  const selectedRow = select.rows.find(row => row[0] === 'NV021');
  assert(joinedRow && selectedRow, 'Mẫu 3.6 cần dòng NV021 từ JOIN lương và SELECT');
  const sourceIndexes = select.columns.map(column => joinPay.columns.indexOf(column));
  assert.deepEqual(sourceIndexes.map(i => joinedRow[i]), selectedRow);
  const weights = [59, 50, 107, 67, 85, 93];
  const contract = joinContract.rows.find(row => row[0] === joinedRow[0] && row[2] === joinedRow[2]);
  assert(contract, 'Mẫu 3.6 cần hợp đồng của dòng lương NV021');
  assert.deepEqual(contract.slice(0, 4), joinedRow.slice(0, 4));
  const contractPair: Table = {
    title: 'Hồ sơ – hợp đồng', scope: `Trích 1 / ${joinContract.total} cặp`,
    columns: joinContract.columns.slice(0, 4), rows: [contract.slice(0, 4)], weights: weights.slice(0, 4),
  };
  const contractFields = [0, 2, 3, 4, 5];
  const joined: Table = {
    title: 'Cặp có lương đúng kỳ', scope: `Trích 1 / ${joinPay.total} dòng`,
    columns: joinPay.columns, rows: [joinedRow], weights,
  };
  const projected: Table = {
    title: 'Sau SELECT', scope: `Trích 1 / ${select.total} dòng · 5 cột`,
    columns: select.columns, rows: [selectedRow], weights: sourceIndexes.map(i => weights[i]),
  };
  return {
    alt: 'Theo NV021 qua hồ sơ, hợp đồng tại mốc và lương kỳ 2026-09, rồi chọn cột và xếp mã.',
    caption: 'Các bảng là bản trích từ dữ liệu bài 3.6. NV021 có ba hợp đồng cùng mã nhưng chỉ HD2024-005 đạt điều kiện ngày; khoản 16457000 thuộc kỳ 2026-09.',
    scenes: [
      {
        step: 0, note: 'FROM: lấy hồ sơ; chưa xét hợp đồng hay kỳ lương.', focus: steps[0].focus,
        left: [{ title: 'NhanVien', scope: 'Trích 4 / 48 hồ sơ', columns: ['MaNV', 'HoTen'], rows: steps[0].rows }],
        right: [{ title: 'Hồ sơ để kết', scope: 'Trích 4 / 48 hồ sơ', columns: ['MaNV', 'HoTen'], rows: steps[0].rows }],
        move: { from: ['left', 0, 2], to: ['right', 0, 2] }, holdMs: 1100,
      },
      {
        step: 1, note: 'NV021 khớp cả ba mã; hai hợp đồng cũ kết thúc trước 30/09/2026.', focus: steps[1].focus,
        left: [{ title: 'Hồ sơ', scope: 'Trích 1 / 48 hồ sơ', columns: ['MaNV'], rows: [['NV021']] }],
        right: [{ title: 'HopDong', scope: 'Cả 3 hợp đồng của NV021 / 55 hợp đồng', columns: ['MaNV', 'MaHD', 'NgayBatDau', 'NgayKetThuc'], weights: [1, 1.55, 1.75, 1.75], rows: [
          ['NV021', 'HD2021-001', '2021-07-01', '2021-08-31'],
          ['NV021', 'HD2021-002', '2021-09-01', '2024-08-31'],
          ['NV021', 'HD2024-005', '2024-09-01', null],
        ] }],
        links: [[['left', 0, 0, 0], ['right', 0, 0, 0]], [['left', 0, 0, 0], ['right', 0, 1, 0]], [['left', 0, 0, 0], ['right', 0, 2, 0]]],
        rejected: [['right', 0, 0], ['right', 0, 1]], marks: [['right', 0, 2]], holdMs: 2200,
      },
      {
        step: 1, note: 'HD2024-005 bắt đầu trước mốc và chưa có ngày kết thúc: nhận cặp này.', focus: steps[1].focus,
        left: [{ title: 'Hợp đồng đạt mốc', scope: 'Trích 1 / 55 hợp đồng',
          columns: contractFields.map(i => joinContract.columns[i]), rows: [contractFields.map(i => contract[i])],
          weights: [1, 1.55, 2.1, 1.75, 1.75] }],
        right: [contractPair],
        move: { from: ['left', 0, 0, [1, 2]], to: ['right', 0, 0, [2, 3]] }, holdMs: 1400,
      },
      {
        step: 2, note: 'Cùng NV021, chỉ dòng lương kỳ 2026-09 được nhận.', focus: steps[2].focus,
        left: [
          contractPair,
          { title: 'BangLuong', scope: 'Cả 2 kỳ của NV021 / 86 dòng', columns: ['MaNV', 'KyLuong', 'ThucLinh'], rows: [['NV021', '2026-08', '17312000'], ['NV021', '2026-09', '16457000']] },
        ],
        right: [joined],
        links: [[['left', 0, 0, 0], ['left', 1, 1, 0]]], rejected: [['left', 1, 0]],
        move: { from: ['left', 1, 1, [1, 2]], to: ['right', 0, 0, [4, 5]] }, holdMs: 1800,
      },
      {
        step: 3, note: 'SELECT chuyển năm cột cùng lúc và để kỳ lương ở nguồn.',
        left: [joined], right: [projected], rejected: [['left', 0, 'all', 4]],
        moves: sourceIndexes.map((column, i) => ({ from: ['left', 0, 'all', column], to: ['right', 0, 'all', i] })),
        holdMs: 1800,
      },
      {
        step: 4, note: 'ORDER BY xếp MaNV tăng dần, rồi MaHD nếu cùng MaNV.', focus: steps[4].focus,
        left: [],
        right: [{ title: 'Sau sắp xếp', scope: 'Trích 2 / 43 dòng không liền kề · 3 / 5 cột', columns: ['MaNV', 'MaHD', 'ThucLinh'], rows: [['NV001', 'HD2024-018', '13285000'], ['NV021', 'HD2024-005', '16457000']] }],
        reorder: { table: 0, from: 1, to: 0 }, holdMs: 1600,
      },
    ],
  };
}
