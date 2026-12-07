import assert from 'node:assert/strict';
import { rowCount } from '../../../src/lib/run-flow.ts';
import { filterInPlace } from './group-scenes.mts';
import type { Lesson, Ref, Story, Table } from './story-types.mts';

export default function windowStatistics({ steps }: Lesson): Story {
  const [from, where, select, order] = steps;
  assert.equal(rowCount(where), 4);
  assert.deepEqual(select.rows, order.rows);
  const [, firstTie, secondTie, highest] = select.rows;
  assert.equal(firstTie[1], secondTie[1]);
  assert.deepEqual(firstTie.slice(2), secondTie.slice(2));
  assert.deepEqual(firstTie.slice(2), [0.75, 1 / 3, 16086250, 15693000]);
  assert.equal((Number(highest[1]) - Number(secondTie[1])) / 4 + Number(secondTie[1]), firstTie[4]);

  const source: Table = {
    title: 'BangLuong', scope: `Trích ${from.rows.length} trong ${rowCount(from)} dòng lương`,
    columns: from.columns.slice(1), rows: from.rows.map(row => row.slice(1)), weights: [0.8, 1, 1.35],
    rowKeys: from.rows.map(row => String(row[0])),
  };
  const filtered: Table = {
    ...source, scope: 'Đủ 4 dòng qua WHERE · kỳ 2026-09', rows: where.rows.map(row => row.slice(1)),
    rowKeys: where.rows.map(row => String(row[0])),
  };
  const result = (title: string, visibleColumns: number): Table => ({
    title, scope: 'Đủ 4 dòng trong cùng cửa sổ · thực lĩnh và ngưỡng tính bằng đồng',
    columns: select.columns, weights: [0.8, 1.1, 1.4, 1.65, 1.55, 1.4],
    rowKeys: filtered.rowKeys,
    rows: select.rows.map(row => row.map((value, column) => {
      if (column >= visibleColumns) return '';
      return column === 3 && value === 1 / 3 ? '0.3333…' : value;
    })),
  });
  const slot = (row: number, column: number): Ref => ['left', 0, row, column];
  const tiedValues = [slot(1, 1), slot(2, 1)];
  const traces: { focus: string; title: string; sources: Ref[]; links: [Ref, Ref][]; note: string }[] = [
    {
      focus: 'CUME_DIST() OVER (ORDER BY ThucLinh ASC)',
      title: 'Tỷ lệ dòng ở mức đang xét hoặc thấp hơn',
      sources: [slot(0, 1), ...tiedValues],
      links: [0, 1, 2].map(row => [slot(row, 1), slot(1, 2)]),
      note: 'Với hai dòng 15.693.000 đồng, cả ba dòng được đánh dấu đều nhỏ hơn hoặc bằng mức đó. Tỷ lệ là 3/4 = 0,75.',
    },
    {
      focus: 'PERCENT_RANK() OVER (ORDER BY ThucLinh ASC)',
      title: 'Vị trí tính từ hạng', sources: tiedValues,
      links: [[slot(1, 1), slot(1, 3)], [slot(2, 1), slot(2, 3)]],
      note: 'Hai dòng 15.693.000 đồng cùng hạng 2. Vị trí tương đối của mỗi dòng là (2 − 1) / (4 − 1), tức 1/3.',
    },
    {
      focus: 'PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY ThucLinh ASC) OVER ()',
      title: 'P75 liên tục · vị trí 3,25', sources: [slot(2, 1), slot(3, 1)],
      links: [[slot(2, 1), slot(2, 4)], [slot(3, 1), slot(2, 4)]],
      note: 'Đi 1/4 quãng từ dòng 3 (15.693.000) đến dòng 4 (17.266.000) cho 16.086.250 đồng. Ghi ngưỡng chung vào cả bốn dòng.',
    },
    {
      focus: 'PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ThucLinh ASC) OVER ()',
      title: 'P75 rời rạc · ngưỡng tích lũy 0,75', sources: [slot(1, 2), slot(2, 2)],
      links: [[slot(1, 2), slot(1, 5)]],
      note: 'Mức 15.693.000 đồng là mức đầu tiên có tỷ lệ tích lũy đạt 0,75. Ghi chính mức đó vào cả bốn dòng.',
    },
  ];
  const calculations = traces.map(({ focus, title, sources, links, note }, i) => {
    const column = i + 2;
    return {
      step: 2, focus, left: [result(title, column + 1)], right: [],
      marks: i < 2 ? tiedValues : [], accepted: sources,
      links,
      reveal: select.rows.map((_, row) => slot(row, column)),
      note, leadMs: 750, holdMs: i === 2 ? 4700 : 3700, still: true,
    };
  });

  return {
    layout: 'single', height: 655,
    alt: 'Bốn dòng lương được giữ. Hai dòng 15.693.000 đồng cùng có tỷ lệ tích lũy 0,75 và vị trí tương đối 1/3. Hai ngưỡng P75 là 16.086.250 đồng và 15.693.000 đồng.',
    caption: 'Hai cửa sổ đo vị trí dùng cùng chiều tăng dần. Hai ngưỡng P75 tính trên bốn dòng được chọn rồi lặp cạnh từng mã.',
    scenes: [
      { step: 0, left: [source], right: [],
        note: 'Đọc BangLuong. Phần trích có hai kỳ của NV017 để soi điều kiện.', holdMs: 1800 },
      ...filterInPlace(1, source, filtered, 'NV021 tháng 9 sai mã. NV017 tháng 8 đúng mã nhưng sai kỳ.',
        'Bốn dòng qua WHERE tạo thành tập dùng cho mọi phép tính.'),
      { step: 2, left: [filtered], right: [], to: result('Giữ mã và mức thực lĩnh', 2),
        note: 'Mở bốn cột mới trên cùng bốn dòng. Hai mức 15.693.000 đồng đứng liền nhau.', holdMs: 1900 },
      ...calculations,
      { step: 3, left: [result('Kết quả đối chiếu thực lĩnh của bốn mã', 6)], right: [],
        note: 'ORDER BY cuối trình bày theo số tiền rồi mã. NV017 đứng trước NV039 dù hai dòng cùng mức thực lĩnh.', holdMs: 3600 },
    ],
  };
}
