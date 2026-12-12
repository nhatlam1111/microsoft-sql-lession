import { runInNewContext } from 'node:vm';
import { it, expect } from 'vitest';
import { experimental_AstroContainer } from 'astro/container';
import AnimatedFlow from '../src/components/lesson/AnimatedFlow.astro';
import { readAnimation } from '../src/lib/animation-assets';
import { lessonBlocks } from './helpers/lesson-blocks';
import { seedRows } from './helpers/hrm-seed';
import { selectStory } from '../scripts/animations/select-story';
import { moveBatches, storyboard } from '../scripts/animations/storyboard.mts';
import { orderTopStory } from '../scripts/animations/order-top-story.mts';
import aggregateStory from '../scripts/animations/level-three/3-1-aggregate.mts';
import groupByStory from '../scripts/animations/level-three/3-2-group-by.mts';
import havingStory from '../scripts/animations/level-three/3-3-having.mts';
import innerJoinStory from '../scripts/animations/level-three/3-4-inner-join.mts';
import leftJoinStory from '../scripts/animations/level-three/3-5-left-join.mts';
import multiJoinStory from '../scripts/animations/level-three/3-6-multi-join.mts';
import selfJoinStory from '../scripts/animations/level-three/3-7-self-join.mts';
import unionStory from '../scripts/animations/level-three/union-story.mts';
import subqueryInStory from '../scripts/animations/level-three/3-9-subquery-in.mts';
import scalarSubqueryStory from '../scripts/animations/level-three/3-10-scalar-subquery.mts';
import rowNumberStory from '../scripts/animations/level-three/3-13-row-number.mts';
import windowOffsetsStory from '../scripts/animations/level-three/3-14-window-offsets.mts';
import filterAfterLeadStory from '../scripts/animations/level-three/3-14-filter-after-lead.mts';
import windowAggregateStory from '../scripts/animations/level-three/3-15-window-aggregate.mts';
import { hrmUnits } from '../scripts/animations/hrm-units.mts';
import type { Lesson } from '../scripts/animations/level-three/story-types.mts';
const units = hrmUnits('src/content/lessons');
function readLevelThreeUnit(id: string): Lesson {
  const unit = units.get(id);
  if (unit?.kind !== 'sql') throw Error(id);
  return unit;
}
import { batchWhere } from '../scripts/animations/level-three/filter-scenes.mts';
import { readLessonFiles } from './helpers/lessons';
import { mkdirSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const lesson = lessonBlocks('2-1-chon-cot-dat-ten-cot');

it('keeps every sampled contract through ROW_NUMBER, then removes only rows whose number exceeds one', () => {
  const { scenes } = rowNumberStory(readLevelThreeUnit('3-13-row-number'));
  const numbering = scenes.find(scene => scene.focus === 'ROW_NUMBER()')!;
  expect(numbering.to!.rowKeys).toEqual(numbering.left[0].rowKeys);
  expect(numbering.to!.rows.map(row => [row[0], row[3]])).toEqual([
    ['NV021', 1], ['NV021', 2], ['NV021', 3], ['NV004', 1],
  ]);
  const filter = scenes.find(scene => scene.step === 1 && scene.to)!;
  expect(filter.left[0]).toEqual(numbering.to);
  expect(filter.to!.rows.map(row => row[1])).toEqual(['HD2024-005', 'HD2015-001']);
});

it('moves window values inside the same employee and reads LEAD before removing September', () => {
  const { scenes } = windowOffsetsStory(readLevelThreeUnit('3-14-window-offsets'));
  const offsets = scenes.filter(scene => scene.move).map(scene => {
    const { from, to } = scene.move!;
    const table = scene.left[0];
    expect(from[2]).not.toBe('all');
    expect(to[2]).not.toBe('all');
    const logicalColumn = (ref: typeof from) => Number(ref[3]) + (ref[2] === 1 ? 1 : 0);
    const source = table.rows[Number(from[2])];
    const target = table.rows[Number(to[2])];
    expect(source[0]).toBe(target[0]);
    expect(source[logicalColumn(from)]).toBe(target[logicalColumn(to)]);
    expect(scene.reveal).toContainEqual(to);
    return [source[1], target[1], target[logicalColumn(to)]];
  });
  expect(offsets).toEqual([
    ['2026-08', '2026-09', 21], ['2026-09', '2026-08', 19],
  ]);
  const filter = filterAfterLeadStory(readLevelThreeUnit('3-14-filter-after-lead')).scenes;
  const computed = filter.find(scene => scene.moves)!.left[0];
  const collapsed = filter.find(scene => scene.step === 1 && scene.to)!;
  expect(computed.rows).toHaveLength(5);
  expect(collapsed.left[0]).toEqual(computed);
  expect(collapsed.to!.rows).toEqual(computed.rows.filter(row => row[1] === '2026-08'));
  expect(collapsed.to!.rows[0]).toEqual(['NV001', '2026-08', 21, 19]);
});

it.each([
  ['3-8-union', 1, 1],
  ['3-8-union-all', 2, 2],
] as const)('%s sends each branch occurrence to its own slot and retains the right copies', (id, same, repeated) => {
  const unit = readLevelThreeUnit(id);
  const { scenes } = unionStory(unit);
  const assembly = scenes.find(scene => scene.joinTable)!;
  expect(assembly.left[0].rows).toContainEqual(['NV005']);
  expect(assembly.right[0].rows).toContainEqual(['NV005']);
  expect(assembly.right[0].rows.filter(([code]) => code === 'NV017')).toHaveLength(2);
  expect(new Set(assembly.joinTable!.rowKeys).size).toBe(assembly.joinTable!.rows.length);
  expect(assembly.moves!.map(({ from, to }) => {
    expect(to[0]).toBe('working');
    const source = from[0] === 'left' ? assembly.left[0] : assembly.right[0];
    expect(assembly.joinTable!.rows[Number(to[2])]).toEqual(source.rows[Number(from[2])]);
    return to[2];
  })).toEqual(assembly.joinTable!.rows.map((_, i) => i));
  const order = scenes.at(-1)!;
  expect(order.left[0].rows.filter(([code]) => code === 'NV005')).toHaveLength(same);
  expect(order.left[0].rows.filter(([code]) => code === 'NV017')).toHaveLength(repeated);
  expect(order.to!.rows.map(([code]) => code)).toEqual(order.left[0].rows.map(([code]) => code).sort());
});

it('shows both independent inputs in the accessible HTML of each set operation', async () => {
  const container = await experimental_AstroContainer.create();
  for (const id of ['3-8-union', '3-8-union-all']) {
    const { query, steps } = readLevelThreeUnit(id);
    const html = await container.renderToString(AnimatedFlow, { props: { query, steps, animation: id } });
    const sections = html.split(/<section\b[^>]*\bclass="af-step"[^>]*>/);
    const tables = (fragment: string, step: number) =>
      [...fragment.matchAll(new RegExp(`aria-label="Đầu vào bước ${step}"[^>]*>\\s*<table\\b[^>]*>([\\s\\S]*?)<\\/table>`, 'g'))];
    expect(tables(sections[1], 1)).toHaveLength(0);
    expect(tables(sections[2], 2)).toHaveLength(0);
    const inputs = tables(sections[3], 3);
    expect(inputs).toHaveLength(2);
    expect(inputs[0][1]).toMatch(/5 trong 9 dòng[\s\S]*NV005/);
    expect(inputs[1][1]).toMatch(/5 trong 76 dòng[\s\S]*NV005/);
    expect(tables(sections[4], 4)).toHaveLength(1);
  }
});

it('uses the IN child list to mark matching keys without copying rows out of the child', () => {
  const { scenes } = subqueryInStory(readLevelThreeUnit('3-9-subquery-in'));
  const comparison = scenes.find(scene => scene.links)!;
  expect(comparison.right[0].rows).toHaveLength(9);
  expect(comparison.links!.map(([outer, child]) => {
    const a = comparison.left[0].rows[Number(outer[2])][0];
    expect(comparison.right[0].rows[Number(child[2])][0]).toBe(a);
    return a;
  })).toContain('NV005');
  expect(comparison.rejectedRows).toContain('NV001');
  const collapse = scenes.find(scene => scene.rejectedRows && scene.to)!;
  expect(collapse.to!.rows.map(([code]) => code)).toEqual(
    comparison.left[0].rows.map(([code]) => code).filter(code => comparison.keptRows!.includes(String(code))),
  );
  expect(collapse.to!.rows.map(([code]) => code)).not.toContain('NV001');
});

it('places both scalar counts on their original outer rows before removing columns', () => {
  const { scenes } = scalarSubqueryStory(readLevelThreeUnit('3-10-scalar-subquery'));
  const counts = scenes.filter(scene => scene.counting);
  expect(counts.map(scene => {
    const { to, text } = scene.move!;
    const row = scene.left[0].rows[Number(to[2])];
    expect(scene.marks).toContainEqual(['left', 0, to[2], 0]);
    expect(text).toBe(String(row[Number(to[3])]));
    expect(scene.left[0].columns).toContain('MaPB');
    return [row[0], scene.right[0].rows.length, row[Number(to[3])]];
  })).toEqual([['NV021', 3, 3], ['NV047', 0, 0]]);
  const projection = scenes.find(scene => scene.to && !scene.to.columns.includes('MaPB'))!;
  expect(scenes.indexOf(projection)).toBeGreaterThan(scenes.indexOf(counts[1]));
  expect(projection.left[0].rows).toEqual(counts[1].left[0].rows);
  expect(projection.to!.rows.map(row => [row[0], row[2]])).toEqual([['NV047', 0], ['NV021', 3]]);
});

it.each([
  ['2-5-null-o-trong', '2-5-null', [2, 1, 1]],
  ['2-6-distinct-bo-dong-trung', '2-6-distinct', [2]],
  ['2-7-ham-chuoi-tieng-viet', '2-7-strings', [1, 1, 1, 1, 1]],
  ['2-11-moc-thoi-gian-hr', '2-8-dates', [2, 1, 1]],
  ['2-12-case-when-ham-if', '2-9-case', [1, 1, 1, 1]],
] as const)('%s groups only copied SELECT columns into one transfer', (slug, id, sizes) => {
  const { query, steps } = lessonBlocks(slug);
  const scenes = storyboard(id, query, steps);
  const select = scenes.find(scene => scene.clause === 'SELECT')!;
  const batches = moveBatches(select);
  expect(batches.map(batch => batch.length)).toEqual(sizes);
  expect(batches.flat()).toEqual(select.moves);
  for (const scene of scenes.filter(scene => !['SELECT', 'WHERE'].includes(scene.clause))) {
    expect(moveBatches(scene)).toEqual(scene.moves.map(move => [move]));
  }
});

it.each([
  ['2-5-null-o-trong', '2-5-null', ['NV044', 'NV008']],
  ['2-7-ham-chuoi-tieng-viet', '2-7-strings', ['NV011', 'NV007']],
  ['2-11-moc-thoi-gian-hr', '2-8-dates', ['HD2024-008', 'HD2025-014']],
  ['2-12-case-when-ham-if', '2-9-case', ['NV003', 'NV045', 'NV025']],
] as const)('%s groups the entire WHERE result into one transfer', (slug, id, keys) => {
  const { query, steps } = lessonBlocks(slug);
  const scene = storyboard(id, query, steps).find(item => item.clause === 'WHERE')!;
  const batches = moveBatches(scene);
  expect(batches).toHaveLength(1);
  expect(batches[0].map(move => {
    expect(move.from).toHaveProperty('row');
    const row = scene.left.rows[(move.from as { row: number }).row];
    expect(scene.right!.rows[(move.to as { row: number }).row]).toEqual(row);
    return row[0];
  })).toEqual(keys);
  expect(scene.right!.columns).toEqual(scene.left.columns);
});

it('batchWhere matches complete rows when a JOIN repeats the leading key', () => {
  const columns = ['MaNV', 'MaHD'];
  const source = { title: 'Sau LEFT JOIN', columns, rows: [['X', 'HD01'], ['X', null], ['Y', 'HD02']] };
  const passed = { title: 'Sau WHERE', columns, rows: [['X', null]] };
  const phases = batchWhere(source, passed, { mark: 'Xét IS NULL', transfer: 'Chuyển dòng đạt' });
  expect(phases.map(scene => scene.accepted)).toEqual([[['left', 0, 1]], [['left', 0, 1]]]);
  expect(phases[0].rejected).toEqual([['left', 0, 0], ['left', 0, 2]]);
  expect(phases[1].moves).toEqual([{ from: ['left', 0, 1], to: ['right', 0, 0] }]);
});

it('3.5 adds matched pairs one at a time before unmatched employees, then filters and projects in place', () => {
  const { scenes } = leftJoinStory(lessonBlocks('3-5-left-join'));
  const joins = scenes.filter(scene => scene.step === 1 && scene.moves?.length);
  expect(joins).toHaveLength(5);
  const matched = joins.slice(0, 3);
  const unmatched = joins.slice(3);
  const contracts = ['HD2021-001', 'HD2021-002', 'HD2024-005'];
  matched.forEach((scene, index) => {
    expect(scene.joinTable!.rows.map(row => row[2])).toEqual(contracts.slice(0, index + 1));
    expect(scene.moves!.map(move => move.to[2])).toEqual(Array(5).fill(index));
    expect(scene.inFlightScope).toContain(`${index} / 3`);
    expect(scene.joinTable!.scope).toContain(`${index + 1} / 3`);
  });
  expect(unmatched.map(scene => scene.joinTable!.rows.at(-1)!.slice(0, 3))).toEqual([
    ['NV048', 'Đỗ Minh Quân', null], ['NV047', 'Phạm Ngọc Ánh', null],
  ]);
  expect(unmatched.map(scene => scene.reveal?.[0][3])).toEqual([2, 2]);
  expect(unmatched.map(scene => scene.inFlightScope)).toEqual([
    'Đã có 3 / 5 dòng trong phần trích', 'Đã có 4 / 5 dòng trong phần trích',
  ]);
  const [verdict, collapse] = scenes.filter(scene => scene.step === 2);
  expect(verdict.right).toEqual([]);
  expect(verdict.left[0]).toEqual(joins.at(-1)!.joinTable);
  expect(verdict.keptRows).toHaveLength(2);
  expect(verdict.rejectedRows).toHaveLength(3);
  expect(collapse.to!.columns).toEqual(verdict.left[0].columns);
  expect(collapse.to!.rows.map(row => [row[0], row[2]])).toEqual([['NV048', null], ['NV047', null]]);
  const projection = scenes.find(scene => scene.step === 3)!;
  expect(projection.left[0]).toEqual(collapse.to);
  expect(projection.right).toEqual([]);
  expect(projection.to!.columns).not.toContain('MaHD');
});

it.each([
  ['3-4-inner-join-vlookup', innerJoinStory, [0, 1, 2, 3]],
  ['3-5-left-join', leftJoinStory, [0, 1, 3, 4]],
  ['3-6-ket-nhieu-bang', multiJoinStory, [0, 1, 2, 3, 5]],
] as const)('%s keeps selected rows in one table in output column order', (slug, build, sourceIndexes) => {
  const data = lessonBlocks(slug);
  const index = data.steps.findIndex(step => step.clause === 'SELECT');
  const story = build(data);
  const scenes = story.scenes.filter(scene => scene.step === index);
  expect(scenes).toHaveLength(1);
  const [scene] = scenes;
  expect(scene.right).toEqual([]);
  expect(scene.to!.columns).toEqual(data.steps[index].columns);
  expect(scene.to!.rows).toEqual(scene.left[0].rows.map(row => sourceIndexes.map(column => row[column])));
  for (const row of scene.to!.rows) expect(data.steps[index].rows).toContainEqual(row);
  if (slug === '3-6-ket-nhieu-bang') {
    const payout = story.scenes.findLast(item => item.step === index - 1 && item.moves?.length)!;
    const contract = story.scenes.findLast(item => item.step === index - 2 && item.moves?.length)!;
    expect(payout.joinTable).toEqual(scene.left[0]);
    expect(payout.left[0]).toEqual(contract.joinTable);
    expect(payout.right[0].columns).toEqual(['MaNV', 'KyLuong', 'ThucLinh']);
    expect(payout.joinTable!.rows[0].slice(0, 4)).toEqual(contract.joinTable!.rows.find(row => row[0] === 'NV021'));
    expect(payout.joinTable!.scope).toContain('43');
    expect(contract.joinTable!.scope).toContain('45');
  }
});

it.each([
  ['3-4-inner-join', innerJoinStory, 1, [0, 2, 3], [
    ['NV005', 'KT', 'Kế toán'], ['NV004', 'BGD', 'Ban Giám đốc'], ['NV003', 'KD', 'Kinh doanh'],
    ['NV002', 'KD', 'Kinh doanh'], ['NV001', 'KT', 'Kế toán'],
  ]],
  ['3-6-multi-join', multiJoinStory, 1, [0, 2], [
    ['NV041', 'HD2020-001'], ['NV021', 'HD2024-005'], ['NV001', 'HD2024-018'],
  ]],
  ['3-6-multi-join', multiJoinStory, 2, [0, 2, 4, 5], [
    ['NV021', 'HD2024-005', '2026-09', '16457000'], ['NV001', 'HD2024-018', '2026-09', '13285000'],
  ]],
  ['3-15-window-aggregate', windowAggregateStory, 1, [0, 1, 2], [
    ['IT', 'NV007', '2026-09'], ['KT', 'NV001', '2026-09'], ['KT', 'NV001', '2026-08'],
    ['BGD', 'NV004', '2026-09'], ['BGD', 'NV004', '2026-08'], ['IT', 'NV046', '2026-09'],
    ['IT', 'NV043', '2026-09'], ['IT', 'NV039', '2026-09'],
  ]],
] as const)('%s places one whole JOIN pair at a time', (id, build, step, columns, expected) => {
  const { scenes } = build(readLevelThreeUnit(id));
  const arrivals = scenes.filter(scene => scene.step === step && scene.joinTable && scene.moves?.length);
  expect(arrivals).toHaveLength(expected.length);
  arrivals.forEach((scene, index) => {
    expect(scene.joinTable!.rows.map(row => columns.map(column => row[column]))).toEqual(expected.slice(0, index + 1));
    expect(scene.moves!.every(move => move.to[0] === 'working' && move.to[2] === index)).toBe(true);
    expect(scene.moves!.map(move => move.to[3]).sort((a, b) => Number(a) - Number(b))).toEqual(
      [...scene.joinTable!.columns.keys()],
    );
  });
});

it('3.7 shows both manager pairs through MaQuanLy before copying their names', () => {
  const { scenes } = selfJoinStory(lessonBlocks('3-7-self-join-quan-ly'));
  const firstTransfer = scenes.findIndex(scene => scene.moves?.length);
  const { left, right, links } = scenes.slice(0, firstTransfer).findLast(scene => scene.links?.length)!;
  expect(links!.map(([[, , nv, from], [, , ql, to]]) => [
    left[0].rows[nv as number][0], left[0].columns[from as number],
    right[0].rows[ql as number][0], right[0].columns[to as number],
  ])).toEqual([['NV005', 'MaQuanLy', 'NV004', 'MaNV'], ['NV001', 'MaQuanLy', 'NV005', 'MaNV']]);
  const transfers = scenes.filter(scene => scene.moves?.length && scene.joinTable);
  expect(transfers.map(scene => scene.joinTable!.rows.map(row => [row[0], row[3], row[4]]))).toEqual([
    [['NV005', 'NV004', 'Hoàng Minh Tuấn']],
    [['NV005', 'NV004', 'Hoàng Minh Tuấn'], ['NV001', 'NV005', 'Vũ Thị Lan']],
    [['NV005', 'NV004', 'Hoàng Minh Tuấn'], ['NV001', 'NV005', 'Vũ Thị Lan'], ['NV004', null, null]],
  ]);
});

it('3.3 filters the full group table before renaming the count in place', () => {
  const lesson = lessonBlocks('3-3-having-loc-sau-khi-gop');
  const scenes = havingStory(lesson).scenes;
  const [verdict, collapse] = scenes.filter(scene => scene.step === 3);
  expect(verdict.left[0].rows).toHaveLength(6);
  expect(verdict.keptRows).toEqual(['total-KD']);
  expect(verdict.rejectedRows).toHaveLength(5);
  expect(verdict.rejectedRows).toContain('total-IT');
  expect(collapse.left[0]).toEqual(verdict.left[0]);
  expect(collapse.to!.rows).toEqual([['KD', 13]]);
  const [projection, alias] = scenes.filter(scene => scene.step === 4);
  expect(projection.left[0]).toEqual(collapse.to);
  expect(alias.left[0]).toEqual(projection.left[0]);
  expect(alias.focus).toBe('AS [SoHoSo]');
  expect(alias.to!.columns).toEqual(lesson.steps[4].columns);
  expect(alias.to!.rows).toEqual(projection.left[0].rows);
});

it('lesson 3.1 inserts one subtotal below all nine inputs and collapses it to the SQL output', () => {
  const lesson = lessonBlocks('3-1-count-sum-avg');
  const inputs = lesson.steps[1].rows.map(([id, , days]) => [id, days]);
  const results = lesson.steps[2];
  const story = aggregateStory(lesson);
  const scenes = story.scenes.filter(scene => scene.step === 2);
  for (const scene of scenes) expect(scene.right).toEqual([]);
  const inserted = scenes.find(scene => scene.to?.totals)!;
  const subtotal = inserted.to!;
  const [group] = subtotal.rows[0];
  expect(inserted.left[0].mergeColumn).toBe(0);
  expect(subtotal.mergeColumn).toBe(0);
  expect(subtotal.rows.slice(0, -1).map(row => row.slice(0, 3))).toEqual(inputs.map(row => [group, ...row]));
  expect(subtotal.rows.at(-1)).toEqual([group, ...subtotal.columns.slice(1).map(() => '')]);

  const operations = scenes.filter(scene => scene.reveal?.some(([, , row]) => row === inputs.length));
  expect(operations).toHaveLength(results.columns.length);
  operations.forEach((scene, index) => {
    const [table] = scene.left;
    expect(table.columns).toEqual(subtotal.columns);
    expect(table.rowKeys).toEqual(subtotal.rowKeys);
    expect(table.rows.slice(0, -1).map(row => row.slice(1, 3))).toEqual(inputs);
    expect(table.rows.at(-1)!.slice(4)).toEqual(results.rows[0].map((value, i) => i <= index ? value : ''));
    expect(scene.reveal).toEqual([['left', 0, inputs.length, index + 3]]);
  });
  expect(operations[0].marks).toHaveLength(1 + inputs.length * 2);
  const caseValues = (scene: typeof inserted) => scene.left[0].rows.slice(0, -1).map(row => row[3]);
  expect(caseValues(operations[5])).toEqual(inputs.map(([, days]) => Number(days) >= 2 ? 1 : null));
  expect(caseValues(operations[6])).toEqual(inputs.map(([, days]) => Number(days) >= 2 ? days : '0.0'));
  const caseLinks = scenes.filter(scene => scene.links?.length);
  expect(caseLinks).toHaveLength(4);
  for (const scene of caseLinks) {
    const [[from, to]] = scene.links!;
    expect(from[2]).toBe(to[2]);
    expect(Number(to[3]) - Number(from[3])).toBe(1);
    expect(scene.reveal).toEqual([to]);
  }
  const [collapse, projection, alias] = scenes.slice(-3);
  expect(collapse.left[0]).toEqual(operations.at(-1)!.left[0]);
  expect(collapse.to!.rowKeys).toEqual(subtotal.rowKeys!.slice(-1));
  expect(collapse.to!.rows).toEqual([[group, ...results.rows[0]]]);
  expect(projection.left[0]).toEqual(collapse.to);
  expect(projection.to!.rows).toEqual(results.rows);
  expect(alias.left[0]).toEqual(projection.to);
  expect(alias.to!.columns).toEqual(results.columns);
  expect(alias.to!.rows).toEqual(results.rows);
});

it.each([
  { slug: '3-1-count-sum-avg', build: aggregateStory, rejectedIds: ['DP010', 'DP018', 'DP008'] },
  { slug: '3-2-group-by-pivottable', build: groupByStory, rejectedIds: ['NV020'] },
  { slug: '3-3-having-loc-sau-khi-gop', build: havingStory, rejectedIds: ['NV020'] },
])('$slug marks all WHERE outcomes, then collapses rejected rows in place', ({ slug, build, rejectedIds }) => {
  const scenes = build(lessonBlocks(slug)).scenes;
  const [verdict, collapse] = scenes.filter(scene => scene.step === 1);
  const source = verdict.left[0];
  const passing = source.rows.filter(row => !rejectedIds.includes(String(row[0])));
  expect(verdict.keptRows).toEqual(passing.map(row => row[0]));
  expect(verdict.rejectedRows!.sort()).toEqual([...rejectedIds].sort());
  expect(collapse.left[0]).toEqual(source);
  expect(collapse.right).toEqual([]);
  expect(collapse.to!.columns).toEqual(source.columns);
  expect(collapse.to!.rows).toEqual(passing);
  expect(scenes.find(scene => scene.step === 2)!.left[0]).toEqual(collapse.to);
});

it('3.2 inserts each COUNT(*) directly under every member of that group', () => {
  const lesson = lessonBlocks('3-2-group-by-pivottable');
  const scenes = groupByStory(lesson).scenes;
  const employees = seedRows('NhanVien').filter(row => row.TrangThai === 'Đang làm');
  const insert = scenes.find(scene => scene.to?.totals && !scene.left[0].totals)!;
  const members = insert.left[0];
  expect(members.mergeColumn).toBe(0);
  expect(members.columns).toEqual(['MaPB', 'MaNV', 'TrangThai', 'COUNT(*)']);
  expect(insert.to!.mergeColumn).toBe(members.mergeColumn);
  expect(insert.countedRows).toEqual(members.rowKeys);
  let row = 0;
  for (const group of ['BGD', 'NS']) {
    const expected = employees.filter(employee => employee.MaPB === group).map(employee => employee.MaNV).sort();
    const inserted = insert.to!.rows.slice(row, row + expected.length + 1);
    expect(inserted.slice(0, -1).map(item => item[1]).sort()).toEqual(expected);
    expect(inserted.at(-1)).toEqual([group, '', '', expected.length]);
    expect(insert.to!.rowKeys![row + expected.length]).toBe('total-' + group);
    row += inserted.length;
  }
  const compact = scenes[scenes.indexOf(insert) + 1];
  expect(compact.left[0]).toEqual(insert.to);
  expect(compact.to!.rows).toEqual(insert.to!.rows.filter(item => item[1] === '').map(item => [item[0], item[3]]));
  const expand = scenes[scenes.indexOf(compact) + 1];
  expect(expand.left[0]).toEqual(compact.to);
  expect(expand.to!.rows.slice(0, 2)).toEqual(compact.to!.rows);
  expect(expand.to!.rows).toHaveLength(6);
  expect(expand.left[0].omitted).toMatch(/4 nhóm/);
  expect(expand.to!.scope).toMatch(/6 \/ 6 nhóm/);
  expect(scenes.at(-1)!.left[0].rows).toEqual(lesson.steps.at(-1)!.rows);
});

it('3.3 regroups complete rows one at a time and preserves their order within each department', () => {
  const lesson = lessonBlocks('3-3-having-loc-sau-khi-gop');
  const moves = havingStory(lesson).scenes.filter(scene => scene.step === 2 && scene.movingRow);
  expect(moves[0]?.movingRow).toBe('NV013');
  for (const [index, move] of moves.entries()) {
    const [from] = move.left;
    const to = move.to!;
    if (index > 0) expect(from).toEqual(moves[index - 1].to);
    const rest = (keys: string[]) => keys.filter(key => key !== move.movingRow);
    expect(rest(to.rowKeys!)).toEqual(rest(from.rowKeys!));
    expect(to.rows.toSorted()).toEqual(from.rows.toSorted());
  }
  const expected = ['KD', 'IT'].flatMap(key => lesson.steps[1].animationRows!
    .filter(row => row[1] === key).map(([id, department, status]) => [department, id, status]));
  expect(moves.at(-1)!.to!.rows).toEqual(expected);
});

it('3.3 counts the shared WHERE rows in two separate beats before adding four other groups', () => {
  const lesson = lessonBlocks('3-3-having-loc-sau-khi-gop');
  const { scenes } = havingStory(lesson);
  expect(scenes.findLast(scene => scene.step === 1)!.to!.rows).toEqual(lesson.steps[1].animationRows);
  const counts = scenes.filter(scene => scene.countedRows?.length && scene.to?.totals?.some(key => !scene.left[0].totals?.includes(key)));
  expect(counts.map(scene => scene.to!.totals)).toEqual([['total-KD'], ['total-KD', 'total-IT']]);
  for (const [index, [key, total]] of [['KD', 13], ['IT', 10]].entries()) {
    const scene = counts[index];
    const [input] = scene.left;
    const members = lesson.steps[1].animationRows!.filter(row => row[1] === key).map(([id]) => id);
    expect(scene.countedRows).toEqual(members);
    expect(input.rows.filter(row => row[1] !== '').map(row => row[1])).toEqual(members);
    expect(scene.to!.mergeColumn).toBe(0);
    expect(scene.to!.rows.at(-1)).toEqual([key, '', '', total]);
  }
  const expanded = scenes.findLast(scene => scene.step === 2)!;
  expect(expanded.left[0].rows).toEqual([['KD', 13], ['IT', 10]]);
  expect(expanded.to!.rows.toSorted()).toEqual(lesson.steps[2].rows.toSorted());
  expect(scenes.find(scene => scene.step === 3)!.left[0]).toEqual(expanded.to);
});
it('lessons 3.1–3.7 have a current GIF and a still for every logical step', () => {
  const lessons = readLessonFiles().filter(lesson => /^3-[1-7]-/.test(lesson.slug));
  expect(lessons).toHaveLength(7);
  for (const { slug } of lessons) {
    const { body, query, steps } = lessonBlocks(slug);
    const id = body.match(/<AnimatedFlow\b[^]*?\banimation="(3-[1-7]-[^"\s]+)"/)?.[1];
    expect(id, slug).toBeTruthy();
    const manifest = readAnimation(id!, query, steps);
    const gif = readFileSync(`public/lesson-animations/${id}/animation.gif`);
    expect([manifest.width, manifest.height], slug).toEqual([gif.readUInt16LE(6), gif.readUInt16LE(8)]);
    expect([...new Set(manifest.scenes.map(scene => scene.step))], slug).toEqual(steps.map((_, i) => i));
  }
});

