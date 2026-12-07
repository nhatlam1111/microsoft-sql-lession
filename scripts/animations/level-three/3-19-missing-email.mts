import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Story, Table } from './story-types.mts';

export default function missingEmail({ steps }: Lesson): Story {
  const [from, where, select, order] = steps;
  const source: Table = {
    title: 'NhanVien', scope: `Trích ${from.rows.length} / ${rowCount(from)} hồ sơ · email có chữ được che`,
    columns: from.columns, rows: from.rows,
  };
  assert(from.rows.every(([, , email]) => email === null || email === '[đã ẩn]'));
  assert.deepEqual(where.rows, from.rows.filter(([, , email]) => email === null));
  const nulls: Table = {
    ...source, columns: [...from.columns, 'IS NULL'],
    rows: from.rows.map(row => [...row, row[2] === null ? 'Đúng' : 'Sai']),
  };
  const trim: Table = {
    ...nulls, columns: [...nulls.columns, "TRIM = ''"],
    rows: nulls.rows.map(row => [...row, row[2] === null ? 'UNKNOWN' : 'Sai']),
  };
  const tested: Table = {
    ...trim, columns: [...trim.columns, 'OR'],
    rows: trim.rows.map(row => [...row, row[3] === 'Đúng' || row[4] === 'Đúng' ? 'Đúng' : 'Sai']),
  };
  const passedChecks: Table = {
    ...tested, title: 'Hồ sơ qua WHERE', scope: `${rowCount(where)} hồ sơ thiếu email · cả hai có NULL`,
    rows: tested.rows.filter(row => row[5] === 'Đúng'),
  };
  const passed: Table = { ...passedChecks, columns: where.columns, rows: where.rows };
  const selected: Table = { ...passed, columns: select.columns, rows: select.rows };
  const final: Table = { ...selected, title: 'Danh sách email thiếu', columns: order.columns, rows: order.rows };
  assert.deepEqual(selected.rows, passed.rows);
  assert.deepEqual(final.rows, [...selected.rows].sort(([a], [b]) => String(a).localeCompare(String(b))));

  return {
    layout: 'single', height: 530,
    alt: 'IS NULL đúng ở NV044 và NV045. So TRIM với chuỗi rỗng cho UNKNOWN trên hai NULL. OR giữ hai hồ sơ, rồi xếp NV044 trước NV045.',
    caption: 'Trích bốn trong 48 hồ sơ. Email có chữ được che. Hai hồ sơ thiếu của dữ liệu mẫu đều có SQL NULL. Nếu xuất hiện chuỗi rỗng hoặc chỉ có dấu cách, nhánh TRIM cũng nhận.',
    scenes: [
      { step: 0, left: [source], right: [], note: 'Đọc mọi hồ sơ ở mọi trạng thái. Hình theo dõi bốn mã, trong đó có NV044 và NV045.', holdMs: 1850 },
      { step: 1, focus: 'Email IS NULL', left: [source], right: [], to: nulls, keyColumn: 'IS NULL',
        note: 'IS NULL cho Đúng ở NV045 và NV044. Hai hồ sơ có email cho Sai.', holdMs: 2000, still: true },
      { step: 1, focus: "TRIM(Email) = ''", left: [nulls], right: [], to: trim, keyColumn: "TRIM = ''",
        note: 'TRIM bỏ dấu cách ở hai đầu. So NULL với chuỗi rỗng cho UNKNOWN.', holdMs: 2100, still: true },
      { step: 1, left: [trim], right: [], to: tested, keyColumn: 'OR',
        note: 'OR cho Đúng nếu có nhánh đúng. Đúng OR UNKNOWN vẫn cho Đúng.', holdMs: 1850 },
      ...filterInPlace(1, tested, passedChecks,
        'Đánh dấu NV045 và NV044. Hai hồ sơ có email nhận Sai ở cả hai nhánh.',
        'Thu hai dòng bị loại; NV045 và NV044 dồn lên và vẫn giữ Email là NULL.'),
      { step: 1, left: [passedChecks], right: [], to: passed,
        note: 'Thu các cột dùng soi điều kiện. Bảng hồ sơ qua WHERE giữ MaNV, MaPB và Email.', holdMs: 1300 },
      { step: 2, left: [passed], right: [], note: 'SELECT giữ ba cột theo đúng thứ tự đang thấy.', holdMs: 1300 },
      { step: 3, left: [selected], right: [], to: final, keyColumn: 'MaNV', movingRow: 'NV044',
        note: 'Cả dòng NV044 đi lên trước NV045. Kết quả có 2 hồ sơ thiếu email.', holdMs: 2900 },
    ],
  };
}
