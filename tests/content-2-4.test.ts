import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from 'yaml';
import { readLessonFiles, lessonMainSection, sqlSubheadings } from './helpers/lessons';
import { compareResults, type Shape } from '../src/lib/grade';
import { guardExercise } from '../src/lib/sql-guard';
import type { ExerciseFile } from '../src/lib/exercise-types';
import { readAnimation } from '../src/lib/animation-assets';

const slug = '2-4-sap-xep-va-top';
const lesson = () => readLessonFiles().find(f => f.slug === slug)!;

// Checks source fixtures, not SQL Server execution or collation behavior.
function latestActive() {
  const seed = readFileSync('database/HRM_Demo.sql', 'utf8');
  const tuples = seed.match(/INSERT INTO dbo\.NhanVien[\s\S]*?VALUES\s*([\s\S]*?);/)![1];
  return [...tuples.matchAll(/^\((.+)\)[,;]?$/gm)]
    .map(m => [...m[1].matchAll(/N?'((?:''|[^'])*)'|\bNULL\b/g)].map(x => x[1] ?? null))
    .filter(r => r[10] === 'Đang làm')
    .sort((a, b) => b[6]!.localeCompare(a[6]!) || a[0]!.localeCompare(b[0]!))
    .map(r => [r[0], r[1], r[8], r[6]]);
}

describe('lesson 2.4 orders the filtered rows before applying TOP', () => {
  it('teaches the sort before the runnable query and explains the cutoff before the result', () => {
    const body = lesson().body;
    const main = lessonMainSection(body);
    expect(sqlSubheadings(body)).toEqual([
      'Cấu trúc mới trong bài', 'Đọc câu SQL qua các bước', 'Vận dụng trên cùng tình huống',
    ]);
    const [structure, query, practice] = main.split(/^### /m).slice(1);
    expect(main).not.toContain('<LineMap');
    expect(main).not.toContain('<details');
    expect(main.match(/<Result\b/g)).toHaveLength(1);
    expect(structure).toMatch(/<Excel[\s\S]*?<Sql copy=\{false\}/);
    const sql = query.match(/<Sql code=\{`([\s\S]*?)`\} \/>/);
    const flow = query.match(/<AnimatedFlow query=\{`([\s\S]*?)`\} steps=\{[\s\S]*?\} animation="2-4-order-top" \/>/);
    expect(sql).not.toBeNull();
    expect(flow).not.toBeNull();
    expect(sql![1]).toBe(flow![1]);
    const result = query.indexOf('<Result');
    expect(result).toBeGreaterThan(flow!.index!);
    expect(query.slice(flow!.index! + flow![0].length, result)).toMatch(/NV044[\s\S]*NV040[\s\S]*TOP/);
    expect(query.slice(result)).toContain('chị Hạnh');
    expect(practice).toMatch(/Giả sử[^\n]*NV040[^\n]*NV044/);
    const plain = structure.replace(/`|\*\*/g, '');
    expect(plain).toContain('tối đa');
    expect(plain).toMatch(/mặc định.{0,30}ASC/);
    expect(plain).toContain('trái sang phải');
    expect(main).not.toContain('A02');
    const memo = body.match(/<Memo rows=\{(\[[\s\S]+?\])\} \/>/)!;
    const rows = runInNewContext(memo[1]) as [string, string][];
    const capped = rows.find(([, sql]) => sql.includes('MaNV ASC'));
    expect(capped?.[1]).toMatch(/\bTOP\s*\(\s*5\s*\)/);
  });

  it('shows the latest five active profiles and the correct logical totals', () => {
    const f = lesson();
    expect((f.data as { kind: string }).kind).toBe('full');
    const flow = f.body.match(/<AnimatedFlow query=\{`([\s\S]*?)`\} steps=\{([\s\S]*?)\} animation="2-4-order-top" \/>/);
    expect(flow).not.toBeNull();
    expect(flow![1]).toMatch(/^SELECT TOP \(5\)/);
    expect(flow![1]).toContain("WHERE TrangThai = N'Đang làm'");
    expect(flow![1]).toContain('ORDER BY NgayVaoLam DESC, MaNV ASC');
    const steps = runInNewContext(`(${flow![2]})`) as { clause: string; rows: unknown[][]; total: number }[];
    expect(steps.map(s => [s.clause, s.total])).toEqual([
      ['FROM', 48], ['WHERE', 45], ['SELECT', 45], ['ORDER BY', 45], ['TOP', 5],
    ]);
    const expected = latestActive();
    expect(expected).toHaveLength(45);
    expect(steps[3].rows).toEqual(expected.slice(0, 10));
    expect(steps[4].rows).toEqual(expected.slice(0, 5));
    expect(expected.slice(0, 5).map(r => r[0])).toEqual(['NV048', 'NV047', 'NV046', 'NV045', 'NV044']);
    const result = f.body.match(/<Result columns=\{\[[\s\S]*?\]\} rows=\{(\[[\s\S]*?\])\}[^>]*\/>/);
    expect(result).not.toBeNull();
    expect(runInNewContext(`(${result![1]})`)).toEqual(expected.slice(0, 5));
  });

  it('binds all five illustrations to the exact query and step data', () => {
    const match = lesson().body.match(/<AnimatedFlow query=\{(`[^]*?`)\} steps=\{([^]*?)\} animation="2-4-order-top"/)!;
    const query = runInNewContext(match[1]);
    const steps = JSON.parse(JSON.stringify(runInNewContext(`(${match[2]})`)));
    const asset = readAnimation('2-4-order-top', query, steps);
    expect(asset.scenes.map(scene => scene.step)).toEqual([0, 1, 2, 3, 4]);
    expect(() => readAnimation('2-4-order-top', query + ' ', steps)).toThrow('lỗi thời');
  });

  it('makes all three exercises grade row order without publishing an answer in the lesson', () => {
    const path = `src/content/exercises/${slug}.yaml`;
    expect(existsSync(path)).toBe(true);
    const f = parse(readFileSync(path, 'utf8')) as ExerciseFile;
    expect(f.exercises.map(e => e.id)).toEqual(['2-4-1', '2-4-2', '2-4-3']);
    const correct: Shape = { columns: [{ name: 'MaNV', type: 'varchar' }], rows: [['NV048'], ['NV047']] };
    const reversed = { ...correct, rows: [...correct.rows].reverse() };
    for (const e of f.exercises) {
      expect(e.ordered, e.id).toBe(true);
      expect(e.kind).toBe('query');
      expect(guardExercise(e.answer).ok, e.id).toBe(true);
      expect(e.answer, e.id).toMatch(/ORDER BY/);
      expect(compareResults(correct, correct, e.ordered).correct).toBe(true);
      expect(compareResults(reversed, correct, e.ordered).correct).toBe(false);
      expect(lesson().body.replace(/\s+/g, ' '), e.id).not.toContain(e.answer.replace(/\s+/g, ' ').trim());
    }
  });
});
