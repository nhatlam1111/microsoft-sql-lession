import assert from 'node:assert/strict';
import { checkKept, rowCount } from '../../../src/lib/run-flow.ts';
import { branchSceneFile, type BranchStory } from './branch-story.mts';
import type { Lesson, Ref, Table } from './story-types.mts';

export default function subqueryIn({ steps }: Lesson): BranchStory {
  const [source, filter, project, order] = steps;
  const keys = ['NV001', 'NV012', 'NV005', 'NV013', 'NV047'];
  const sourceRows = keys.map(key => {
    const row = source.rows.find(([id]) => id === key);
    assert(row, key);
    return row;
  });
  const outer: Table = {
    title: 'Hồ sơ · NhanVien', columns: source.columns, rows: sourceRows, weights: [1, 2.3, 1],
    scope: `Trích ${sourceRows.length} trong ${rowCount(source)} hồ sơ`,
  };
  const subRows = [...filter.rows].sort(([a], [b]) => String(a).localeCompare(String(b))).map(([code]) => [code]);
  assert.equal(subRows.length, rowCount(filter));
  const codes: Table = {
    title: 'Câu con · DonNghiPhep', columns: ['MaNV'], rows: subRows,
    scope: `Đủ ${subRows.length} mã của các đơn phù hợp`,
  };
  assert(filter.checks);
  const keptRows = filter.checks.rows.filter(checkKept).map(([key]) => key);
  const rejectedRows = keys.filter(key => !keptRows.includes(key));
  const matches = outer.rows.flatMap(([key], i): [Ref, Ref][] => {
    const match = codes.rows.findIndex(row => row[0] === key);
    return match < 0 ? [] : [[['left', 0, i, 0], ['right', 0, match, 0]]];
  });
  const passing: Table = {
    ...outer, columns: project.columns, rows: outer.rows.filter(([id]) => keptRows.includes(String(id))),
    scope: `Trích ${keptRows.length} trong ${rowCount(filter)} hồ sơ còn lại`,
  };
  const sorted = { ...passing, rows: order.rows.filter(([id]) => keptRows.includes(String(id))) };
  const fromChild = filter.focus.slice(filter.focus.indexOf('SELECT dp.MaNV'), filter.focus.lastIndexOf('\n)'));

  return {
    sceneFile: branchSceneFile, height: 615,
    alt: 'Lấy danh sách mã đơn đã duyệt trong tháng 9. NV005 có trong danh sách và được giữ, NV001 bị loại. Kết quả có chín hồ sơ.',
    caption: 'Trong phần trích, mỗi mã ngoài chỉ nhận một kết quả kiểm IN. Số đơn của cùng mã không nhân số hồ sơ.',
    scenes: [
      { step: 0, left: [outer], right: [], note: 'Xét 48 hồ sơ trong NhanVien.', holdMs: 1100 },
      { step: 1, left: [outer], right: [codes], codeList: true, focus: fromChild,
        note: 'Câu con lấy các mã có đơn đã duyệt bắt đầu trong tháng 9.', still: true, holdMs: 1350 },
      { step: 1, left: [outer], right: [codes], codeList: true, focus: 'WHERE nv.MaNV IN (',
        links: matches, keptRows, rejectedRows, keyColumn: 'MaNV', still: true,
        note: 'NV005 có mã đối chiếu; NV001 thiếu mã nên bị gạch. Cả bảng giữ 9 hồ sơ.', holdMs: 1500 },
      { step: 1, left: [outer], right: [codes], codeList: true, focus: 'WHERE nv.MaNV IN (',
        keptRows, rejectedRows, to: passing, pendingScope: 'Đang thu 2 hồ sơ trượt trong phần trích',
        note: 'Thu các hồ sơ trượt. Mỗi hồ sơ đạt giữ một dòng.', holdMs: 950 },
      { step: 2, left: [passing], right: [], note: 'Giữ MaNV, HoTen và MaPB của các hồ sơ đã qua IN.' },
      { step: 3, left: [passing], right: [], to: sorted, keyColumn: 'MaNV',
        note: 'Xếp MaNV tăng dần trong danh sách 9 hồ sơ.', holdMs: 2650 },
    ],
  };
}
