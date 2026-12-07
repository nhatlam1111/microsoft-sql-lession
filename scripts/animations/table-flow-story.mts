import assert from 'node:assert/strict';
import type { FlowCell, FlowStep } from '../../src/lib/run-flow.ts';
import { storyboard, type Table } from './storyboard.mts';

export type Cell = FlowCell | { pending: true };

export interface TableState {
  columns: string[];
  headings?: string[];
  keys: string[];
  rows: Cell[][];
  total: number;
  totalColumns: number;
  addedColumns?: number;
}

export interface TableBeat {
  focus: string;
  note: string;
  state: TableState;
  to?: TableState;
  kept?: string[];
  removed?: string[];
  marked?: string[];
  columns?: string[];
  cutoff?: string;
  aliases?: boolean;
  sorted?: boolean;
  movingKey?: string;
  positions: number;
  leadMs: number;
  holdMs: number;
  still?: { file: string; step: number; alt: string };
}

export interface TableFlowStory {
  query: string;
  height: number;
  widths?: Record<string, number>;
  sqlFontSize?: number;
  caption: string;
  alt: string;
  timings: TableBeat[];
}

export function tableState(table: Table, keys = table.rows.map(row => String(row[0]))): TableState {
  assert.equal(keys.length, table.rows.length);
  assert.equal(new Set(keys).size, keys.length, 'Mỗi dòng minh họa cần một khóa riêng.');
  return { ...table, keys };
}

export function still(step: number, file: string, alt: string) {
  return { file: `${file}.png`, step, alt };
}

export function hold(focus: string, state: TableState, note: string, image?: TableBeat['still'], emphasis: Partial<TableBeat> = {}): TableBeat {
  return { positions: 2, leadMs: 1200, holdMs: 800, focus, state, note, still: image, ...emphasis };
}

export function change(focus: string, state: TableState, to: TableState, note: string, emphasis: Partial<TableBeat> = {}): TableBeat {
  return { positions: 11, leadMs: 350, holdMs: 1000, focus, state, to, note, ...emphasis };
}

export function sortChanges(focus: string, state: TableState, to: TableState, note: string, emphasis: Partial<TableBeat> = {}): TableBeat[] {
  let working = state;
  const moves: TableBeat[] = [];
  for (const [index, key] of to.keys.entries()) {
    const oldIndex = working.keys.indexOf(key);
    assert(oldIndex >= index);
    if (oldIndex === index) continue;
    const next = { ...working, keys: [...working.keys], rows: [...working.rows] };
    next.keys.splice(index, 0, ...next.keys.splice(oldIndex, 1));
    next.rows.splice(index, 0, ...next.rows.splice(oldIndex, 1));
    moves.push(change(focus, working, next, note, { ...emphasis, sorted: true, movingKey: key, positions: 9, leadMs: 180, holdMs: 350, still: undefined }));
    working = next;
  }
  assert.deepEqual(working.rows, to.rows);
  const last = moves.at(-1);
  if (!last) return [hold(focus, to, note, emphasis.still, emphasis)];
  last.to = to;
  last.holdMs = emphasis.holdMs ?? 1000;
  last.still = emphasis.still;
  return moves;
}

// Give identical projected tuples different drawing keys through DISTINCT and sorting.
function tupleKeys(from: TableState, rows: Cell[][]) {
  return rows.map(row => {
    const index = from.rows.findIndex(other => other.every((value, i) => value === row[i]));
    assert(index >= 0);
    return from.keys[index];
  });
}