it('lesson 3.1 keeps still pictures of AVG, the NULL-skipping COUNT, SUM and the final row', () => {
  const { query, steps } = lessonBlocks('3-1-count-sum-avg');
  const stills = readAnimation('3-1-aggregate', query, steps).scenes.filter(scene => scene.step === 2);
  expect(stills.map(scene => scene.alt)).toEqual(['AVG tính', 'COUNT bỏ', 'SUM cộng', 'dòng kết quả'].map(text => expect.stringContaining(text)));
});

it('lesson 3.2 does not call the table sorted until the last row has moved', () => {
  const scenes = groupByStory(lessonBlocks('3-2-group-by-pivottable')).scenes.filter(scene => scene.step === 4);
  const moving = scenes.slice(0, -1);
  expect(moving.length).toBeGreaterThan(0);
  expect(moving.map(scene => scene.to!.title)).toEqual(moving.map(() => 'Đang sắp xếp'));
  expect(scenes.at(-1)!.left[0].title).toBe('Báo cáo đã sắp xếp');
});

it('lesson 3.3 states the boundary on the picture and labels HAVING checks as groups', async () => {
  const lesson = lessonBlocks('3-3-having-loc-sau-khi-gop');
  const having = havingStory(lesson).scenes.filter(scene => scene.step === 3);
  for (const scene of having) expect(scene.note).toContain('10 > 10');
  const container = await experimental_AstroContainer.create();
  const html = await container.renderToString(AnimatedFlow, { props: { query: lesson.query, steps: lesson.steps, animation: '3-3-having' } });
  const section = (label: string) => html.split(`aria-label="${label}"`)[1].split('</section>')[0];
  expect(section('Bước 4: HAVING')).toMatch(/<th scope="col"[^>]*>Nhóm<\/th>/);
  expect(section('Bước 4: HAVING')).toMatch(/<th scope="row"[^>]*>Cả 6 nhóm<\/th>/);
  expect(section('Bước 2: WHERE')).toMatch(/<th scope="col"[^>]*>Hồ sơ<\/th>/);
  const grouped = section('Bước 3: GROUP BY');
  for (const key of ['KD', 'IT']) {
    const table = grouped.split(`aria-label="Thành viên nhóm ${key}"`)[1].split('</table>')[0];
    const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
      .map(([, row]) => [...row.matchAll(/<td\b[^>]*>([^<]*)<\/td>/g)].map(([, value]) => value))
      .filter(row => row.length > 0);
    expect(rows).toEqual(lesson.steps[1].animationRows!.filter(row => row[1] === key));
  }
});

