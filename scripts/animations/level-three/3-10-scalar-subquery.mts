import assert from 'node:assert/strict';
import { rowCount, type FlowCell } from '../../../src/lib/run-flow.ts';
import { branchSceneFile, type BranchStory } from './branch-story.mts';
import type { Lesson, Table } from './story-types.mts';

export default function scalarSubquery({ steps }: Lesson): BranchStory {
  const [source, select, order] = steps;
  const keys = ['NV047', 'NV021'];
  const columns = ['MaNV', 'HoTen', 'MaPB'];
  const from: Table = {
    title: 'Hồ sơ · NhanVien', columns, weights: [1.15, 2.15, 0.8],
    rows: keys.map(key => {
      const found = source.rows.find(([id]) => id === key);
      assert(found, key);
      return columns.map(column => found[source.columns.indexOf(column)]);
    }),
    scope: `Trích ${keys.length} trong ${rowCount(source)} hồ sơ · 3 trong ${source.columns.length} cột nguồn`,
  };
  assert(select.examples?.length === 2 && select.examples[0].table);
  const [matches, empty] = select.examples;
  const expression = 'COUNT(hd.MaHD)';
  const value = (key: string, exampleValue: FlowCell | undefined) => {
    const row = select.rows.find(([id]) => id === key);
    assert(row && row[2] === exampleValue, key);
    return row[2];
  };
  const three = value('NV021', matches.calculations?.[0]?.value);
  const zero = value('NV047', empty.calculations?.[0]?.value);
  const table = (code: string, rows: FlowCell[][]): Table => ({
    title: `HopDong · ${code}`, scope: rows.length ? `Đủ ${rows.length} hợp đồng cùng mã` : '0 hợp đồng cùng mã',
    columns: ['MaHD', 'MaNV'], weights: [1.4, 1], rows,
  });
  const contracts = table('NV021', matches.table!.rows);
  const noContracts = table('NV047', []);
  const base: Table = {
    ...from, columns: [...columns, expression], columnKeys: [...columns, 'SoHopDong'],
    weights: [1.1, 2.1, 0.75, 2.05], rows: from.rows.map(row => [...row, '']),
    scope: `Trích ${keys.length} trong ${rowCount(select)} hồ sơ · thêm ô số hợp đồng`,
  };
  const firstCount = { ...base, rows: [base.rows[0], [...from.rows[1], three]] };
  const bothCounts = { ...base, rows: [[...from.rows[0], zero], firstCount.rows[1]] };
  const projected: Table = {
    ...bothCounts, columns: ['MaNV', 'HoTen', expression], columnKeys: select.columns, weights: [1.15, 2.4, 2.05],
    rows: bothCounts.rows.map(([code, name, , count]) => [code, name, count]),
    scope: `Trích ${keys.length} trong ${rowCount(select)} hồ sơ · giữ 3 cột SELECT`,
  };
  const aliased = { ...projected, columns: select.columns };

  return {
    sceneFile: branchSceneFile, height: 550,
    alt: 'Ghim NV021, đếm ba hợp đồng và đưa 3 vào dòng NV021. Ghim NV047, đếm tập rỗng và đưa 0 vào dòng NV047. Sau đó chọn cột và sắp mã.',
    caption: 'Phần trích hai hồ sơ minh họa câu con theo MaNV. Danh sách vẫn giữ cả 48 hồ sơ.',
    scenes: [
      { step: 0, left: [from], right: [], note: 'Câu ngoài xét toàn bộ 48 hồ sơ.', holdMs: 900 },
      { step: 1, left: [from], right: [], focus: expression, to: base, note: 'Mở một ô đếm trên từng dòng ngoài.' },
      { step: 1, left: [base], right: [contracts], focus: 'WHERE hd.MaNV = nv.MaNV',
        marks: [['left', 0, 1, 0]], note: 'Ghim NV021. Ba hợp đồng cùng mã đi vào phép đếm.', holdMs: 1150 },
      { step: 1, left: [firstCount], right: [contracts], focus: expression, marks: [['left', 0, 1, 0]], counting: true,
        move: { from: ['right', 0, 'all'], to: ['left', 0, 1, 3], text: String(three) },
        note: 'COUNT đưa 3 về ô cùng hàng NV021.', still: true, holdMs: 1250 },
      { step: 1, left: [firstCount], right: [noContracts], focus: 'WHERE hd.MaNV = nv.MaNV',
        marks: [['left', 0, 0, 0]], note: 'Ghim NV047. Không có hợp đồng nào cùng mã.', holdMs: 1150 },
      { step: 1, left: [bothCounts], right: [noContracts], focus: expression, marks: [['left', 0, 0, 0]], counting: true,
        move: { from: ['right', 0, 'all'], to: ['left', 0, 0, 3], text: String(zero) },
        note: 'COUNT trên tập rỗng đưa 0 về ô cùng hàng NV047.', still: true, holdMs: 1250 },
      { step: 1, left: [bothCounts], right: [], focus: 'SELECT nv.MaNV, nv.HoTen,', to: projected,
        pendingScope: 'Đang thu cột MaPB', note: 'Hai ô đã có số. Thu MaPB ngoài danh sách chọn.', still: true, holdMs: 800 },
      { step: 1, left: [projected], right: [], focus: 'AS [SoHopDong]', to: aliased, note: 'Đặt tên cột kết quả là SoHopDong.' },
      { step: 2, left: [aliased], right: [], keyColumn: 'MaNV',
        to: { ...aliased, rows: order.rows.filter(([key]) => keys.includes(String(key))) },
        note: 'Xếp mã tăng dần. Các số vẫn đi cùng đúng hồ sơ.', holdMs: 2650 },
    ],
  };
}
