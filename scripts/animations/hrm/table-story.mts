import assert from 'node:assert/strict';
import { checkKept, rowCount, type FlowStep } from '../../../src/lib/run-flow.ts';
import { change, hold, sortChanges, still, tableState, type Cell, type TableBeat, type TableState } from '../table-flow-story.mts';

export function stepTable(step: FlowStep) {
  return tableState({
    columns: step.columns,
    rows: step.animationRows ?? step.rows,
    total: rowCount(step),
    totalColumns: step.columns.length,
  });
}

function whereTable(step: FlowStep, source: TableState) {
  const filtered = stepTable(step);
  assert.deepEqual(filtered.columns, source.columns);
  const kept = source.keys.filter(key => filtered.keys.includes(key));
  const removed = source.keys.filter(key => !filtered.keys.includes(key));
  assert(kept.length && removed.length, 'Phần trích WHERE cần dòng giữ và dòng loại.');
  const rows = kept.map(key => source.rows[source.keys.indexOf(key)]);
  assert.deepEqual(rows, kept.map(key => filtered.rows[filtered.keys.indexOf(key)]));
  for (const verdict of step.checks?.rows ?? []) {
    if (source.keys.includes(verdict[0])) assert.equal(checkKept(verdict), kept.includes(verdict[0]));
  }
  return { filtered: { ...filtered, keys: kept, rows }, kept, removed };
}

export function selectTable(step: FlowStep, input: TableState) {
  const selected = stepTable(step);
  assert.equal(input.total, selected.total);
  const rows = input.keys.map((key, index) => {
    const row = selected.rows[selected.keys.indexOf(key)];
    assert(row, `SELECT thiếu dòng ${key} trong phần trích.`);
    for (const [inputIndex, name] of input.columns.entries()) {
      const targetIndex = selected.columns.indexOf(name);
      if (targetIndex !== -1) assert.equal(row[targetIndex], input.rows[index][inputIndex]);
    }
    return row;
  });
  return { ...selected, keys: input.keys, rows };
}

export function calculation(query: string, input: TableState, select: FlowStep, expressions: Record<string, string>) {
  const focus = /^SELECT [\s\S]+?(?=\nFROM )/.exec(query)?.[0] ?? '';
  assert(focus, 'Thiếu danh sách SELECT trong câu SQL.');
  const target = selectTable(select, input);
  const added = Object.keys(expressions);
  assert.deepEqual(added, target.columns.filter(column => !input.columns.includes(column)));
  const columns = [...input.columns, ...added];
  let state: TableState = {
    ...input,
    columns,
    headings: [...input.columns, ...Object.values(expressions)],
    rows: input.rows.map(row => [...row, ...added.map((): Cell => ({ pending: true }))]),
    addedColumns: added.length,
  };
  const beats = [change(focus, input, state, 'Mở ô tính bên cạnh dữ liệu nguồn trên từng dòng.')];
  function reveal(column: string, keyword: string, note: string, inputs: string[], marked?: string[]) {
    const values = target.rows.map(row => row[target.columns.indexOf(column)]);
    const next: TableState = {
      ...state,
      rows: state.rows.map((row, i) => row.map((value, j) =>
        columns[j] === column && (!marked || marked.includes(state.keys[i])) ? values[i] : value)),
    };
    beats.push(change(sqlFocus(focus, keyword), state, next, note, { columns: [...inputs, column], marked, holdMs: 1600 }));
    state = next;
  }
  function finish(step: number, alt: string) {
    assert.deepEqual(state.rows.map(row => target.columns.map(column => row[columns.indexOf(column)])), target.rows);
    const projected = { ...target, headings: target.columns.map(name => expressions[name] ?? name) };
    if (input.columns.some(name => !target.columns.includes(name))) {
      beats.push(change(focus, state, projected, 'Thu các cột ngoài danh sách SELECT.'));
      state = projected;
    }
    beats.push(change(focus, state, target, 'Đổi tiêu đề theo AS. Mỗi giá trị vẫn ở dòng đã tính.',
      { aliases: true, still: still(step, 'select', alt), holdMs: 1600 }));
    return { beats, target };
  }
  return { target, reveal, finish };
}

export function orderBeats(step: FlowStep, input: TableState, index: number, note: string, keys: string[], alt: string) {
  const ordered = stepTable(step);
  assert.equal(ordered.total, input.total);
  assert.deepEqual(ordered.columns, input.columns);
  const rows = ordered.rows.filter((_, row) => input.keys.includes(ordered.keys[row]));
  assert.equal(rows.length, input.keys.length);
  const target = { ...ordered, rows, keys: ordered.keys.filter(key => input.keys.includes(key)) };
  const options = { columns: keys, still: still(index, 'order', alt), holdMs: 2800 };
  return sortChanges(step.focus, input, target, note, options);
}

export function fromBeat(step: FlowStep, source: TableState, note: string, alt: string) {
  return hold(step.focus, source, note, still(0, 'from', alt), { holdMs: 1200 });
}

export function filter(step: FlowStep, source: TableState, columns: string[], note: string, alt: string) {
  const { filtered, kept, removed } = whereTable(step, source);
  const marks = { columns, kept, removed };
  const beats: TableBeat[] = [
    hold(step.focus, source, note, undefined, { ...marks, holdMs: 1800 }),
    change(step.focus, source, filtered, `Thu dòng bị loại. Có ${filtered.total}/${source.total} dòng qua lọc.`,
      { ...marks, still: still(1, 'where', alt) }),
  ];
  return { filtered, kept, beats };
}

export function sqlFocus(sql: string, keyword: string) {
  const line = sql.split('\n').map(part => part.trim()).find(part => part.includes(keyword));
  assert(line, `Thiếu đoạn SQL ${keyword}.`);
  return line;
}
