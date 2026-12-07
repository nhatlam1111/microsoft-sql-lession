import assert from 'node:assert/strict';
import type { FlowStep } from '../../src/lib/run-flow.ts';
import { change, hold, sortChanges, still, tableState, type TableFlowStory } from './table-flow-story.mts';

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
  const [lastKey, nextKey] = [String(last[0]), String(next[0])];
  const excludedKey = String(excluded[shownIndices[0]]);
  const totals = { source: from.total, filtered: where.total, selected: select.total, sourceColumns: from.columns.length, limit };
  const sourceTable = tableState({ columns, rows: source, total: from.total!, totalColumns: from.columns.length });
  const filtered = tableState({ ...sourceTable, rows: eligible, total: where.total! });
  const projectedTable = tableState({ columns: selected, rows: projected, total: select.total!, totalColumns: selected.length });
  const named = { ...projectedTable, headings: select.columns };
  const sorted = tableState({ ...named, rows: ranked });
  const sortedBy = (a: FlowStep['rows'][number], b: FlowStep['rows'][number]) =>
    String(b[3]).localeCompare(String(a[3]), 'en') || String(a[0]).localeCompare(String(b[0]), 'en');
  assert.deepEqual([...projected].sort(sortedBy), ranked);

  const hypotheticalRows = ranked.map(row => row[0] === next[0] ? [...row.slice(0, 3), last[3]] : row);
  const hypothetical = tableState({ ...sorted, rows: hypotheticalRows });
  const hypotheticalOrder = tableState({ ...hypothetical, rows: [...hypotheticalRows].sort(sortedBy) });
  assert.deepEqual(hypotheticalOrder.keys.slice(-2), [nextKey, lastKey]);
  const result = tableState({ ...sorted, rows: top.rows, total: limit });
  const filterMarks = { kept: filtered.keys, removed: [excludedKey], columns: [status] };
  const projection = select.focus.replace(`SELECT TOP (${limit}) `, '');
  const tieMarks = { marked: [lastKey, nextKey], columns: [key, date] };
  const story: TableFlowStory = {
    query, height: 680,
    caption: 'Hình trích bảy hồ sơ. Cảnh có nhãn giả định dùng một ngày trùng để so khóa phụ. Cảnh TOP dùng ngày thật trong bài.',
    alt: `WHERE thu ${excludedKey} đã nghỉ. ORDER BY xếp ngày mới nhất trước. Với ngày thật, TOP (${limit}) giữ tới ${lastKey}, ngay trước ${nextKey}.`,
    timings: [
      hold(from.focus, sourceTable, 'Chọn bảng NhanVien làm nguồn.', still(0, 'from', 'Hình trích bảy hồ sơ và năm cột.')),
      hold(where.focus, sourceTable, `Sáu dòng đang làm đạt. ${excludedKey} đã nghỉ nên bị gạch.`, undefined, filterMarks),
      change(where.focus, sourceTable, filtered, `Thu dòng đã nghỉ. Toàn bộ có ${where.total}/${from.total} hồ sơ đang làm.`,
        { ...filterMarks, still: still(1, 'where', 'WHERE thu NV020. Giữ sáu dòng đạt và đủ năm cột trong hình.') }),
      change(projection, filtered, projectedTable, 'Giữ bốn cột của SELECT. Thu cột TrangThai.'),
      change(projection, projectedTable, named, 'Đặt tiêu đề tiếng Việt cho bốn cột.',
        { aliases: true, still: still(2, 'select', 'SELECT đặt tiêu đề cho bốn cột, giữ số dòng qua lọc.') }),
      ...sortChanges(order.focus, named, sorted, 'Xếp ngày vào làm mới nhất trước. Cùng ngày thì so mã tăng dần.',
        { columns: [date, key], holdMs: 1700 }),
      hold(order.focus, hypothetical, `Giả định ${nextKey} cùng ngày ${lastDate} với ${lastKey}.`, undefined, tieMarks),
      change('MaNV ASC', hypothetical, hypotheticalOrder, `Cùng ngày giả định, MaNV ASC đưa ${nextKey} lên trước ${lastKey}.`,
        { ...tieMarks, sorted: true, movingKey: nextKey, holdMs: 2300 }),
      hold(order.focus, sorted, `Trở về ngày thật. ${lastKey} đứng thứ ${limit}, ${nextKey} đứng thứ ${limit + 1}.`,
        still(3, 'order', `Ngày thật: ${lastKey} đứng thứ ${limit} và ${nextKey} đứng thứ ${limit + 1}.`), { columns: [date, key] }),
      hold(top.focus, sorted, `Đặt vạch sau ${lastKey}. ${nextKey} đứng ngoài TOP (${limit}).`, undefined,
        { cutoff: lastKey, kept: result.keys, removed: [nextKey] }),
      change(top.focus, sorted, result, `TOP (${limit}) giữ năm dòng trên vạch theo ngày thật.`,
        { cutoff: lastKey, kept: result.keys, removed: [nextKey], holdMs: 3000,
          still: still(4, 'top', `Năm hồ sơ đầu sau khi xếp theo ngày thật. Dòng cuối là ${lastKey}.`) }),
    ],
  };
  return { ...story, source, eligible, projected, ranked, result: top.rows, excludedKey, tie: [[last[0], last[3]], [next[0], last[3]]], totals };
}
