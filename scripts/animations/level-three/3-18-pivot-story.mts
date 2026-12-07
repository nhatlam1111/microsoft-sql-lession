import assert from 'node:assert/strict';
import type { FlowCell } from '../../../src/lib/run-flow.ts';
import type { BranchStory } from './branch-story.mts';
import type { Lesson, Ref, Scene, Table } from './story-types.mts';

// Complete, non-identifying projection verified against the read-only lesson database.
const dates: FlowCell[][] = [
  ['2026-08-05', 'Nghỉ ốm', 2, '2026-08-31'],
  ['2026-08-10', 'Phép năm', 2, '2026-08-31'],
  ['2026-08-17', 'Phép năm', 5, '2026-08-31'],
  ['2026-08-24', 'Phép năm', 2, '2026-08-31'],
  ['2026-08-31', 'Phép năm', 3, '2026-08-31'],
  ['2026-09-03', 'Nghỉ ốm', 2, '2026-09-30'],
  ['2026-09-07', 'Phép năm', 2, '2026-09-30'],
  ['2026-09-08', 'Nghỉ ốm', 2, '2026-09-30'],
  ['2026-09-10', 'Việc riêng', 1, '2026-09-30'],
  ['2026-09-11', 'Việc riêng', 1, '2026-09-30'],
  ['2026-09-14', 'Phép năm', 1, '2026-09-30'],
  ['2026-09-15', 'Nghỉ ốm', 1, '2026-09-30'],
  ['2026-09-16', 'Phép năm', 3, '2026-09-30'],
  ['2026-09-21', 'Phép năm', 3, '2026-09-30'],
  ['2026-09-25', 'Việc riêng', 1, '2026-09-30'],
  ['2026-09-28', 'Phép năm', 3, '2026-09-30'],
  ['2026-10-12', 'Phép năm', 2, '2026-10-31'],
  ['2026-10-19', 'Phép năm', 3, '2026-10-31'],
  ['2026-10-20', 'Việc riêng', 1, '2026-10-31'],
  ['2026-10-26', 'Phép năm', 5, '2026-10-31'],
];
const types = ['Phép năm', 'Nghỉ ốm', 'Việc riêng'];
const sourceColumns = ['Thang', 'LoaiNghi', 'SoNgay'];
const sourceTypeOrder = ['Nghỉ ốm', 'Phép năm', 'Việc riêng'];
const sortBySourceQuery = (a: FlowCell[], b: FlowCell[]) =>
  String(a[3]).localeCompare(String(b[3])) ||
  sourceTypeOrder.indexOf(String(a[1])) - sourceTypeOrder.indexOf(String(b[1])) ||
  Number(b[2]) - Number(a[2]);
const projectedRows = (rows: FlowCell[][]) => rows.map(([, type, days, month]) => [month, type, days]);
const orderedDates = [...dates].sort(sortBySourceQuery);
const ordered = projectedRows(orderedDates);
const dependencies = ['scripts/animations/level-three/3-18-pivot-story.mts'];
const cteSql = "WHERE TuNgay >= '20260801' AND TuNgay < '20261101'";
const scope = 'Đủ 20 đơn bắt đầu từ tháng 8 đến hết tháng 10/2026 · mọi trạng thái';
const monthLabel = (date: FlowCell) => 'Tháng ' + Number(String(date).slice(5, 7));

export function sourceStory({ steps }: Lesson): BranchStory {
  assert.deepEqual(ordered.slice(0, 10), steps.at(-1)!.rows);
  const base: Table = {
    title: 'DonNghiPhep trong khoảng ngày', scope, columns: ['TuNgay', 'LoaiNghi', 'SoNgay'],
    rows: dates.map(row => row.slice(0, 3)), rowKeys: dates.map(([date]) => String(date)), compactRows: true,
  };
  const calculateMonth: Table = {
    ...base, title: 'Tháng bắt đầu của từng đơn', columns: [...base.columns, 'Thang'], rows: dates,
  };
  const cte = { ...calculateMonth, title: 'Nguon', columns: sourceColumns, rows: projectedRows(dates) };
  const final = { ...cte, title: 'Bảng nguồn sau khi sắp', rows: ordered, rowKeys: orderedDates.map(([date]) => String(date)) };
  return {
    sceneFile: 'scripts/animations/level-three/scene.html', dependencies,
    layout: 'single', height: 970,
    alt: 'Từ từng ngày bắt đầu, thêm ngày cuối tháng rồi giữ Thang, LoaiNghi và SoNgay. Cuối cùng xếp đủ 20 dòng theo tháng, loại và số ngày.',
    caption: 'Dùng đủ 20 đơn bắt đầu từ tháng 8 đến hết tháng 10/2026, ở mọi trạng thái. Hai dòng Phép năm cùng có 2 ngày trong tháng 8 vẫn là hai đơn riêng.',
    scenes: [
      { step: 0, focus: cteSql, left: [base], right: [],
        note: 'Giữ các ngày bắt đầu từ 01/08 đến trước 01/11/2026. Cả 20 đơn đang lưu đều nằm trong khoảng.', holdMs: 2200 },
      { step: 0, focus: 'EOMONTH(TuNgay)', left: [base], right: [], to: calculateMonth, keyColumn: 'Thang',
        note: 'Lấy ngày cuối tháng từ TuNgay. Đơn bắt đầu 17/08 có khóa 31/08 và vẫn góp 5 ngày.', holdMs: 2400, still: true },
      { step: 0, focus: 'AS [Thang], LoaiNghi, SoNgay', left: [calculateMonth], right: [], to: cte, keyColumn: 'Thang',
        note: 'Nguon giữ Thang, LoaiNghi và SoNgay. TuNgay đã dùng để tính khóa và được thu lại.', holdMs: 2100 },
      { step: 1, left: [cte], right: [],
        note: 'FROM đọc đủ 20 dòng của Nguon. Thứ tự theo ngày bắt đầu chỉ giữ để theo dõi minh họa.', holdMs: 1600 },
      { step: 2, left: [cte], right: [],
        note: 'SELECT giữ nguyên ba cột của Nguon. Hai dòng trùng giá trị vẫn được giữ riêng.', holdMs: 1500 },
      { step: 3, left: [cte], right: [], to: final, keyColumn: 'Thang',
        note: 'Xếp tháng và loại tăng dần, rồi xếp số ngày giảm dần. Bốn dòng Phép năm tháng 8 có 5, 3, 2, 2 ngày.', holdMs: 3300 },
    ],
  };
}

