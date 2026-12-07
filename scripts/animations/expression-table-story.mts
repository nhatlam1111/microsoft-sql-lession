import assert from 'node:assert/strict';
import { checkKept, rowCount, type FlowCell, type FlowStep } from '../../src/lib/run-flow.ts';
import { storyboard } from './storyboard.mts';
import { change, hold, sortChanges, still, tableState, type Cell, type TableBeat, type TableFlowStory, type TableState } from './table-flow-story.mts';

export type ExpressionTableId = '2-7-strings' | '2-8-dates' | '2-9-case';

const stories = {
  '2-7-strings': {
    height: 540,
    table: 'NhanVien',
    sourceKeys: ['NV003', 'NV011', 'NV007'],
    input: ['MaNV', 'HoTen', 'MaPB'],
    output: ['MaNV', 'CONCAT', 'LEN'],
    widths: { MaNV: 1.2, HoTen: 1.75, MaPB: 0.75, CONCAT: 2.5, LEN: 1.55 },
    computed: ['CONCAT', 'LEN'],
    caption: 'Trích ba hồ sơ để lọc phòng IT và lần cách tạo nhãn ký nhận cùng số ký tự họ tên.',
    alt: 'NV003 bị loại. NV011 nhận 011 - LÝ MINH KHOA và 12, NV007 nhận 007 - BÙI THANH SƠN và 13 ngay trên dòng của mình. NV007 lên trước khi xếp mã tăng dần.',
  },
  '2-8-dates': {
    height: 660,
    table: 'HopDong',
    sourceKeys: ['HD2015-001', 'HD2023-003', 'HD2024-008', 'HD2025-014', 'HD2026-002', 'HD2026-004'],
    input: ['MaHD', 'MaNV', 'NgayBatDau', 'NgayKetThuc'],
    output: ['MaHD', 'MaNV', 'NgayBatDau', 'NgayKetThuc', 'DATEDIFF'],
    widths: { MaHD: 1.4, MaNV: 0.85, NgayBatDau: 1.4, NgayKetThuc: 1.5, DATEDIFF: 1.5 },
    computed: ['DATEDIFF'],
    caption: 'Trích sáu hợp đồng, gồm cả ba hợp đồng có ngày kết thúc từ 2026-10-21 đến 2026-11-20.',
    alt: 'WHERE giữ ba hợp đồng trong khoảng ngày cố định, tính cả hai đầu. DATEDIFF ghi số ngày lên từng dòng. Kết quả xếp theo ngày kết thúc, lần lượt còn 10, 23 và 24 ngày.',
  },
  '2-9-case': {
    height: 685,
    table: 'NhanVien',
    sourceKeys: ['NV003', 'NV020', 'NV045', 'NV025'],
    input: ['MaNV', 'HoTen', 'NgayVaoLam', 'TrangThai'],
    output: ['MaNV', 'HoTen', 'NgayVaoLam', 'CASE'],
    widths: { MaNV: 1.3, HoTen: 1.8, NgayVaoLam: 1.45, TrangThai: 1.2, CASE: 2.35 },
    computed: ['CASE'],
    caption: 'Trích bốn hồ sơ. Ba hồ sơ qua lọc minh họa ba đường đi từ điều kiện CASE đến nhãn trên từng dòng.',
    alt: 'NV020 bị loại. NV003 nhận Từ 3 năm trở lên ở WHEN đầu tiên đúng. NV025 nhận Từ 1 đến dưới 3 năm ở WHEN kế tiếp, NV045 nhận Dưới 1 năm ở ELSE. Các dòng được xếp theo mã tăng dần.',
  },
};

function sqlLine(step: FlowStep, start: string) {
  const line = step.focus.split('\n').map(part => part.trim()).find(part => part.startsWith(start));
  assert(line, `${step.clause}: thiếu đoạn SQL ${start}`);
  return line;
}

function rowFor(rows: FlowCell[][], key: string) {
  const row = rows.find(row => row[0] === key);
  assert(row, `Thiếu dòng ${key} trong dữ liệu bước.`);
  return row;
}

