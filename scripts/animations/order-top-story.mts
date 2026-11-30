import assert from 'node:assert/strict';
import type { FlowStep } from '../../src/lib/run-flow.ts';

export function orderTopStory(query: string, steps: FlowStep[]) {
  const [from, where, select, order, top] = steps;
  const columns = ['MaNV', 'HoTen', 'MaPB', 'NgayVaoLam', 'TrangThai'];
  const [key, , , date, status] = columns;
  const selected = columns.slice(0, 4);
  const condition = `WHERE ${status} = N'Đang làm'`;
  const sorting = `ORDER BY ${date} DESC, ${key} ASC;`;
  const aliases = selected.map((column, i) => `${column} AS [${select.columns[i]}]`);
  const limit = top.rows.length;
  assert.equal(steps.map(step => step.clause).join(), 'FROM,WHERE,SELECT,ORDER BY,TOP');
  assert.equal(query.replace(/\s+/g, ' '), `SELECT TOP (${limit}) ${aliases.join(', ')} FROM NhanVien ${condition} ${sorting}`);
  assert.equal(top.total, limit);
  assert.equal(limit, 5);

  const ranked = order.rows.slice(0, limit + 1);
  assert.deepEqual(ranked.slice(0, limit), top.rows);
  const [last, next] = ranked.slice(-2);
  const lastDate = String(last[3]);
  assert(lastDate > String(next[3]) && String(next[0]) < String(last[0]), 'Kiểm lại cặp minh họa trùng ngày ở ranh giới TOP.');
  assert(String(ranked[limit - 2][3]) > lastDate, 'Ví dụ giả định cần giữ nguyên bốn dòng đầu.');

  // The ORDER BY excerpt came through WHERE and SELECT. Reuse those exact rows, with status restored.
  const eligible = [4, 1, 5, 0, 3, 2].map(i => [...ranked[i], 'Đang làm']);
  const statusIndex = from.columns.indexOf(status);
  const shownIndices = columns.map(column => from.columns.indexOf(column));
  const excluded = from.rows.find(row => row[statusIndex] !== 'Đang làm');
  assert(excluded && shownIndices.every(i => i >= 0));
  const source = [...eligible];
  source.splice(2, 0, shownIndices.map(i => excluded[i]));
  for (const row of from.rows) {
    const sample = source.find(item => item[0] === row[0]);
    if (sample) assert.deepEqual(sample, shownIndices.map(i => row[i]));
  }

  const projected = eligible.map(row => row.slice(0, selected.length));
  const working = [...projected];
  const moves = [];
  for (const [target, row] of ranked.entries()) {
    const current = working.findIndex(candidate => candidate[0] === row[0]);
    assert(current >= target);
    if (current === target) continue;
    const before = [...working];
    working.splice(target, 0, ...working.splice(current, 1));
    moves.push({ before, after: [...working], current, target });
  }
  assert.deepEqual(working, ranked);

  const timings = [
    { stage: 'from', positions: 2, leadMs: 1800, holdMs: 500, still: 'from.png' },
    ...source.map((row, index) => ({ stage: 'where', index, positions: 10, leadMs: 650, holdMs: index === source.length - 1 ? 1200 : 350, ...(index === source.length - 1 ? { still: 'where.png' } : {}) })),
    ...selected.map((_, column) => ({ stage: 'select', column, positions: 10, leadMs: 500, holdMs: 300 })),
    { stage: 'alias', positions: 10, leadMs: 500, holdMs: 2400, still: 'select.png' },
    ...moves.map((_, move) => ({ stage: 'order', move, positions: 9, leadMs: 400, holdMs: 300 })),
    { stage: 'tie', positions: 12, leadMs: 1750, holdMs: 2300, still: 'order.png' },
    { stage: 'top', positions: 14, leadMs: 1800, holdMs: 3300, still: 'top.png' },
  ];

  return {
    query, timings, columns, selected, headers: select.columns, source, excludedKey: excluded[shownIndices[0]], eligible, projected,
    ranked, result: top.rows, tie: [[last[0], last[3]], [next[0], last[3]]], moves,
    totals: { source: from.total, filtered: where.total, selected: select.total, sourceColumns: from.columns.length, limit },
  };
}
