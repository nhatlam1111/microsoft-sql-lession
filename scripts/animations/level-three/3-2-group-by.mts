import { expandedGroups, filterInPlace, grouping } from './group-scenes.mts';
import type { Lesson, Scene, Story, Table } from './story-types.mts';

export default function story({ steps }: Lesson): Story {
  const [from, where, , select, order] = steps;
  const source: Table = {
    title: 'NhanVien', scope: 'Trích 8 / 48 hồ sơ', columns: from.columns, rows: from.rows, weights: [1.4, 1, 1.5],
  };
  const passed: Table = { ...source, title: 'Qua WHERE', scope: 'Trích 7 / 45 hồ sơ', rows: where.rows };
  const { groupScenes, countScenes, compact } = grouping(passed, ['BGD', 'NS'], select.rows);
  const expanded = expandedGroups(compact, select.rows, 'Sáu nhóm sau COUNT(*)');
  const aliased = { ...expanded, title: 'Sáu nhóm sau SELECT', columns: select.columns, columnKeys: expanded.columns };
  let unsorted: Table = aliased;
  const sorting: Scene[] = [];
  order.rows.forEach((row, to) => {
    const index = unsorted.rows.findIndex(candidate => candidate[0] === row[0]);
    if (index === to) return;
    const rows = [...unsorted.rows];
    rows.splice(to, 0, rows.splice(index, 1)[0]);
    const next = { ...unsorted, title: 'Đang sắp xếp', rows, rowKeys: rows.map(row => `total-${row[0]}`) };
    sorting.push({ step: 4, note: `Đưa ${row[0]} (${row[1]} hồ sơ) vào vị trí ${to + 1}.`,
      left: [unsorted], right: [], to: next, movingRow: `total-${row[0]}`, holdMs: 750 });
    unsorted = next;
  });

  return {
    layout: 'single',
    alt: 'NV020 bị loại. BGD và NS gom thành hai nhóm. COUNT(*) chèn dòng cuối mỗi nhóm và đếm BGD 2, NS 5. Bốn nhóm còn lại vào cùng bảng, rồi sáu nhóm được xếp theo số hồ sơ giảm dần.',
    caption: 'Nguồn trích 8 trong 48 hồ sơ. Sau lọc có đủ 7 hồ sơ của BGD và NS trong 45 hồ sơ đang làm. Bốn phòng còn lại có 38 hồ sơ và mỗi phòng được đếm riêng. Thứ tự trước ORDER BY chỉ để minh họa.',
    scenes: [
      { step: 0, note: 'Nguồn có 48 hồ sơ. Hình trích 8 hồ sơ.', left: [source], right: [] },
      ...filterInPlace(1, source, passed, 'Bảy hồ sơ đang làm đạt điều kiện. NV020 đã nghỉ bị loại.',
        'Thu NV020. Các dòng còn lại dồn lên, giữ nguyên ba cột.'),
      ...groupScenes,
      ...countScenes(3, 'Đếm dưới từng nhóm. Hai hồ sơ BGD cho 2, năm hồ sơ NS cho 5.', 'COUNT(*)'),
      { step: 3, focus: 'COUNT(*)', note: 'Thêm bốn nhóm đã đếm từ 38 hồ sơ ngoài phần trích. BGD và NS giữ chỗ.',
        left: [compact], right: [], to: expanded, holdMs: 2400, still: true },
      { step: 3, focus: 'AS [SoHoSo]', note: 'AS đổi tên cột COUNT(*) thành SoHoSo.',
        left: [expanded], right: [], to: aliased, holdMs: 1800 },
      ...sorting,
      { step: 4, note: 'Số hồ sơ giảm dần. Sáu số khác nhau nên chưa cần xét mã phòng.',
        left: [{ ...unsorted, title: 'Báo cáo đã sắp xếp' }], right: [], holdMs: 3500 },
    ],
  };
}