interface CellCalculation {
  rows: number[];
  target: [month: number, type: number];
  value: FlowCell;
  previousValue: FlowCell;
  keyword: string;
}

interface MatrixScene extends Scene {
  calculation?: CellCalculation;
  nextColumns?: string[];
  ordered?: boolean;
}

interface MatrixStory extends BranchStory {
  scenes: MatrixScene[];
}

const rightCell = (month: number, type: number): Ref => ['right', 0, month, type + 1];
const leftCell = (row: number, column: number): Ref => ['left', 0, row, column];

export function matrixStory({ query, steps }: Lesson): MatrixStory {
  const pivot = steps[1].focus.includes('PIVOT (');
  const operation = pivot ? 1 : 3;
  const select = steps.at(-2)!;
  const result = steps.at(-1)!;
  const native = pivot ? steps[1].columns : result.columns;
  const months = result.rows.map(([month]) => month);
  const source: Table = {
    title: 'Nguon', scope, columns: sourceColumns, rows: ordered, compactRows: true,
  };
  assert.deepEqual(ordered.slice(0, 10), steps[0].rows);
  assert.deepEqual(select.rows, result.rows);
  if (pivot) assert.deepEqual(steps[1].rows, result.rows);
  else assert.deepEqual(steps[2].rows, months.map(month => [month]));

  const values = months.map<FlowCell[]>(month => [month, '', '', '']);
  const matrix = (columns = native): Table => ({
    title: pivot ? 'Nguồn sau xoay · p' : 'Tổng ngày theo tháng và loại',
    scope: 'Đủ ba tháng · mỗi tháng một dòng', columns, rows: values.map(row => [...row]),
  });
  const blank = matrix();
  const keyTable = { ...blank, title: 'Ba nhóm tháng', columns: ['Thang'], rows: months.map(month => [month]) };
  const scenes: MatrixScene[] = [{
    step: 0, left: [source], right: [],
    note: 'Nguon có đủ 20 dòng. Mỗi đơn đưa nguyên SoNgay vào tháng bắt đầu.', holdMs: 2400,
  }];
  if (!pivot) scenes.push(
    { step: 1, left: [source], right: [],
      note: 'FROM đọc lại đúng ba cột và 20 dòng của Nguon.', holdMs: 1300 },
    { step: 2, left: [source], right: [keyTable],
      note: 'GROUP BY Thang gom đủ 5 đơn tháng 8, 11 đơn tháng 9 và 4 đơn tháng 10.', holdMs: 2200 },
  );
  scenes.push({ step: operation, left: [source], right: [blank],
    note: pivot ? 'FROM xoay Nguon. Thang làm hàng, ba loại trong IN làm cột.' :
      'Mỗi biểu thức SUM(CASE…) có một ô cho mỗi tháng. Xét từng loại trên đủ các đơn của tháng đó.',
    holdMs: 1900 });

  for (const [monthIndex, month] of months.entries()) {
    const rows = ordered.filter(([key]) => key === month);
    const group = {
      ...source, title: monthLabel(month) + ' · các đơn trong nhóm',
      scope: rows.length + ' trong 20 đơn · đủ các dòng của tháng này', rows,
    };
    for (const [typeIndex, type] of types.entries()) {
      const target: [number, number] = [monthIndex, typeIndex];
      const contributors = rows.flatMap(([, kind], row) => kind === type ? [row] : []);
      const operands = contributors.map(row => rows[row][2]);
      const total = operands.length ? operands.reduce<number>((sum, days) => sum + Number(days), 0) : null;
      assert.equal(total, result.rows[monthIndex][typeIndex + 1]);
      const calculate = pivot ? group : {
        ...group, scope: group.scope + ' · CASE xét ' + type,
        columns: [...group.columns, 'CASE'],
        rows: rows.map((row, index) => [...row, contributors.includes(index) ? row[2] : null]),
      };
      const expression = pivot ? (typeIndex === 0 ? 'SUM(SoNgay)' : 'FOR LoaiNghi IN') :
        query.split('\n').find(line => line.includes("N'" + type + "'"))!.trim().replace(/,$/, '');
      if (!pivot) {
        const emptyCase = { ...calculate, rows: rows.map(row => [...row, '']) };
        scenes.push({ step: operation, focus: expression, left: [emptyCase], right: [matrix()], to: calculate,
          note: 'CASE xét ' + type + ' trên từng dòng. Dòng đúng loại trả SoNgay, dòng khác loại trả NULL.',
          holdMs: monthIndex === 0 ? 1400 : 850,
          still: monthIndex === 0 && typeIndex === 0 });
      }
      if (pivot && monthIndex === 0 && typeIndex === 0) {
        for (const n of [1, 2]) {
          const partial = operands.slice(0, n).reduce<number>((sum, days) => sum + Number(days), 0);
          const previousValue = values[monthIndex][typeIndex + 1];
          values[monthIndex][typeIndex + 1] = partial;
          scenes.push({ step: operation, focus: expression, left: [group], right: [matrix()],
            calculation: { rows: contributors.slice(0, n), target, value: operands[n - 1], previousValue, keyword: 'SUM' },
            moves: [{ from: leftCell(contributors[n - 1], 2), to: rightCell(...target) }],
            note: n === 1 ? 'Phép năm tháng 8: dòng 5 ngày đi vào đúng ô. Đây là số đang cộng.' :
              'Dòng 3 ngày đi vào cùng ô. Tổng tạm của ô Phép năm tháng 8 là 5 + 3 = 8.', holdMs: 1350 });
        }
      }
      const previousValue = values[monthIndex][typeIndex + 1];
      values[monthIndex][typeIndex + 1] = total;
      scenes.push({
        step: operation, focus: expression, left: [calculate], right: [matrix()],
        calculation: { rows: contributors, target, value: total, previousValue, keyword: 'SUM' },
        aggregates: contributors.length ? [{
          keyword: 'SUM', from: contributors.map(row => leftCell(row, pivot ? 2 : 3)), to: rightCell(...target),
        }] : undefined,
        note: monthLabel(month) + ' · ' + type + (total === null ? ': không có giá trị để cộng, ô nhận NULL.' :
          ': ' + operands.join(' + ') + (operands.length > 1 ? ' = ' + total : '') + ' ngày.'),
        holdMs: total === null || (monthIndex === 0 && typeIndex === 0) ? 2050 : 1350,
        still: (monthIndex === 0 && (typeIndex === 0 || typeIndex === 2)) || (monthIndex === 2 && typeIndex === 1),
      });
    }
  }
  const report = { ...matrix(result.columns), title: 'Báo cáo ngày trên đơn' };
  assert.deepEqual(report.rows, result.rows);
  const finalInput = {
    ...source, title: 'Tháng 10 · các đơn trong nhóm',
    scope: '4 trong 20 đơn · đủ các dòng của tháng này', rows: ordered.filter(([month]) => month === months.at(-1)),
  };
  if (pivot) scenes.push({ step: 2, left: [finalInput], right: [matrix()], to: report, nextColumns: report.columns,
    note: 'SELECT ngoài dùng p.Thang và đặt tên lại ba cột. Các ô giữ nguyên số ngày hoặc NULL.', holdMs: 1950 });
  scenes.push({ step: steps.length - 1, left: [], right: [report], ordered: true,
    note: pivot ? 'ORDER BY p.Thang trình bày tháng 8, 9, 10. Ba dòng khớp từng ô với SUM(CASE…).':
      'ORDER BY Thang trình bày tháng 8, 9, 10. Các giá trị và hai ô NULL khớp bảng PIVOT.', holdMs: 3100 });

  return {
    sceneFile: 'scripts/animations/level-three/3-18-pivot-scene.html', dependencies, height: 1070, scenes,
    alt: pivot ? 'Hai mươi đơn của nguồn đi vào chín ô tháng và loại của PIVOT trong FROM. Phép năm tháng 8 là 12; Việc riêng tháng 8 và Nghỉ ốm tháng 10 là NULL.' :
      'Mỗi CASE giữ số ngày đúng loại hoặc trả NULL. Ba SUM tính ba loại riêng trong mỗi tháng, trùng chín ô của PIVOT.',
    caption: 'Dùng cả 20 đơn đang lưu từ tháng 8 đến hết tháng 10/2026. Mỗi cảnh tính dùng đủ dòng của tháng đang xét. Báo cáo có đủ ba tháng, với hai ô NULL.',
  };
}
