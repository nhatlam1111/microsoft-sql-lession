import assert from 'node:assert/strict';
import type { FlowStep } from '../../../src/lib/run-flow.ts';
import { hold, still, type TableFlowStory } from '../table-flow-story.mts';
import { filter, fromBeat, orderBeats, selectTable, sqlFocus, stepTable } from './table-story.mts';

export function monthStory(query: string, steps: FlowStep[]): TableFlowStory {
  assert.deepEqual(steps.map(step => step.clause), ['FROM', 'WHERE', 'SELECT', 'ORDER BY']);
  const [from, where, select, order] = steps;
  const source = stepTable(from);
  const scope = filter(where, source, ['MaHD', 'NgayKetThuc'],
    'Trong ba mã cần xét, giữ ngày 13/11 và 14/11. Ngày 31/10 trượt.',
    'Giữ hai dòng có ngày kết thúc 13/11 và 14/11. Hợp đồng kết thúc 31/10 đã rời bảng.');
  const ids = ['HD2025-014', 'HD2026-004', 'HD2024-008'];
  const expected = source.keys.filter((id, i) => {
    const end = source.rows[i][source.columns.indexOf('NgayKetThuc')];
    return ids.includes(id) && typeof end === 'string' && end >= '2026-11-01' && end < '2026-12-01';
  });
  assert.deepEqual(scope.kept, expected);
  const projected = selectTable(select, scope.filtered);
  assert.deepEqual(projected.columns, ['MaHD', 'NgayKetThuc']);
  assert.deepEqual(projected.rows.map(row => row[1]).toSorted(), ['2026-11-13', '2026-11-14']);
  return {
    query,
    height: 595,
    sqlFontSize: 18,
    widths: { MaHD: 1, NgayKetThuc: 1.1 },
    caption: 'Trích năm hợp đồng. Xét ba mã được yêu cầu với khoảng từ 01/11/2026 đến trước 01/12/2026.',
    alt: 'Trong ba mã được yêu cầu, giữ ngày kết thúc 13/11 và 14/11, loại ngày 31/10. Xếp hợp đồng kết thúc 13/11 lên trước.',
    timings: [
      fromBeat(from, source, 'Đọc phần trích HopDong để đối chiếu ngày kết thúc.',
        'Trích năm hợp đồng cùng ngày kết thúc của từng mã.'),
      hold(sqlFocus(query, 'MaHD IN'), source, 'Danh sách ba mã cho biết những hợp đồng cần xét ngày.',
        undefined, { marked: ids, columns: ['MaHD'], holdMs: 1400 }),
      hold(sqlFocus(query, 'NgayKetThuc >='), source, 'Cuối tháng 10 cộng một ngày cho mốc dưới 01/11/2026.',
        undefined, { marked: ids, columns: ['NgayKetThuc'], holdMs: 1600 }),
      hold(sqlFocus(query, 'NgayKetThuc <'), source, 'Cuối tháng 11 cộng một ngày cho mốc trên 01/12/2026.',
        undefined, { marked: ids, columns: ['NgayKetThuc'], holdMs: 1600 }),
      ...scope.beats,
      hold(select.focus, projected, 'Giữ MaHD và NgayKetThuc trong kết quả.',
        still(2, 'select', 'Hai hợp đồng qua lọc giữ mã và ngày kết thúc.')),
      ...orderBeats(order, projected, 3, 'Xếp ngày kết thúc tăng dần. MaHD phân thứ tự khi trùng ngày.',
        ['NgayKetThuc', 'MaHD'], 'Ngày 13/11 đứng trước ngày 14/11 trong bảng kết quả.'),
    ],
  };
}
