import assert from 'node:assert/strict';
import { rowCount, type FlowStep } from '../../src/lib/run-flow.ts';
import { change, hold, sortChanges, still, tableState, type TableBeat, type TableFlowStory, type TableState } from './table-flow-story.mts';

const date = 'NgayVaoLam';

function sample(step: FlowStep, columns = step.columns) {
  const indices = columns.map(column => step.columns.indexOf(column));
  assert(indices.every(index => index >= 0), 'Cột minh họa phải có trong dữ liệu bước.');
  return tableState({
    columns,
    rows: step.rows.map(row => indices.map(index => row[index])),
    total: rowCount(step),
    totalColumns: step.columns.length,
  });
}

function project(from: TableState, step: FlowStep, columns: string[], focus: string) {
  const projected = { ...sample(step), columns };
  const named = { ...projected, headings: step.columns };
  const beats = [
    change(focus, from, projected, 'Giữ các cột được yêu cầu và giữ nguyên giá trị trong từng dòng.'),
    change(focus, projected, named, 'Đặt tiêu đề tiếng Việt cho bảng kết quả.', {
      aliases: true, still: still(2, 'select', step.detail), holdMs: 2200,
    }),
  ];
  return { named, beats };
}

function filterStory(query: string, steps: FlowStep[], columns: string[], shownColumns: string[], narration: {
  caption: string;
  verdict: string;
  result: string;
  compare?: (table: TableState) => TableBeat[];
}): TableFlowStory {
  const [from, where, select] = steps;
  const before = sample(from, shownColumns);
  const after = sample(where, shownColumns);
  const { beats } = project(after, select, columns, select.focus);
  const marks = {
    kept: after.keys,
    removed: before.keys.filter(key => !after.keys.includes(key)),
    columns: shownColumns.filter(column => column !== 'MaNV' && column !== 'HoTen'),
  };
  return {
    query, height: 540, sqlFontSize: 19, caption: narration.caption, alt: narration.result,
    timings: [
      hold(from.focus, before, 'Đọc bốn hồ sơ trong phần trích của NhanVien.', still(0, 'from', from.detail)),
      ...narration.compare?.(before) ?? [],
      hold(where.focus, before, narration.verdict, undefined, { ...marks, holdMs: 2300 }),
      change(where.focus, before, after, narration.result, {
        ...marks, still: still(1, 'where', narration.result), holdMs: 2100,
      }),
      ...beats,
    ],
  };
}

export function exclusionStory(query: string, steps: FlowStep[]): TableFlowStory {
  const columns = ['MaNV', 'HoTen', 'MaPB', date];
  return filterStory(query, steps, columns, columns, {
    caption: 'Trích bốn hồ sơ. NV030 qua cả điều kiện mã phòng và ngày vào làm.',
    verdict: 'NV003 và NV043 thuộc KD hoặc IT. NV001 ngoài khoảng ngày. NV030 đạt cả hai điều kiện.',
    result: 'Thu ba hồ sơ không đạt. Toàn bộ bảng có đúng một hồ sơ qua lọc là NV030.',
  });
}

export function nullExclusionStory(query: string, steps: FlowStep[]): TableFlowStory {
  return filterStory(query, steps, ['MaNV', 'HoTen', 'NgayNghiViec'], ['MaNV', 'HoTen', 'MaPB', 'NgayNghiViec'], {
    caption: 'Trích bốn hồ sơ. Dấu ngoặc giữ hai cách xét ngày nghỉ trong cùng bộ lọc phòng Vận hành.',
    verdict: 'NV033 nghỉ đúng ngày cần loại. NV045 khác phòng. NV041 và NV044 qua lọc.',
    result: 'NV041 có ngày nghỉ khác. Điều kiện IS NULL giữ NV044. Toàn bộ có chín dòng.',
    compare: table => [
      hold("NgayNghiViec <> '20260630'", table, 'Ở NV044, so sánh với NULL cho UNKNOWN nên riêng vế này chưa giữ được dòng.', undefined,
        { marked: ['NV044'], columns: ['NgayNghiViec'], holdMs: 2300 }),
      hold('NgayNghiViec IS NULL', table, 'NV044 thỏa vế IS NULL. Chỉ cần một trong hai vế OR đúng.', undefined,
        { marked: ['NV044'], columns: ['NgayNghiViec'], holdMs: 1800 }),
    ],
  });
}

export function topWithTiesStory(query: string, steps: FlowStep[]): TableFlowStory {
  const [from, where, select, order, top] = steps;
  const columns = ['MaNV', 'HoTen', 'MaPB', date];
  const sourceColumns = [...columns, 'TrangThai'];
  const before = sample(from, sourceColumns);
  const filtered = sample(where, sourceColumns);
  const projection = select.focus.replace('SELECT TOP (5) WITH TIES ', '');
  const { named, beats } = project(filtered, select, columns, projection);
  const ranked = { ...sample(order), columns, headings: order.columns };
  const result = { ...sample(top), columns, headings: top.columns };
  const excluded = before.keys.filter(key => !filtered.keys.includes(key));
  const below = ranked.keys.filter(key => !result.keys.includes(key));
  const tied = result.keys.slice(4);
  const filterMarks = { kept: filtered.keys, removed: excluded, columns: ['TrangThai'] };
  assert.deepEqual(tied, ['NV040', 'NV044']);
  assert.equal(result.rows[4][3], result.rows[5][3]);
  return {
    query, height: 740, sqlFontSize: 19,
    caption: 'Ngày vào làm của NV040 được giả lập bằng ngày của NV044. Thứ tự của hai dòng cùng ngày chỉ để minh họa.',
    alt: 'TOP (5) WITH TIES mở rộng vạch sau hồ sơ thứ năm để giữ cả NV040 và NV044, cho sáu hồ sơ.',
    timings: [
      hold(from.focus, before, 'Giả lập: NV040 và NV044 cùng ngày vào làm 2025-08-04.', still(0, 'from', from.detail)),
      hold(where.focus, before, 'Chỉ giữ hồ sơ đang làm. NV020 đã nghỉ.', undefined, filterMarks),
      change(where.focus, before, filtered, 'Thu NV020. Toàn bộ có 45 hồ sơ qua lọc.', {
        ...filterMarks, still: still(1, 'where', where.detail),
      }),
      ...beats,
      ...sortChanges(order.focus, named, ranked, 'Xếp ngày mới nhất trước. Hai hồ sơ cùng ngày nằm cạnh nhau.', {
        columns: [date], still: still(3, 'order', order.detail), holdMs: 1800,
      }),
      hold(top.focus, ranked, 'Vị trí thứ năm nằm ở ngày 2025-08-04. Cả NV040 và NV044 có ngày này.', undefined,
        { marked: tied, columns: [date], cutoff: tied[0], holdMs: 2400 }),
      change(top.focus, ranked, result, 'Mở rộng vạch đến hết ngày bằng ngưỡng. Kết quả có sáu hồ sơ.', {
        marked: tied, columns: [date], cutoff: tied[1], kept: result.keys, removed: below,
        holdMs: 3000, still: still(4, 'top', top.detail),
      }),
    ],
  };
}