it('the nine original basic lesson examples carry the preceding result into the next step and ship with fresh images', () => {
  const lessons = readLessonFiles().filter(lesson => /^2-(?:[1-7]|11|12)-/.test(lesson.slug));
  expect(lessons).toHaveLength(9);
  for (const { slug } of lessons) {
    const { body, query, steps } = lessonBlocks(slug);
    const id = body.match(/animation="(2-[1-9]-[^"\s]+)"/)![1];
    const image = readAnimation(id, query, steps);
    const gif = readFileSync(`public/lesson-animations/${id}/animation.gif`);
    expect([image.width, image.height]).toEqual([gif.readUInt16LE(6), gif.readUInt16LE(8)]);
    expect(image.width).toBe(1080);
    expect([...new Set(image.scenes.map(scene => scene.step))]).toEqual(steps.map((_, step) => step));
    if (id === '2-4-order-top') continue; // Its dedicated scene is verified below.
    const scenes = storyboard(id, query, steps);
    for (const [i, scene] of scenes.entries()) {
      if (i === 0) continue;
      const previous = scenes[i - 1];
      const output = previous.right ?? previous.left;
      expect(scene.left).toEqual({ ...output, columns: previous.aliases ?? output.columns });
    }
    const where = scenes.find(scene => scene.clause === 'WHERE');
    if (where) expect(where.moves.filter(move => move.to).length).toBe(where.right!.rows.length);
    const order = scenes.find(scene => scene.clause === 'ORDER BY');
    if (order) {
      expect(order.sortKeys?.length).toBeGreaterThan(0);
      const rows = [...order.left.rows];
      for (const move of order.moves) {
        if (!('row' in move.from) || !move.to || !('row' in move.to)) throw new Error('ORDER BY cần hai vị trí dòng');
        rows.splice(move.to.row, 0, ...rows.splice(move.from.row, 1));
      }
      expect(rows).toEqual(order.right!.rows);
    }
  }
});
it('carries the same lesson 2.4 sample through filter, projection, sort and TOP', () => {
  const { query, steps } = lessonBlocks('2-4-sap-xep-va-top');
  const story = orderTopStory(query, steps);
  expect(story.excludedKey).toBe('NV020');
  expect(story.eligible).toEqual(story.source.filter(row => row.at(-1) === 'Đang làm'));
  const sorting = story.timings.filter(beat => beat.sorted && beat.focus === steps[3].focus);
  expect(sorting[0].state.rows).toEqual(story.eligible.map(row => row.slice(0, -1)));
  expect(sorting.at(-1)?.to?.rows).toEqual(steps[3].rows.slice(0, 6));
  expect(story.tie).toEqual([['NV044', '2025-08-04'], ['NV040', '2025-08-04']]);
  expect(story.result).toEqual(story.ranked.slice(0, 5));
  expect(story.result.at(-1)?.[0]).toBe('NV044');
  expect(story.ranked[5][0]).toBe('NV040');
});

