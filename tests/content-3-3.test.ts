import { it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { lessonBlocks } from './helpers/lesson-blocks';
import { lessonMainSection, sqlSubheadings } from './helpers/lessons';
import { countsBy, leaveStartingIn, seedRows } from './helpers/hrm-seed';
import { checkFlow, inputPreview } from '../src/lib/run-flow';

const slug = '3-3-having-loc-sau-khi-gop';
const active = seedRows('NhanVien').filter(r => r.TrangThai === 'Đang làm');
const grouped = countsBy(active, ['MaPB']);
const illustratedMembers = active.filter(row => row.MaPB === 'KD' || row.MaPB === 'IT')
  .map(row => [row.MaNV, row.MaPB, row.TrangThai]);

it.each([
  ['duplicate employee', [...illustratedMembers, illustratedMembers[0]], /trùng.*NV/i],
  ['missing employee', illustratedMembers.slice(0, -1), /IT.*9.*10/],
  ['wrong department', illustratedMembers.map(row => row[0] === 'NV048' ? [row[0], 'KD', row[2]] : row), /KD.*14.*13/],
] as const)('3.3 rejects a %s in the animation rows', (_case, rows, error) => {
  const { steps, query } = lessonBlocks(slug);
  expect(checkFlow(steps.map((step, i) => i === 1 ? { ...step, animationRows: [...rows] } : step), query))
    .toEqual(expect.arrayContaining([expect.stringMatching(error)]));
});

it('3.3 teaches the group filter before the runnable query and explains the result outside the drawer', () => {
  const { body, query } = lessonBlocks(slug);
  expect(sqlSubheadings(body)).toEqual([
    'Cấu trúc mới trong bài', 'Đọc câu SQL qua các bước', 'Vận dụng trên cùng tình huống',
  ]);
  const main = lessonMainSection(body);
  const [structure, walkthrough] = main.split(/^### /m).slice(1);
  expect(main).not.toMatch(/<(?:LineMap|details)\b/);
  expect(structure).toContain('`HAVING COUNT(*) > 10`');
  expect(structure).not.toContain('<Sql');

  const statement = walkthrough.match(/<Sql code=\{`([\s\S]*?)`\} \/>/);
  expect(statement?.[1]).toBe(query);
  expect(walkthrough.search(/<(?:RunFlow|AnimatedFlow)\b/)).toBeGreaterThan(statement!.index!);
  const summary = walkthrough.split(/\n\]\}(?: animation="[^"]+")? \/>\n/)[1]?.split('<Result')[0];
  expect(summary).toContain('`NV020`');
  expect(summary).toContain('`KD`');
  expect(summary).toContain('`IT`');
  expect(summary).toContain('`SoHoSo`');
});

it('3.3 filters visible profiles first, then checks group counts without using the SELECT alias early', () => {
  const { steps, query } = lessonBlocks(slug);
  const [from, where, group, having, select] = steps;
  expect(from.input).toContain('`NhanVien`');
  expect(where.checks?.totals).toEqual([45, 45]);
  for (const row of where.checks?.rows ?? []) {
    expect(row[1]).toBe(seedRows('NhanVien').find(r => r.MaNV === row[0])!.TrangThai === 'Đang làm');
  }
  expect(where.checks?.rows.some(r => r[1] === false)).toBe(true);
  expect(group.columns).toEqual(['MaPB', 'Số hồ sơ trong nhóm']);
  expect(having.columns).toEqual(group.columns);
  expect(inputPreview(having, group)).toMatchObject({ columns: group.columns, moreRows: 1 });
  expect(having.checks?.conditions).toEqual(['COUNT(*) > 10']);
  expect(having.checks?.totals).toEqual([1, 1]);
  expect(having.checks?.rows).toContainEqual(['KD', true]);
  expect(having.checks?.rows).toContainEqual(['IT', false]);
  const counts = new Map(grouped.map(r => [r[0], Number(r[1])]));
  for (const row of having.checks?.rows ?? []) expect(row[1]).toBe(counts.get(row[0])! > 10);
  expect(having.rows).toEqual([['KD', 13]]);
  expect(inputPreview(select, having).columns).toEqual(group.columns);
  expect(select.columns).toEqual(['MaPB', 'SoHoSo']);
  expect(checkFlow(steps, query)).toEqual([]);
});

it('3.3 illustrates all active KD and IT members and maps the retained group to both SELECT cells', () => {
  const { steps } = lessonBlocks(slug);
  const where = steps[1];
  expect(where.animationRows?.toSorted()).toEqual(illustratedMembers.toSorted());
  expect(where.rows).toHaveLength(10);
  expect(where.total).toBe(45);
  const select = steps[4];
  expect(select.examples).toHaveLength(1);
  const excerpt = select.examples![0].table!;
  expect(excerpt.columns).toEqual(['MaNV', 'MaPB']);
  expect(excerpt.rows).toHaveLength(5);
  for (const [id, department] of excerpt.rows) {
    expect(department).toBe('KD');
    expect(where.animationRows).toContainEqual([id, department, 'Đang làm']);
  }
  expect(select.examples?.[0].calculations?.map(c => [c.expression, c.column, c.value])).toEqual([
    ['MaPB', 'MaPB', 'KD'], ['COUNT(*)', 'SoHoSo', 13],
  ]);
  expect(select.mark?.map(n => select.rows[n - 1])).toEqual([['KD', 13]]);
});

it('3.3 filters rows before grouping, and groups before assigning the SELECT alias', () => {
  const lesson = lessonBlocks(slug);
  expect(lesson.steps.map(s => [s.clause, s.total])).toEqual([
    ['FROM', 48], ['WHERE', 45], ['GROUP BY', 6], ['HAVING', 1], ['SELECT', 1], ['ORDER BY', 1],
  ]);
  expect(checkFlow(lesson.steps, lesson.query)).toEqual([]);
  expect([...lesson.steps[2].rows].sort()).toEqual([...grouped].sort());
  for (const step of lesson.steps.slice(3)) expect(step.rows).toEqual([['KD', 13]]);
  expect(lesson.results.some(r => JSON.stringify(r.rows) === JSON.stringify([['KD', 13]]))).toBe(true);
  expect(lesson.query).toMatch(/WHERE TrangThai = N'Đang làm'\s+GROUP BY MaPB\s+HAVING COUNT\(\*\) > 10\s+ORDER BY \[?SoHoSo\]? DESC, MaPB ASC;/);
  expect(lesson.query).not.toMatch(/HAVING \[?SoHoSo\]?/);
});

it('3.3 uses a strict threshold that excludes the group of exactly ten', () => {
  const kept = grouped.filter(r => Number(r[1]) > 10);
  const inclusive = grouped.filter(r => Number(r[1]) >= 10);
  expect(kept).toEqual([['KD', 13]]);
  expect(inclusive).toContainEqual(['IT', 10]);
  expect(inclusive).not.toEqual(kept);
  expect(countsBy(seedRows('NhanVien'), ['MaPB']).find(r => r[0] === 'KD')).toEqual(['KD', 14]);
});

it('3.3 exercises expose both count boundaries, sum boundaries and composite keys', () => {
  const path = `src/content/exercises/${slug}.yaml`;
  expect(existsSync(path)).toBe(true);
  const es = parse(readFileSync(path, 'utf8')).exercises;
  expect(es.map((e: { id: string; columns: string[]; ordered: boolean }) => [e.id, e.columns, e.ordered])).toEqual([
    ['3-3-1', ['MaPB', 'SoHoSo'], true],
    ['3-3-2', ['LoaiNghi', 'SoDon', 'TongNgay'], true],
    ['3-3-3', ['MaPB', 'MaCD', 'SoHoSo'], true],
  ]);
  expect(es[0].answer).toMatch(/HAVING COUNT\(\*\) > 5 AND COUNT\(\*\) <= 10/);
  const mids = grouped.filter(r => Number(r[1]) > 5 && Number(r[1]) <= 10);
  expect(mids.map(r => r[0]).sort()).toEqual(['IT', 'KT', 'VH']);
  expect(grouped).toContainEqual(['NS', 5]);
  expect(grouped).toContainEqual(['IT', 10]);
  expect(es[1].answer).toMatch(/WHERE TrangThai = N'Đã duyệt'\s+AND TuNgay >= '20260901' AND TuNgay < '20261001'\s+GROUP BY LoaiNghi\s+HAVING SUM\(SoNgay\) >= 5/);
  const byType = new Map<string, number>();
  for (const r of leaveStartingIn('2026-09')) byType.set(String(r.LoaiNghi), (byType.get(String(r.LoaiNghi)) ?? 0) + Number(r.SoNgay));
  expect([...byType].sort()).toEqual([['Nghỉ ốm', 5], ['Phép năm', 9], ['Việc riêng', 2]]);
  expect([...byType.values()].filter(n => n >= 5)).toHaveLength(2);
  expect([...byType.values()].filter(n => n > 5)).toHaveLength(1);
  expect(es[2].answer).toMatch(/GROUP BY MaPB, MaCD\s+HAVING COUNT\(\*\) >= 3\s+ORDER BY MaPB ASC, MaCD ASC;/);
  const pairs = countsBy(active, ['MaPB', 'MaCD']).filter(r => Number(r[2]) >= 3);
  expect(pairs).toHaveLength(6);
  expect(pairs.filter(r => r[2] === 3)).toHaveLength(3);
  for (const e of [es[0], es[2]]) expect(e.answer).toContain("WHERE TrangThai = N'Đang làm'");
  for (const e of es) expect(lessonBlocks(slug).body.replace(/\s+/g, ' ')).not.toContain(e.answer.replace(/\s+/g, ' ').trim());
});
