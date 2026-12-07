import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import { arrive, example, rowAt, settle, table, takeRows } from './join-scenes.mts';
import type { Lesson, Ref, Scene, Story, Table } from './story-types.mts';

// Six remaining KT rows from the verified WHERE result. The MDX table shows the first ten rows.
const remainingKT = [
  ['NV005', 29297000], ['NV014', 22694000], ['NV018', 13285000],
  ['NV026', 13285000], ['NV034', 9180000], ['NV042', 9180000],
].map(([employee, pay]) => [`${employee}/2026-09`, 'KT', employee, '2026-09', pay]);

export default function windowAggregate({ steps }: Lesson): Story {
  const [from, join, where, select, order] = steps;
  const selected = where.rows;
  const discarded = join.rows.slice(1, 4);
  const firstIT = selected[0];
  const firstKT = selected.at(-1)!;
  const otherIT = selected.slice(1, -1).reverse();
  const sourceRows = [firstIT, firstKT, ...discarded, ...otherIT.slice(0, 3)];
  const source = { ...table({ columns: from.columns, rows: sourceRows.map(row => row.slice(2)) }, 'BangLuong AS bl',
    `Trích ${sourceRows.length} / ${rowCount(from)} dòng lương`, ['MaNV', 'KyLuong']), compactRows: true };
  const employeeRows = [...new Map(sourceRows.map(([, department, employee]) => [employee, [employee, department]])).values()];
  for (const row of example(join, 'MaPB').rows) assert.deepEqual(employeeRows.find(([employee]) => employee === row[0]), row);
  const employees = { ...table({ columns: ['MaNV', 'MaPB'], rows: employeeRows }, 'NhanVien AS nv',
    `Trích ${employeeRows.length} hồ sơ có mã trong bảng lương bên trái`), compactRows: true };
  const joined: Table = {
    title: 'Sau INNER JOIN', scope: `Trích ${sourceRows.length} / ${rowCount(join)} cặp`, columns: join.columns.slice(1),
    rows: sourceRows.map(row => row.slice(1)), rowKeys: source.rowKeys, weights: [0.85, 1, 1.2, 1.3], compactRows: true,
  };
  const employeeIndexes = joined.rows.map(([, employee]) => rowAt(employees, 0, employee));
  const links: [Ref, Ref][] = employeeIndexes.map((employeeIndex, index) => [
    ['left', 0, index, 0], ['right', 0, employeeIndex, 0],
  ]);
  const joinInputs = { step: 1, left: [source], right: [employees] };
  const scope = (count: number) => `Đã có ${count} / ${sourceRows.length} cặp trong phần trích`;
  const arrivals = employeeIndexes.map((employeeIndex, row): Scene => {
    const [department, employee, period] = joined.rows[row];
    const last = row === links.length - 1;
    return { ...joinInputs,
      joinTable: last ? joined : takeRows(joined, [...links.keys()].slice(0, row + 1), scope(row + 1)),
      ...arrive(source, employees, joined, row, [[['left', row, 0, 1, 2], [1, 2, 3]], [['right', employeeIndex, 1], [0]]]),
      accepted: [['left', 0, row], ['right', 0, employeeIndex]],
      inFlightScope: scope(row),
      note: `Dòng ${employee} kỳ ${period} nhận MaPB ${department} từ hồ sơ cùng mã.`,
      leadMs: row === 0 ? 160 : 100, holdMs: last ? 650 : row < 3 ? 350 : 230 };
  });
  const keptSample = sourceRows.filter(([key]) => selected.some(([shown]) => shown === key));
  const whereTable = (rows: typeof sourceRows, title: string, scope: string): Table => ({
    ...joined, title, scope, rows: rows.map(row => row.slice(1)),
    rowKeys: rows.map(([, , employee, period]) => JSON.stringify([employee, period])),
  });
  const filtered = { ...whereTable(keptSample, 'Sau WHERE', `Trích ${keptSample.length} / ${rowCount(where)} dòng đạt`),
    omitted: '[… còn 11 dòng IT và KT qua lọc]' };
  const all = [firstIT, firstKT, ...remainingKT, ...otherIT];
  const expanded = whereTable(all, 'Sau WHERE', 'Đủ 16 dòng qua lọc · IT 9 dòng · KT 7 dòng');
  const arranged = whereTable(['IT', 'KT'].flatMap(department => all.filter(row => row[1] === department)),
    'Hai phân vùng theo MaPB', 'Đủ 16 dòng · một phân vùng cho mỗi phòng');
  const partitioned = { ...arranged, mergeColumn: 0 };
  assert.equal(partitioned.rows.length, rowCount(where));
  assert.equal(new Set(partitioned.rowKeys).size, rowCount(where));
  const totals = new Map(['IT', 'KT'].map(department => {
    const rows = partitioned.rows.filter(([room]) => room === department);
    return [department, [rows.reduce((sum, row) => sum + Number(row[3]), 0), rows.length]];
  }));
  assert.deepEqual([...totals], [['IT', [153745000, 9]], ['KT', [110206000, 7]]]);
  const result = partitioned.rows.map(row => [...row, ...totals.get(String(row[0]))!]);
  const fields = [...joined.columns, ...select.columns.slice(3)];
  const weights = [0.62, 0.75, 0.85, 1, 1.75, 1.75];
  const filled = (sums: string[], counts: string[]): Table => ({
    ...partitioned, columns: fields, weights,
    rows: result.map(row => row.map((value, index) =>
      index < 4 || (index === 4 ? sums : counts).includes(String(row[0])) ? value : '')),
  });
  // The displayed MaPB is merged, so the later rows in each partition have one less physical cell.
  const ref = (row: number, column: number): Ref => {
    const start = result.findIndex(candidate => candidate[0] === result[row][0]);
    return ['left', 0, row, row === start ? column : column - 1];
  };
  function calculation(department: string, column: number, state: Table, note: string): Scene {
    const rows = result.flatMap(([room], row) => room === department ? [row] : []);
    const first = rows[0];
    const output = ref(first, column);
    const sourceColumn = column === 4 ? 3 : 1;
    return { step: 3, focus: column === 4 ? 'SUM(bl.ThucLinh)' : 'COUNT(*)', left: [state], right: [],
      accepted: rows.map(row => ref(row, sourceColumn)), marks: [ref(first, 0)],
      move: { from: ref(first, sourceColumn), to: output, text: String(result[first][column]) },
      reveal: rows.map(row => ref(row, column)), note, leadMs: 500, holdMs: 2200, still: true };
  }
  const computed = filled(['IT', 'KT'], ['IT', 'KT']);
  const projected = {
    ...computed, title: 'Sau SELECT', scope: 'Đủ 16 dòng · 5 cột báo cáo', columns: select.columns,
    weights: weights.filter((_, index) => index !== 2), rows: computed.rows.map(row => row.filter((_, index) => index !== 2)),
    mergeColumn: undefined,
  };
  const orderedRows = [...projected.rows].sort(([a, b], [c, d]) =>
    String(a).localeCompare(String(c), 'en') || String(b).localeCompare(String(d), 'en'));
  assert.deepEqual(orderedRows.slice(0, select.rows.length), select.rows);
  assert.deepEqual(orderedRows.slice(0, order.rows.length), order.rows);
  const ordered = { ...projected, title: 'Đối chiếu thực lĩnh theo phòng', rows: orderedRows,
    rowKeys: orderedRows.map(([, employee]) => JSON.stringify([employee, '2026-09'])) };

  return {
    layout: 'join', height: 950,
    alt: 'Sau khi lọc kỳ tháng 9, 16 dòng chia thành IT 9 dòng và KT 7 dòng. Mỗi khoản thực lĩnh giữ nguyên. Hai phép cửa sổ ghi tổng 153745000 và số 9 ở từng dòng IT, tổng 110206000 và số 7 ở từng dòng KT.',
    caption: 'Từ phần trích bảng lương và hồ sơ, theo NV007 qua JOIN và WHERE. Bảng mở ra đủ 16 dòng trước khi cộng và đếm theo phòng. Cuối cùng đủ 16 dòng được trình bày theo MaPB rồi MaNV.',
    scenes: [
      { step: 0, left: [source], right: [], note: 'Đọc hai kỳ lương. Theo MaNV cùng KyLuong của từng dòng trong phần trích.', holdMs: 1700 },
      { ...joinInputs, focus: 'nv.MaNV = bl.MaNV', links, accepted: links.flat(),
        note: 'Đối chiếu MaNV. Hai kỳ của NV001 dùng cùng hồ sơ KT. NV007 lấy phòng IT.', holdMs: 2200, still: true },
      ...arrivals,
      settle(1, source, employees, joined, 'Các cặp đã hiện ở bảng vừa kết. Toàn phép kết có 86 dòng.'),
      ...filterInPlace(2, joined, filtered,
        'NV001 kỳ 08 trượt điều kiện kỳ. NV004 kỳ 09 trượt điều kiện phòng, kỳ 08 trượt cả hai.',
        'Thu ba dòng trượt trong phần trích. NV007 và NV001 kỳ 09 vẫn ở đúng chỗ tương đối.'),
      { step: 2, left: [filtered], right: [], to: expanded,
        note: 'Đưa 11 dòng IT và KT còn lại từ kết quả WHERE vào bảng. Đủ 16 dòng trước khi chia nhóm.', holdMs: 2100 },
      { step: 3, focus: 'PARTITION BY nv.MaPB', left: [expanded], right: [], to: arranged, keyColumn: 'MaPB',
        note: 'Đưa các dòng cùng MaPB về cạnh nhau. Bảng vẫn có 16 dòng.', holdMs: 1150 },
      { step: 3, focus: 'PARTITION BY nv.MaPB', left: [arranged], right: [], to: partitioned, keyColumn: 'MaPB',
        note: 'Gộp dọc ô mã phòng để thấy đủ 9 dòng IT và 7 dòng KT.', holdMs: 1400 },
      { step: 3, focus: 'PARTITION BY nv.MaPB', left: [partitioned], right: [], to: filled([], []),
        note: 'Mở hai cột chỉ tiêu cạnh từng dòng lương. Ngay trước phép tính, cả hai cột còn trống.', holdMs: 1300 },
      calculation('IT', 4, filled(['IT'], []), 'Cộng đủ 9 khoản thực lĩnh IT. Ghi 153745000 cạnh NV007 và lặp ở các dòng IT.'),
      calculation('IT', 5, filled(['IT'], ['IT']), 'Đếm đủ 9 dòng IT. Ghi số 9 cạnh từng dòng IT.'),
      calculation('KT', 4, filled(['IT', 'KT'], ['IT']), 'Cộng riêng 7 khoản thực lĩnh KT. Ghi 110206000 cạnh từng dòng KT.'),
      calculation('KT', 5, computed, 'Đếm đủ 7 dòng KT. Mỗi dòng nhận 7 và giữ nguyên khoản thực lĩnh riêng.'),
      { step: 3, focus: 'SELECT nv.MaPB, bl.MaNV, bl.ThucLinh,', left: [computed], right: [], to: projected,
        note: 'Thu KyLuong khỏi báo cáo. Giữ số của từng dòng và của phòng.', holdMs: 1150 },
      { step: 3, focus: 'SELECT nv.MaPB, bl.MaNV, bl.ThucLinh,', left: [projected], right: [],
        note: 'SELECT trả MaPB trên từng dòng. Cả 16 dòng giữ khoản thực lĩnh và hai chỉ tiêu đã tính.', holdMs: 1350 },
      { step: 4, left: [projected], right: [], to: ordered, keyColumn: 'MaNV',
        note: 'IT trước KT. Trong mỗi phòng, xếp theo MaNV tăng dần. Báo cáo vẫn đủ 16 dòng.', holdMs: 3100 },
    ],
  };
}
