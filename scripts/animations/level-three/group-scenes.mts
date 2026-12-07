import type { FlowCell } from '../../../src/lib/run-flow.ts';
import type { Scene, Table } from './story-types.mts';

export function filterInPlace(step: number, from: Table, to: Table, verdict: string, note: string): Scene[] {
  const ids = (table: Table) => table.rowKeys ?? table.rows.map(row => String(row[0]));
  const keptRows = ids(to);
  const rejectedRows = ids(from).filter(key => !keptRows.includes(key));
  const scene = { step, left: [from], right: [], keptRows, rejectedRows };
  return [
    { ...scene, note: verdict, holdMs: 2200 },
    { ...scene, to, note, leadMs: 350, holdMs: 1800 },
  ];
}

export function grouping(passed: Table, departments: string[], samples: FlowCell[][]) {
  const omitted = '[… còn 4 nhóm khác]';
  const scope = passed.scope;
  const keyColumn = 'MaPB';
  const memberKeys = passed.rows.map(row => String(row[0]));
  const keysFirst: Table = {
    ...passed, columns: ['MaPB', 'MaNV', 'TrangThai'], rowKeys: memberKeys,
    rows: passed.rows.map(([employee, department, status]) => [department, employee, status]), weights: [1, 1.4, 1.5],
  };
  const arranged: Table = {
    ...keysFirst, title: 'Xếp thành viên cạnh nhau', omitted,
    rows: departments.flatMap(group => keysFirst.rows.filter(row => row[0] === group)),
    rowKeys: departments.flatMap(group => keysFirst.rows.filter(row => row[0] === group).map(row => String(row[1]))),
    scope: `Trích 2 / 6 nhóm · ${scope?.replace('Trích ', '')}`,
  };
  const grouped: Table = { ...arranged, title: 'Hai nhóm theo MaPB', mergeColumn: 0 };
  const counts: Table = {
    ...grouped, columns: [...grouped.columns, 'COUNT(*)'], weights: [1, 1.4, 1.5, 1.05],
    rows: grouped.rows.map(row => [...row, '']),
  };
  const totalKeys = departments.map(group => `total-${group}`);
  const inserted: Table = {
    ...counts, totals: totalKeys,
    rows: departments.flatMap(group => [
      ...counts.rows.filter(row => row[0] === group),
      [group, '', '', samples.find(row => row[0] === group)![1]],
    ]),
    rowKeys: departments.flatMap(group => [
      ...counts.rows.filter(row => row[0] === group).map(row => String(row[1])),
      `total-${group}`,
    ]),
  };
  const compact: Table = {
    ...counts, title: 'Hai dòng nhóm đã đếm', columns: ['MaPB', 'COUNT(*)'],
    rows: departments.map(group => samples.find(row => row[0] === group)!),
    weights: [1, 1.05], rowKeys: totalKeys, totals: totalKeys,
  };
  const groupScenes: Scene[] = [
    { step: 2, note: 'Đưa cột khóa MaPB sang trái.', left: [passed], right: [], to: keysFirst, keyColumn, holdMs: 1100 },
    { step: 2, note: 'Đưa nguyên hồ sơ cùng mã phòng về cạnh nhau.', left: [keysFirst], right: [], to: arranged, keyColumn, holdMs: 1100 },
    { step: 2, note: 'Gộp dọc MaPB. Mỗi hồ sơ vẫn có một dòng chi tiết.', left: [arranged], right: [], to: grouped, holdMs: 2000, still: true },
  ];
  function countScenes(step: number, note: string, focus: string): Scene[] {
    const countedRows = grouped.rowKeys;
    return [
      { step, focus, note: 'Mở cột COUNT(*). Mỗi thành viên góp 1 vào số đếm của phòng.', left: [grouped], right: [], to: counts, countedRows, holdMs: 1400 },
      { step, focus, note, left: [counts], right: [], to: inserted, countedRows, leadMs: 400, holdMs: 2700, still: true },
      { step, focus, note: 'Thu các dòng chi tiết, giữ số đã đếm thành một dòng cho mỗi phòng.', left: [inserted], right: [], to: compact, holdMs: 1800, still: true },
    ];
  }
  return { groupScenes, countScenes, compact };
}

export function expandedGroups(compact: Table, rows: FlowCell[][], title: string): Table {
  const allRows = [...compact.rows, ...rows.filter(row => !compact.rows.some(sample => sample[0] === row[0]))];
  return { ...compact, title, scope: '6 / 6 nhóm · đủ 45 hồ sơ', omitted: undefined, rows: allRows,
    rowKeys: allRows.map(row => `total-${row[0]}`) };
}