it('fingerprints the entrypoint of each site animation rendered by render-table-flow', () => {
  const entrypoints = [
    ['2-4-sap-xep-va-top', '2-4-order-top', 'render-order-top.mts'],
    ['2-5-null-o-trong', '2-5-null', 'render-null.mts'],
    ['2-6-distinct-bo-dong-trung', '2-6-distinct', 'render-distinct.mts'],
    ['2-7-ham-chuoi-tieng-viet', '2-7-strings', 'render-strings.mts'],
    ['2-11-moc-thoi-gian-hr', '2-8-dates', 'render-dates.mts'],
    ['2-12-case-when-ham-if', '2-9-case', 'render-case.mts'],
  ];
  for (const [slug, id, entrypoint] of entrypoints) {
    const { query, steps } = lessonBlocks(slug);
    const manifest = readAnimation(id, query, steps);
    const path = `scripts/animations/${entrypoint}`;
    expect(manifest.sources, id).toContain(path);
  }
});
it('the storyboard rejects unsupported semantics even when query and steps change together', () => {
  expect(selectStory(lesson.query, lesson.steps).names).toEqual(['MaNV', 'HoTen', 'NgayVaoLam']);
  const filteredQuery = lesson.query.replace('FROM NhanVien;', "FROM NhanVien WHERE MaNV = 'NV001';");
  const filtered = structuredClone(lesson.steps);
  filtered[1].sql = filteredQuery;
  expect(() => selectStory(filteredQuery, filtered)).toThrow('Kịch bản bài 2.1 cần cập nhật');
  const moved = structuredClone(lesson.steps);
  moved[0].focus = 'FROM NhanVienKhac';
  moved[0].sql = 'SELECT * FROM NhanVienKhac;';
  const movedQuery = lesson.query.replace('FROM NhanVien;', 'FROM NhanVienKhac;');
  moved[1].sql = movedQuery;
  expect(() => selectStory(movedQuery, moved)).toThrow('Kịch bản bài 2.1 cần cập nhật');
});
it('every referenced image must be hashed and exist', () => {
  const id = `animation-test-${randomUUID()}`;
  const folder = `public/lesson-animations/${id}`;
  mkdirSync(folder);
  const manifest = JSON.parse(readFileSync('public/lesson-animations/2-1-select/manifest.json', 'utf8'));
  try {
    const hash = manifest.files['animation.gif'];
    delete manifest.files['animation.gif'];
    writeFileSync(`${folder}/manifest.json`, JSON.stringify(manifest));
    expect(() => readAnimation(id, lesson.query, lesson.steps)).toThrow('thiếu hash');
    manifest.files['animation.gif'] = hash;
    writeFileSync(`${folder}/manifest.json`, JSON.stringify(manifest));
    expect(() => readAnimation(id, lesson.query, lesson.steps)).toThrow(/ENOENT/);
  } finally {
    unlinkSync(`${folder}/manifest.json`);
    rmdirSync(folder);
  }
});
it('animation assets match the exact lesson data and rendering inputs', () => {
  const asset = readAnimation('2-1-select', lesson.query, lesson.steps);
  expect(asset.scenes.map(s => s.step)).toEqual([0, 1, 1]);
  expect(asset.alt).toContain(`${lesson.steps.at(-1)!.total} hồ sơ`);
  expect(() => readAnimation('2-1-select', lesson.query + ' ', lesson.steps)).toThrow('lỗi thời');
  const changed = structuredClone(lesson.steps);
  changed[1].rows[0][1] = 'Tên khác';
  expect(() => readAnimation('2-1-select', lesson.query, changed)).toThrow('lỗi thời');
});
it('static HTML preserves two logical steps, data and text without JavaScript', async () => {
  const container = await experimental_AstroContainer.create();
  const html = await container.renderToString(AnimatedFlow, {props:{query:lesson.query,steps:lesson.steps,animation:'2-1-select'}});
  expect(html).toMatch(/<summary[^>]*>Xem từng bước<\/summary>/);
  expect(html).toContain('NV033');
  expect(html).toContain('Khúc Văn Hải');
  expect(html).toContain('Ngày vào làm');
  expect(html).not.toContain('rf-drawer');
  const { width, height } = readAnimation('2-1-select', lesson.query, lesson.steps);
  expect(html).toContain(`width="${width}" height="${height}"`);
  expect(html.match(/class="af-step"/g)).toHaveLength(2);
  expect(html).toMatch(/class="af-play" hidden/);
});

