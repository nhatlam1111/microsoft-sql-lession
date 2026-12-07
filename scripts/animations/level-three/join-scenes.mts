import assert from 'node:assert/strict';
import type { FlowCell, FlowStep } from '../../../src/lib/run-flow.ts';
import type { Ref, Scene, Table } from './story-types.mts';

const widths: Record<string, number> = {
  MaNV: 1, HoTen: 1.9, MaHD: 1.5, MaPB: 0.8, TenPB: 1.65, NgayVaoLam: 1.5,
  MaQuanLy: 1.3, MaNVPhiaQL: 1.65, HoTenPhiaQL: 2, QuanLyTrucTiep: 2.1,
  LoaiHD: 2.3, NgayBatDau: 1.42, NgayKetThuc: 1.48, KyLuong: 1.05, ThucLinh: 1.28,
};

export function table(data: Pick<Table, 'columns' | 'rows'>, title: string, scope: string, keys = ['MaNV']): Table {
  const columns = keys.map(key => data.columns.indexOf(key));
  const rowKeys = data.rows.map(row => JSON.stringify(columns.map(column => row[column])));
  assert(new Set(rowKeys).size === rowKeys.length, `Khóa dòng bị trùng: ${title}`);
  return { ...data, title, scope, rowKeys, weights: data.columns.map(column => widths[column] ?? 1) };
}

export function stepTable(step: FlowStep, title: string, rows = step.rows, keys?: string[]): Table {
  return table({ columns: step.columns, rows }, title, rows.length === step.total ?
    `Đủ ${step.total} dòng` : `Trích ${rows.length} / ${step.total} dòng`, keys);
}

export function takeRows(input: Table, indexes: number[], scope: string): Table {
  return { ...input, rows: indexes.map(index => input.rows[index]), rowKeys: indexes.map(index => input.rowKeys![index]), scope };
}

export function example(step: FlowStep, key: string) {
  const source = step.examples?.find(item => item.table?.columns.includes(key))?.table;
  assert(source, `Thiếu bảng mẫu với ${key} ở ${step.clause}`);
  return source;
}

export function rowAt(data: Pick<Table, 'rows'>, column: number, value: FlowCell): number {
  const index = data.rows.findIndex(row => row[column] === value);
  assert(index >= 0, `Thiếu khóa ${value} ở cột ${column + 1}`);
  return index;
}

type Input = [side: 'left' | 'right', row: number, ...columns: number[]];

// Match a complete output row to the values copied from its sources and the holes filled by LEFT JOIN.
export function arrive(left: Table, right: Table | undefined, joined: Table, row: number, fields: [Input, number[]][], nulls: number[] = []) {
  const output: FlowCell[] = Array(joined.columns.length);
  const moves = fields.flatMap(([[side, index, ...columns], target]) => {
    const source = side === 'left' ? left : right;
    assert(source && columns.length === target.length, 'Số ô nguồn và đích phải khớp');
    return target.map((column, i) => {
      output[column] = source.rows[index][columns[i]];
      return { from: [side, 0, index, columns[i]], to: ['working', 0, row, column] } as NonNullable<Scene['moves']>[number];
    });
  });
  for (const column of nulls) output[column] = null;
  assert.deepEqual(output, joined.rows[row], `Ô nguồn không khớp dòng kết ${row + 1}`);
  return { moves, reveal: nulls.map((column): Ref => ['working', 0, row, column]) };
}

export function settle(step: number, left: Table, right: Table, joinTable: Table, note: string): Scene {
  return { step, left: [left], right: [right], joinTable, note, settleJoin: true, leadMs: 360, holdMs: 1850 };
}

export function project(input: Table, step: FlowStep, indices = step.columns.map(column => input.columns.indexOf(column))) {
  const rows = input.rows.map(row => indices.map(index => row[index]));
  for (const row of rows) assert(step.rows.some(sample => JSON.stringify(sample) === JSON.stringify(row)), 'Thiếu dòng SELECT trong MDX');
  return { ...input, title: 'Sau SELECT', columns: step.columns, rows, weights: indices.map(index => input.weights![index]) };
}

export function sortInPlace(step: number, source: Table, targets: Table['rows'], note: string): Scene[] {
  assert.equal(targets.length, source.rows.length);
  const current = [...source.rows.keys()];
  let from = source;
  const scenes: Scene[] = [];
  targets.forEach((target, to) => {
    const index = current.findIndex((i, position) => position >= to && JSON.stringify(source.rows[i]) === JSON.stringify(target));
    assert(index >= 0, 'Mẫu ORDER BY phải có đúng các dòng từ SELECT');
    if (index === to) return;
    current.splice(to, 0, current.splice(index, 1)[0]);
    const next = { ...takeRows(source, current, source.scope!), title: 'Đang sắp xếp' };
    scenes.push({ step, note: `Đưa ${target[0]} lên vị trí ${to + 1} trong phần trích.`, left: [from], right: [], to: next,
      keyColumn: 'MaNV', movingRow: next.rowKeys![to], holdMs: 500 });
    from = next;
  });
  scenes.push({ step, note, left: [{ ...from, title: 'Tăng dần theo MaNV' }], right: [], holdMs: 3000 });
  return scenes;
}