export function expressionTableStory(id: ExpressionTableId, query: string, steps: FlowStep[]): TableFlowStory {
  storyboard(id, query, steps); // The existing query guard also checks the representative values.
  const spec = stories[id];
  const [source, where, select, order] = steps;
  assert.deepEqual(source.columns, where.columns);
  const dates = id === '2-8-dates';
  // HD2026-004 is verified by the WHERE query against the same source columns.
  const sourceRows = dates ? [...source.rows, rowFor(where.rows, 'HD2026-004')] : source.rows;
  const sourceIndex = spec.input.map(column => source.columns.indexOf(column));
  assert(sourceIndex.every(index => index >= 0));
  const from = tableState({
    columns: spec.input,
    rows: spec.sourceKeys.map(key => {
      const row = rowFor(sourceRows, key);
      return sourceIndex.map(index => row[index]);
    }),
    total: rowCount(source),
    totalColumns: dates ? 6 : source.columns.length,
  });
  const kept = from.keys.filter(key => where.rows.some(row => row[0] === key));
  const removed = from.keys.filter(key => !kept.includes(key));
  for (const key of from.keys) {
    const verdict = where.checks?.rows.find(row => row[0] === key);
    if (verdict) assert.equal(checkKept(verdict), kept.includes(key));
    if (kept.includes(key)) {
      const row = rowFor(where.rows, key);
      assert.deepEqual(from.rows[from.keys.indexOf(key)], sourceIndex.map(index => row[index]));
    }
  }
  const filtered: TableState = { ...from, keys: kept, rows: kept.map(key => from.rows[from.keys.indexOf(key)]), total: rowCount(where) };
  const timings: TableBeat[] = [hold(source.focus, from, `Chọn bảng ${spec.table} làm nguồn.`,
    still(0, 'from', `Bảng ${spec.table}, trích ${from.rows.length} dòng và ${from.columns.length} cột để theo dõi.`))];
  const filterMarks = { kept, removed, columns: dates ? ['NgayKetThuc'] : id === '2-7-strings' ? ['MaPB'] : ['TrangThai', 'NgayVaoLam'] };
  if (dates) {
    timings.push(
      hold(sqlLine(where, 'WHERE'), from, 'CAST cho ngày chốt 2026-10-21. HD2026-002 kết thúc trước mốc này.', undefined,
        { removed: ['HD2026-002'], columns: filterMarks.columns }),
      hold(sqlLine(where, 'AND'), from, 'DATEADD cộng 30 ngày, ra 2026-11-20. HD2023-003 kết thúc sau mốc này.', undefined,
        { removed: ['HD2023-003'], columns: filterMarks.columns, holdMs: 1150 }),
      hold(where.focus, from, 'Lấy cả hai mốc. HD2015-001 có NULL nên điều kiện cho UNKNOWN.', undefined,
        { ...filterMarks, holdMs: 1450 }),
    );
    assert.equal(kept.length, filtered.total);
    assert.equal(new Date(Date.parse('2026-10-21') + 30 * 86_400_000).toISOString().slice(0, 10), '2026-11-20');
    for (const [index, key] of from.keys.entries()) {
      const end = from.rows[index][3];
      assert.equal(kept.includes(key), typeof end === 'string' && end >= '2026-10-21' && end <= '2026-11-20');
    }
  } else {
    const note = id === '2-7-strings' ? 'NV003 thuộc KD. NV011 và NV007 cùng thuộc IT nên được giữ.'
      : 'NV020 đã vào làm trước ngày chốt 2026-10-21. Trạng thái Đã nghỉ khiến dòng bị loại.';
    timings.push(hold(where.focus, from, note, undefined, { ...filterMarks, holdMs: 1450 }));
  }
  timings.push(change(where.focus, from, filtered, `Thu dòng bị loại. Toàn bộ có ${filtered.total}/${from.total} dòng qua lọc.`,
    { ...filterMarks, still: still(1, 'where', `WHERE giữ ${kept.join(', ')} trong phần trích, cùng các cột đầu vào.`) }));

  const selected = kept.map(key => rowFor(select.rows, key));
  let calculated: TableState = {
    ...filtered,
    columns: [...filtered.columns, ...spec.computed],
    rows: filtered.rows.map(row => [...row, ...spec.computed.map((): Cell => ({ pending: true }))]),
    addedColumns: spec.computed.length,
  };
  timings.push(change(select.focus, filtered, calculated, 'Mở ô tính bên cạnh dữ liệu nguồn trên mỗi dòng.'));

  function reveal(key: string, column: string, focus: string, note: string, inputs: string[]) {
    const index = calculated.keys.indexOf(key);
    const target = calculated.columns.indexOf(column);
    const value = selected[index][spec.output.indexOf(column)];
    const next = { ...calculated, rows: calculated.rows.map((row, i) => i === index
      ? row.map((cell, j) => j === target ? value : cell) : row) };
    timings.push(change(focus, calculated, next, note, { marked: [key], columns: [...inputs, column], holdMs: 1400 }));
    calculated = next;
  }

  if (id === '2-7-strings') {
    const concat = sqlLine(select, 'CONCAT(');
    const len = sqlLine(select, 'LEN(');
    for (const [index, key] of kept.entries()) {
      const name = String(filtered.rows[index][1]);
      const upper = name.toLocaleUpperCase('vi');
      const tail = key.slice(-3);
      const count = name.trimEnd().length;
      assert.deepEqual(selected[index], [key, `${tail} - ${upper}`, count]);
      const inputs = ['MaNV', 'HoTen'];
      timings.push(hold(concat, calculated, `${key}: RIGHT lấy ${tail}. UPPER cho ${upper}.`, undefined,
        { columns: inputs, marked: [key], holdMs: 1200 }));
      reveal(key, 'CONCAT', concat, `${key}: CONCAT ghép thành ${tail} - ${upper}.`, inputs);
      reveal(key, 'LEN', len, `${key}: LEN đếm ${count} ký tự trong họ tên gốc, tính cả dấu cách giữa các từ.`, ['HoTen']);
    }
  } else if (dates) {
    const focus = sqlLine(select, 'DATEDIFF(');
    for (const [index, key] of kept.entries()) {
      const end = String(filtered.rows[index][3]);
      const days = (Date.parse(end) - Date.parse('2026-10-21')) / 86_400_000;
      assert.equal(selected[index][4], days);
      reveal(key, 'DATEDIFF', focus, `${key}: từ 2026-10-21 đến ${end}, qua ${days} ranh giới ngày.`, ['NgayKetThuc']);
    }
  } else {
    const three = sqlLine(select, 'WHEN DATEADD(year, 3');
    const one = sqlLine(select, 'WHEN DATEADD(year, 1');
    const otherwise = sqlLine(select, 'ELSE');
    const checks = select.checks!;
    for (const key of ['NV003', 'NV025', 'NV045']) {
      const index = kept.indexOf(key);
      const start = String(filtered.rows[index][2]);
      const anniversary = (years: number) => `${Number(start.slice(0, 4)) + years}${start.slice(4)}`;
      const first = anniversary(3) <= '2026-10-21';
      const second = anniversary(1) <= '2026-10-21';
      const checkIndex = checks.rows.findIndex(row => row[0] === key);
      assert.deepEqual(checks.rows[checkIndex], [key, first, first ? null : second]);
      assert.equal(selected[index][3], checks.labels?.[checkIndex]);
      const inputs = ['NgayVaoLam'];
      const marks = { columns: inputs, marked: [key] };
      if (first) {
        assert(second, 'Cần một hồ sơ đạt cả hai mốc để thấy ưu tiên của WHEN đầu tiên.');
        timings.push(hold(three, calculated, `${key}: đã đủ 1 năm từ ${anniversary(1)}. CASE xét WHEN từ trên xuống.`, undefined, marks));
        reveal(key, 'CASE', three, `${key}: mốc 3 năm ${anniversary(3)} đã qua. Dừng ở WHEN đúng đầu tiên.`, inputs);
      } else {
        timings.push(hold(three, calculated, `${key}: mốc 3 năm ${anniversary(3)} sau ngày chốt. Xét WHEN tiếp.`, undefined, marks));
        if (second) {
          reveal(key, 'CASE', one, `${key}: mốc 1 năm ${anniversary(1)} đã qua. Dừng ở WHEN này.`, inputs);
        } else {
          timings.push(hold(one, calculated, `${key}: mốc 1 năm ${anniversary(1)} cũng sau ngày chốt.`, undefined, marks));
          reveal(key, 'CASE', otherwise, `${key}: cả hai WHEN đều sai. CASE lấy nhãn ở ELSE.`, inputs);
        }
      }
    }
  }

  const projected = tableState({ columns: spec.output, rows: selected, total: rowCount(select), totalColumns: select.columns.length });
  const outputIndexes = projected.columns.map(column => calculated.columns.indexOf(column));
  assert.deepEqual(calculated.rows.map(row => outputIndexes.map(index => row[index])), projected.rows);
  if (!dates) {
    const note = id === '2-7-strings' ? 'Giữ MaNV và hai cột tính. Thu HoTen và MaPB.' : 'Giữ mã, họ tên, ngày vào làm và cột CASE. Thu TrangThai.';
    timings.push(change(select.focus, calculated, projected, note));
  }
  const named = { ...projected, headings: select.columns };
  timings.push(change(select.focus, dates ? calculated : projected, named, 'Đổi tiêu đề theo AS. Giá trị vẫn ở nguyên dòng.',
    { aliases: true, still: still(2, 'select', `${named.keys.length} dòng trong hình có đủ ${named.columns.length} cột SELECT và các giá trị vừa tính.`) }));

  const keys = dates ? ['NgayKetThuc', 'MaHD'] : ['MaNV'];
  const sortIndexes = keys.map(column => named.columns.indexOf(column));
  const sorted = selected.toSorted((a, b) => {
    for (const index of sortIndexes) {
      const difference = String(a[index]).localeCompare(String(b[index]), 'en');
      if (difference !== 0) return difference;
    }
    return 0;
  });
  const expected = order.rows.filter(row => named.keys.includes(String(row[0])));
  const sampled = new Set(expected.map(row => row[0]));
  assert.deepEqual(sorted.filter(row => sampled.has(row[0])), expected);
  assert.equal(rowCount(order), named.total);
  const ordered = { ...tableState({ ...projected, rows: sorted }), headings: order.columns };
  assert.notDeepEqual(named.keys, ordered.keys);
  const note = dates ? 'Xếp theo NgayKetThuc tăng dần. Nếu cùng ngày, xếp theo MaHD tăng dần.' : 'Xếp nguyên dòng theo MaNV tăng dần.';
  timings.push(...sortChanges(order.focus, named, ordered, note, { columns: keys, holdMs: 2900,
    still: still(3, 'order', `Kết quả xếp ${keys.join(' rồi ')} tăng dần. Các dòng trong hình là ${ordered.keys.join(', ')}.`) }));
  return { query, timings, height: spec.height, widths: spec.widths, caption: spec.caption, alt: spec.alt };
}
