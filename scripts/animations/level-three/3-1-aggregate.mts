import type { FlowCell } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Ref, Scene, Story, Table } from './story-types.mts';

export default function story({ steps }: Lesson): Story {
  const [from, where, select] = steps;
  const [status, start, both] = from.rows.slice(1, 4);
  const source: Table = {
    title: 'DonNghiPhep', scope: 'Trích 12 / 20 đơn · 4 cột',
    columns: from.columns, rows: [...where.rows, status, start, both], compactRows: true,
  };
  const passed: Table = {
    ...source, title: 'Sau WHERE', scope: '9 đơn đạt · 4 cột', rows: where.rows,
  };

  // One illustrative group for the full WHERE output, with no grouping key in the query.
  // Keep the subtotal's row key and the seven measure keys through collapse and AS.
  const group = 'Cả 9 đơn';
  const totalKey = 'total';
  const members = where.rows.map(([id, , days]) => [group, id, days]);
  const memberKeys = members.map(([, id]) => String(id));
  const grouped: Table = {
    ...passed, title: 'Một nhóm minh họa', scope: 'Đủ 9 đơn qua WHERE',
    columns: ['Nhóm', 'MaDon', 'SoNgay'], weights: [1, 1, 1],
    rows: members, rowKeys: memberKeys, mergeColumn: 0,
  };
  const headings = ['COUNT(*)', 'SUM', 'AVG', 'MIN', 'MAX', 'Đếm ≥2', 'Cộng ≥2'];
  const detailColumns = [...grouped.columns, 'CASE'];
  const results = select.rows[0];
  const work: Table = {
    ...grouped, title: 'Tính dưới nhóm', scope: 'Đủ 9 đơn · dòng tổng hợp ở cuối nhóm',
    columns: [...detailColumns, ...headings], columnKeys: [...detailColumns, ...select.columns],
    weights: [100, 70, 73, 66, 94, 62, 62, 51, 51, 84, 88],
    rows: members.map(row => [...row, '', ...headings.map(() => '')]),
  };
  const subtotal = (through = -1, caseValues: FlowCell[] = []): Table => ({
    ...work, rowKeys: [...memberKeys, totalKey], totals: [totalKey],
    rows: [
      ...work.rows.map(([key, id, days], i) => [key, id, days, i < caseValues.length ? caseValues[i] : '', ...headings.map(() => '')]),
      [group, '', '', '', ...results.map((value, i) => i <= through ? value : '')],
    ],
  });
  const compact: Table = {
    ...grouped, title: 'Một dòng cho cả nhóm', scope: 'Thu chi tiết, giữ bảy chỉ tiêu',
    columns: ['Nhóm', ...headings], columnKeys: ['Nhóm', ...select.columns],
    weights: [1.2, 1.1, 1, 1, 1, 1, 1.1, 1.2],
    rows: [[group, ...results]], rowKeys: [totalKey], totals: [totalKey],
  };
  const aliased: Table = {
    title: 'Kết quả', scope: '1 dòng · 7 cột',
    columns: select.columns, weights: [94, 98, 98, 78, 105, 144, 177],
    rows: select.rows, rowKeys: [totalKey], totals: [totalKey],
  };
  const selected: Table = { ...aliased, title: 'Bảy chỉ tiêu đã tính', columns: headings, columnKeys: select.columns };

  // A merged Nhóm cell is rendered once, on the first member's row.
  const cell = (row: number, column: number): Ref => ['left', 0, row, column - Number(row > 0)];
  const dayCell = (row: number) => cell(row, 2);
  const caseCell = (row: number) => cell(row, 3);
  const resultCell = (index: number) => cell(members.length, detailColumns.length + index);
  const allDays = members.map((_, i) => dayCell(i));
  const allOrders = [cell(0, 0), ...members.flatMap((_, i) => [cell(i, 1), dayCell(i)])];
  const countValues = members.map(([, , days]) => Number(days) >= 2 ? 1 : null);
  const sumValues = members.map(([, , days]) => Number(days) >= 2 ? days : '0.0');
  const countFocus = 'COUNT(CASE WHEN SoNgay >= 2 THEN 1 END)';
  const sumFocus = 'SUM(CASE WHEN SoNgay >= 2 THEN SoNgay ELSE 0 END)';
  const common = [
    { focus: 'COUNT(*)', note: 'Đếm mỗi đơn một lần. Cả nhóm có 9 đơn.' },
    { focus: 'SUM(SoNgay)', note: 'Cộng SoNgay của cả 9 đơn, được 16.0 ngày.' },
    { focus: 'CAST(AVG(SoNgay) AS decimal(10,2))', note: 'AVG tính 16.0 ÷ 9. CAST làm tròn thành 1.78.' },
    { focus: 'MIN(SoNgay)', note: 'So cả 9 số ngày. Mức nhỏ nhất là 1.0.' },
    { focus: 'MAX(SoNgay)', note: 'So cả 9 số ngày. Mức lớn nhất là 3.0.' },
  ];

  function caseScenes(focus: string, through: number, values: FlowCell[], notes: [string, string, string]): Scene[] {
    return [
      ...notes.slice(0, 2).map<Scene>((note, i) => ({
        step: 2, focus, note, left: [subtotal(through, values.slice(0, i + 1))], right: [],
        marks: [dayCell(i)], links: [[dayCell(i), caseCell(i)]], reveal: [caseCell(i)], holdMs: 2350,
      })),
      { step: 2, focus, note: notes[2], left: [subtotal(through, values)], right: [],
        reveal: members.slice(2).map((_, i) => caseCell(i + 2)), holdMs: 2400 },
    ];
  }

  return {
    layout: 'single', height: 750,
    alt: 'Chín đơn qua WHERE vào một nhóm minh họa. Bảy chỉ tiêu hiện trên dòng dưới nhóm, sau đó các dòng đơn thu lại để còn một dòng kết quả. DP001 đủ hai ngày và DP002 dưới ngưỡng đóng góp khác nhau qua CASE.',
    caption: 'FROM trích 12 trong 20 đơn. Hình diễn giải phép tổng hợp toàn tập trong SELECT bằng một nhóm gồm cả chín đơn qua WHERE. Cột Nhóm và cột CASE giúp lần từng phép tính.',
    scenes: [
      { step: 0, note: 'Trích 12 đơn: 9 đơn sẽ đạt và 3 đơn sẽ bị loại.', left: [source], right: [], holdMs: 1600 },
      ...filterInPlace(1, source, passed, 'Loại DP010 (Từ chối), DP018 (bắt đầu 31/08), DP008 (Chờ duyệt, tháng 10).',
        'Thu ba dòng trượt. Bảng minh họa còn đủ chín đơn đạt với bốn cột.'),
      { step: 2, focus: 'SELECT COUNT(*)', note: 'Gom cả 9 đơn qua WHERE vào một nhóm để minh họa SELECT.',
        left: [passed], right: [], to: grouped, holdMs: 2800 },
      { step: 2, focus: 'COUNT(*)', note: 'Mở các ô tính, rồi chèn một dòng tổng hợp ngay dưới cả nhóm.',
        left: [grouped], right: [], to: work, holdMs: 1200 },
      { step: 2, focus: 'COUNT(*)', note: 'Ô nhóm kéo dài tới dòng tổng hợp. Chín đơn vẫn hiện ở phía trên.',
        left: [work], right: [], to: subtotal(), holdMs: 2100 },
      ...common.map<Scene>(({ focus, note }, i) => ({
        step: 2, focus, note, left: [subtotal(i)], right: [],
        marks: i === 0 ? allOrders : allDays,
        reveal: [resultCell(i)], holdMs: i === 2 ? 2800 : 1650, still: i === 2,
      })),
      ...caseScenes(countFocus, 4, countValues, [
        'DP001 có 2.0 ngày, đạt ngưỡng. CASE cho COUNT trả 1.',
        'DP002 có 1.0 ngày, dưới ngưỡng. CASE cho COUNT trả NULL.',
        'Xét tiếp 7 đơn. Cột CASE có năm giá trị 1 và bốn NULL.',
      ]),
      { step: 2, focus: countFocus, note: 'COUNT bỏ bốn NULL và đếm năm giá trị 1. Ô Đếm ≥2 nhận 5.',
        left: [subtotal(5, countValues)], right: [],
        marks: countValues.flatMap((value, i) => value === 1 ? [caseCell(i)] : []),
        rejected: countValues.flatMap((value, i) => value === null ? [caseCell(i)] : []),
        reveal: [resultCell(5)], holdMs: 3100, still: true },
      ...caseScenes(sumFocus, 5, sumValues, [
        'Tính CASE cho SUM. DP001 đạt ngưỡng nên góp 2.0 ngày.',
        'DP002 dưới ngưỡng. ELSE 0 cho đơn này góp 0.0 ngày.',
        'Xét tiếp 7 đơn. Cột CASE có đủ chín giá trị để cộng.',
      ]),
      { step: 2, focus: sumFocus, note: 'SUM cộng cả chín giá trị CASE. Ô Cộng ≥2 nhận 12.0 ngày.',
        left: [subtotal(6, sumValues)], right: [], marks: members.map((_, i) => caseCell(i)),
        reveal: [resultCell(6)], holdMs: 3100, still: true },
      { step: 2, focus: 'SELECT', note: 'Thu chín dòng chi tiết và các cột dùng để tính. Cả nhóm còn một dòng.',
        left: [subtotal(6, sumValues)], right: [], to: compact, holdMs: 2000 },
      { step: 2, focus: 'SELECT', note: 'Thu nhãn nhóm minh họa. Giữ đúng bảy ô chỉ tiêu theo thứ tự SELECT.',
        left: [compact], right: [], to: selected, holdMs: 1400 },
      { step: 2, focus: 'AS [SoDon]', note: 'AS đặt tên bảy cột trên dòng kết quả.',
        left: [selected], right: [], to: aliased, holdMs: 4100 },
    ],
  };
}