export function tableFlowStory(id: '2-5-null' | '2-6-distinct', query: string, steps: FlowStep[]): TableFlowStory {
  const scenes = storyboard(id, query, steps);
  const source = scenes[0];
  const from = tableState(source.left);
  const opening = hold(source.focus, from, 'Chọn bảng NhanVien làm nguồn.',
    still(source.step, source.file, `Bảng NhanVien. Hình trích ${from.rows.length} hồ sơ và ${from.columns.length} cột.`));
  if (id === '2-5-null') {
    const [, where, select, order] = scenes;
    const filtered = tableState(where.right!);
    const computed = tableState({ ...select.right!, columns: ['MaNV', 'HoTen', 'EmailKetQua'] });
    const sorted = tableState({ ...order.right!, columns: computed.columns });
    const removed = from.keys.filter(key => !filtered.keys.includes(key));
    const email = filtered.columns.indexOf('Email');
    const resultColumn = 'EmailKetQua';
    const emailValues = computed.rows.map(row => row[2]);
    assert.deepEqual(filtered.keys, ['NV044', 'NV008']);
    assert.deepEqual(removed, ['NV033', 'NV045']);
    assert.equal(filtered.rows[0][email], null);
    assert.equal(emailValues[0], '(chưa có)');
    assert.equal(emailValues[1], filtered.rows[1][email]);

    const calculate = (revealed: number): TableState => ({
      ...filtered,
      columns: [...filtered.columns, resultColumn],
      headings: [...filtered.columns, 'Email kết quả'],
      rows: filtered.rows.map((row, i) => [...row, i < revealed ? emailValues[i] : { pending: true }]),
      addedColumns: 1,
    });
    const projected: TableState = { ...computed, headings: ['MaNV', 'HoTen', 'Email kết quả'] };
    const named = { ...computed, headings: select.aliases };
    const ordered = { ...sorted, headings: select.aliases };
    const filterMarks = { kept: filtered.keys, removed, columns: ['MaPB', 'NgayNghiViec'] };
    const calculation = { columns: ['Email', resultColumn] };
    const [missing, retained] = filtered.keys;
    return {
      query, height: 650,
      caption: 'Hình trích bốn hồ sơ. Bảng cho thấy hai điều kiện WHERE và cột Email kết quả do COALESCE tạo trên từng hồ sơ.',
      alt: `NV033 và NV045 bị lọc. NV044 nhận (chưa có), NV008 giữ email. Kết quả toàn bộ có ${sorted.total} hồ sơ.`,
      timings: [
        opening,
        hold(where.focus, from, 'NV033 đã có ngày nghỉ. NV045 khác phòng. NV044 và NV008 đạt cả hai điều kiện.', undefined, filterMarks),
        change(where.focus, from, filtered, `Thu hai dòng bị loại. Toàn bộ có ${filtered.total}/${from.total} hồ sơ qua lọc.`,
          { ...filterMarks, still: still(where.step, where.file, 'WHERE giữ NV044 và NV008 trong phần trích, đủ năm cột đầu vào.') }),
        change(select.focus, filtered, calculate(0), 'Mở cột để ghi kết quả COALESCE bên cạnh dữ liệu nguồn.'),
        change(select.focus, calculate(0), calculate(1), `${missing}: Email là NULL nên lấy nhãn (chưa có).`, { ...calculation, marked: [missing], holdMs: 1800 }),
        change(select.focus, calculate(1), calculate(2), `${retained}: Email có giá trị nên giữ nguyên.`, { ...calculation, marked: [retained], holdMs: 1700 }),
        change(select.focus, calculate(2), projected, 'Giữ mã, họ tên và Email kết quả. Thu các cột nguồn ngoài SELECT.'),
        change(select.focus, projected, named, 'Đặt tiêu đề tiếng Việt và giữ nguyên giá trị.', { aliases: true,
          still: still(select.step, select.file, 'COALESCE đặt (chưa có) cho NV044. NV008 giữ email. SELECT có ba cột.') }),
        change(order.focus, named, ordered, `MaNV ASC đưa ${retained} lên trước ${missing}.`, { sorted: true, movingKey: retained, columns: ['MaNV'], holdMs: 2600,
          still: still(order.step, order.file, `ORDER BY xếp mã tăng dần. Kết quả toàn bộ vẫn có ${sorted.total} hồ sơ.`) }),
      ],
    };
  }

  const [, select, distinct, order] = scenes;
  const pairs = tableState(select.right!, from.keys);
  const unique = tableState(distinct.right!, tupleKeys(pairs, distinct.right!.rows));
  const sorted = tableState(order.right!, tupleKeys(unique, order.right!.rows));
  const dupes = pairs.keys.filter(key => !unique.keys.includes(key));
  assert.equal(dupes.length, 1, 'Ví dụ DISTINCT cần đúng một bản sao để theo dõi.');
  const index = pairs.keys.indexOf(dupes[0]);
  const original = tupleKeys(pairs, [pairs.rows[index]])[0];
  const targetIndex = pairs.keys.indexOf(original) + 1;
  const adjacent: TableState = { ...pairs, keys: [...pairs.keys], rows: [...pairs.rows] };
  adjacent.keys.splice(targetIndex, 0, ...adjacent.keys.splice(index, 1));
  adjacent.rows.splice(targetIndex, 0, ...adjacent.rows.splice(index, 1));
  const group = [original, dupes[0]];
  const label = pairs.rows[index].join(' / ');
  return {
    query, height: 550,
    caption: 'Hình trích năm hồ sơ để so cả cặp MaPB và MaCD. Nhãn phạm vi ghi số cặp của toàn bộ kết quả.',
    alt: `SELECT giữ cặp MaPB và MaCD. DISTINCT thu một bản sao của cặp ${label} rồi ORDER BY sắp kết quả. Toàn bộ có ${sorted.total} cặp.`,
    timings: [
      opening,
      change(select.focus, from, pairs, 'Giữ cặp MaPB và MaCD trên từng dòng. Các bản sao vẫn còn.',
        { still: still(select.step, select.file, 'SELECT lấy MaPB và MaCD. Hai dòng có cặp KD / CV vẫn còn trong hình.') }),
      change(distinct.focus, pairs, adjacent, `So cả hai ô. Hai dòng ${label} được đặt cạnh nhau; KD / CVC là cặp khác.`,
        { marked: group, sorted: true, movingKey: dupes[0], holdMs: 1800 }),
      change(distinct.focus, adjacent, unique, `Thu bản sao của ${label}. Toàn bộ có ${unique.total} cặp khác nhau.`,
        { kept: [original], removed: dupes, holdMs: 2100,
          still: still(distinct.step, distinct.file, `DISTINCT giữ một dòng cho mỗi cặp đầy đủ. Toàn bộ có ${unique.total} cặp.`) }),
      ...sortChanges(order.focus, unique, sorted, 'Xếp MaPB tăng dần. Cùng MaPB thì xếp MaCD tăng dần.',
        { columns: ['MaPB', 'MaCD'], holdMs: 2600,
          still: still(order.step, order.file, `ORDER BY sắp hai khóa. Toàn bộ vẫn có ${sorted.total} cặp.`) }),
    ],
  };
}
