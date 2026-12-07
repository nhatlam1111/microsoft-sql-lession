import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Story, Table } from './story-types.mts';

export default function dateOrder({ steps }: Lesson): Story {
  const [from, where, select, order] = steps;
  const source: Table = {
    title: 'HopDong', scope: `Trích ${from.rows.length} / ${rowCount(from)} hợp đồng · mọi trạng thái`,
    columns: from.columns, rows: from.rows, weights: [1.15, 1, 1.15, 1.25],
  };
  const comparisons = from.rows.map(([id, , start, end]) => [id, end === null ? null : String(end) < String(start)]);
  assert.deepEqual(where.checks!.rows, comparisons);
  assert.deepEqual(where.rows, from.rows.filter((_, index) => comparisons[index][1] === true));
  const passed: Table = { ...source, title: 'Hợp đồng qua WHERE', scope: '1 hợp đồng đảo thứ tự ngày', rows: where.rows };
  const selected = { ...passed, columns: select.columns, rows: select.rows };
  const final = { ...selected, title: 'Hợp đồng cần đối chiếu', columns: order.columns, rows: order.rows };
  assert.deepEqual(selected.rows, passed.rows);
  assert.deepEqual(final.rows, selected.rows);

  return {
    layout: 'single', height: 483,
    alt: 'HD2025-003 đạt vì ngày kết thúc 28 tháng 2 năm 2025 trước ngày bắt đầu 1 tháng 3. Ngày kết thúc sau ngày bắt đầu hoặc ngày kết thúc NULL đều bị loại. Còn một hợp đồng.',
    caption: 'Trích ba trong 55 hợp đồng ở mọi trạng thái. Câu SQL trả một hợp đồng có ngày kết thúc đứng trước ngày bắt đầu.',
    scenes: [
      { step: 0, left: [source], right: [], note: 'Đọc mã hợp đồng, mã nhân viên và hai ngày. Hình theo dõi ba hợp đồng.', holdMs: 1900 },
      { step: 1, left: [source], right: [], keyColumn: 'NgayKetThuc',
        note: 'Ngày kết thúc của HD2015-001 là NULL. So sánh của dòng này cho UNKNOWN.', holdMs: 1950 },
      ...filterInPlace(1, source, passed,
        'HD2025-003 đạt vì 28/02 trước 01/03. HD2021-001 có ngày kết thúc muộn hơn nên Sai.',
        'WHERE chỉ giữ phép so sánh cho Đúng. Thu dòng nhận Sai và dòng nhận UNKNOWN.'),
      { step: 2, left: [passed], right: [], note: 'SELECT giữ cả hai mã và hai ngày cho người giữ hợp đồng đối chiếu.', holdMs: 1550 },
      { step: 3, left: [final], right: [], keyColumn: 'MaHD',
        note: 'ORDER BY không đổi vị trí của dòng duy nhất. Kết quả là 1 hợp đồng.', holdMs: 2900 },
    ],
  };
}