it('WHERE animation and the displayed SQL stay in sync', () => {
  const where = lessonBlocks('2-2-where-loc-nhu-autofilter');
  const sql = where.body.match(/<Sql code=\{`([\s\S]*?)`\}\s*\/>\s*[\s\S]*?<AnimatedFlow query=/);
  expect(sql).not.toBeNull();
  expect(runInNewContext('`' + sql![1] + '`')).toBe(where.query);
  const asset = readAnimation('2-2-where', where.query, where.steps);
  expect(asset.scenes.map(s => s.step)).toEqual([0, 1, 2]);
});

it('combined-condition animation matches the displayed query and three lesson steps', () => {
  const lesson = lessonBlocks('2-3-and-or-in-between-like');
  const sql = lesson.body.match(/<Sql code=\{`([\s\S]*?)`\}\s*\/>\s*[\s\S]*?<AnimatedFlow query=/);
  expect(sql).not.toBeNull();
  expect(runInNewContext('`' + sql![1] + '`')).toBe(lesson.query);
  const asset = readAnimation('2-3-conditions', lesson.query, lesson.steps);
  expect(asset.scenes.map(s => s.step)).toEqual([0, 1, 2]);
  expect(asset.alt).toContain('NV003');
  expect(() => readAnimation('2-3-conditions', lesson.query + ' ', lesson.steps)).toThrow('lỗi thời');
});

it('shows the condition totals described by the table caption', async () => {
  const lesson = lessonBlocks('2-3-and-or-in-between-like');
  const container = await experimental_AstroContainer.create();
  const html = await container.renderToString(AnimatedFlow, { props: { query: lesson.query, steps: lesson.steps, animation: '2-3-conditions' } });
  expect(html).toMatch(/<tfoot[^>]*>\s*<tr[^>]*>\s*<th scope="row"[^>]*>Cả 48 dòng<\/th>\s*<td[^>]*>24 đúng<\/td>\s*<td[^>]*>3 đúng<\/td>\s*<td[^>]*>2 giữ<\/td>/);
  expect(html).toContain('NV002');
  expect(html).toContain('Loại');
  expect(html).toContain('Giữ');
});
