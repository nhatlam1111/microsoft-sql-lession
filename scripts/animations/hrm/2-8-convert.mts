import assert from 'node:assert/strict';
import type { FlowStep } from '../../../src/lib/run-flow.ts';
import type { TableFlowStory } from '../table-flow-story.mts';
import { calculation, fromBeat, orderBeats, stepTable } from './table-story.mts';

export function convertStory(query: string, steps: FlowStep[]): TableFlowStory {
  assert.deepEqual(steps.map(step => step.clause), ['FROM', 'SELECT', 'ORDER BY']);
  const [from, select, order] = steps;
  const source = stepTable(from);
  assert.deepEqual(source.columns, ['MaDong', 'NgayGoc']);
  const computed = calculation(query, source, select, { NgaySach: 'NULLIF', NgayDaDoc: 'TRY_CONVERT' });
  const row = (key: string) => computed.target.rows[computed.target.keys.indexOf(key)];
  assert.deepEqual(row('001'), ['001', '03/04/2026', '03/04/2026', '2026-04-03']);
  assert.deepEqual(row('002'), ['002', '31/02/2026', '31/02/2026', null]);
  assert.deepEqual(row('003'), ['003', null, null, null]);
  assert.deepEqual(row('004'), ['004', '   ', null, null]);
  computed.reveal('NgaySach', 'AS [NgaySach]',
    '004 có ba dấu cách. Bỏ dấu cách hai đầu rồi đổi chuỗi rỗng thành NULL.', ['NgayGoc']);
  computed.reveal('NgayDaDoc', 'TRY_CONVERT(',
    '001 đọc theo kiểu 103, ngày/tháng/năm. 03/04/2026 thành 2026-04-03.', ['NgaySach'], ['001']);
  computed.reveal('NgayDaDoc', 'TRY_CONVERT(',
    '002 có ngày không hợp lệ. 003 và 004 thiếu ngày. Cả ba ô ngày trả NULL.', ['NgaySach']);
  const { beats, target } = computed.finish(1, 'Bốn dòng có cột gốc, cột đã dọn và ngày đọc được. Mã 001 vẫn giữ hai số 0 đầu.');
  return {
    query,
    height: 675,
    sqlFontSize: 18,
    widths: { MaDong: 0.75, NgayGoc: 1.2, NgaySach: 1.2, NgayDaDoc: 1.35 },
    caption: 'Bốn dòng giả lập từ tệp HR, gồm ngày hợp lệ, ngày sai, NULL và chuỗi có ba dấu cách.',
    alt: 'Mỗi dòng mở thêm ô văn bản đã dọn và ô ngày. Mã 001 thành ngày 3/4/2026. Dòng 002, 003 và 004 có ngày đọc được là NULL.',
    timings: [
      fromBeat(from, source, 'Đọc bốn dòng giả lập. MaDong giữ dạng chuỗi có số 0 đầu.',
        'Bốn dòng tệp HR có mã 001 đến 004 và cột ngày dạng văn bản.'),
      ...beats,
      ...orderBeats(order, target, 2, 'Xếp theo MaDong, giữ nguyên văn bản gốc và ngày vừa đọc.', ['MaDong'],
        'Kết quả theo thứ tự 001 đến 004. 001 có ngày 2026-04-03, ba dòng còn lại có ngày NULL.'),
    ],
  };
}
