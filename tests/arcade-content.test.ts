import { it, expect } from 'vitest';
import { ARCADE_CHAPTERS } from '../src/data/arcade';
import { challengeSchema, checkChallenge } from '../src/lib/arcade-schema';
import { readChallengeEntries, readChallengeFiles } from './helpers/arcade';
import type { Challenge } from '../src/lib/arcade-types';
import { readLessonFiles } from './helpers/lessons';
import { findHiddenLeaks, hiddenOnlyValues } from '../scripts/check-dist.mjs';

const lessons = readLessonFiles().map(l => l.slug);

it('every challenge file passes the schema and the course rules', () => {
  for (const { folder, challenge } of readChallengeEntries()) {
    const parsed = challengeSchema.safeParse(challenge);
    expect(parsed.success, `${challenge.id}: ${parsed.error?.message}`).toBe(true);
    expect(checkChallenge(challenge, { lessons, folder }), challenge.id).toEqual([]);
  }
});

it('challenge ids are unique', () => {
  const ids = readChallengeFiles().map(c => c.id);
  expect(new Set(ids).size).toBe(ids.length);
});

it('orders are unique inside a chapter', () => {
  const keys = readChallengeFiles().map(c => `${c.chapter}/${c.order}`);
  expect(new Set(keys).size).toBe(keys.length);
});

const levelOf = (chapter: string) => ARCADE_CHAPTERS.find(c => c.id === chapter)?.level;
const mix = (list: Challenge[]) =>
  Object.fromEntries((['de', 'vua', 'kho'] as const).map(d => [d, list.filter(c => c.difficulty === d).length]));

it('has the approved number of challenges in every chapter and level', () => {
  const files = readChallengeFiles();
  for (const c of ARCADE_CHAPTERS) expect(files.filter(f => f.chapter === c.id).length, c.id).toBe(c.size);
  for (const f of files) expect(levelOf(f.chapter), f.id).toBeDefined();
  // Cơ bản (quy ước 2.8): 2–5 bài theo độ khó của bài học, mở bằng đúng một bài Dễ, có một bài sửa câu lệnh lỗi.
  for (const c of ARCADE_CHAPTERS.filter(ch => ch.level === 'co-ban')) {
    const own = files.filter(f => f.chapter === c.id);
    expect(own.length, c.id).toBeGreaterThanOrEqual(2);
    expect(own.length, c.id).toBeLessThanOrEqual(5);
    expect(mix(own).de, c.id).toBe(1);
    expect(own.find(f => f.order === 1)?.difficulty, c.id).toBe('de');
    expect(own.filter(f => f.faultySql).length, c.id).toBe(1);
  }
  for (const c of ARCADE_CHAPTERS.filter(ch => ch.level === 'trung-cap')) {
    expect(mix(files.filter(f => f.chapter === c.id)), c.id).toEqual({ de: 1, vua: 2, kho: 3 });
  }
});

// Spec 2026-12-03-arcade-trung-cap-design 6.1: keywords no lesson up to 3.5 teaches. Grows with each new chapter.
const NOT_TAUGHT_YET = /COUNT\s*\(\s*DISTINCT|\bRIGHT\s+(OUTER\s+)?JOIN|\bFULL\s+(OUTER\s+)?JOIN|\bEXISTS\b|\bROUND\s*\(|\bOVER\s*\(|\(\s*SELECT\b/i;

it('uses no keyword the Trung cấp lessons have not taught yet', () => {
  for (const c of readChallengeFiles().filter(f => levelOf(f.chapter) === 'trung-cap')) {
    for (const sql of [c.answer, ...c.tests.map(t => t.catches ?? '')]) expect(sql, c.id).not.toMatch(NOT_TAUGHT_YET);
  }
});

// Keywords a later lesson of the same level teaches: 3.2 GROUP BY, 3.3 HAVING, 3.4 INNER JOIN, 3.5 LEFT JOIN.
const LATER_IN_LEVEL: Record<string, RegExp> = {
  '3-1': /\bGROUP\s+BY\b|\bHAVING\b|\bJOIN\b/i,
  '3-2': /\bHAVING\b|\bJOIN\b/i,
  '3-3': /\bJOIN\b/i,
  '3-4': /\bLEFT\s+(OUTER\s+)?JOIN\b/i,
};

it('uses no keyword a later lesson of its level teaches', () => {
  expect('SELECT MaPB, COUNT(*) FROM T GROUP BY MaPB').toMatch(LATER_IN_LEVEL['3-1']);
  expect('SELECT a FROM T INNER JOIN U ON U.k = T.k').not.toMatch(LATER_IN_LEVEL['3-4']);
  for (const c of readChallengeFiles()) {
    const later = LATER_IN_LEVEL[c.chapter];
    if (!later) continue;
    for (const sql of [c.answer, ...c.tests.map(t => t.catches ?? '')]) expect(sql, c.id).not.toMatch(later);
  }
});

it('the keyword guard catches what it is meant to catch', () => {
  for (const sql of ['SELECT COUNT(DISTINCT MaNV) FROM T', 'SELECT a FROM T RIGHT JOIN U ON 1 = 1', 'SELECT ROUND(a, 2) FROM T',
    'SELECT a FROM T WHERE EXISTS (SELECT 1 FROM U)', 'SELECT SUM(a) OVER () FROM T', 'SELECT a FROM (SELECT a FROM T) AS x']) {
    expect(sql).toMatch(NOT_TAUGHT_YET);
  }
  expect('SELECT COUNT(*), SUM(CASE WHEN a IS NULL THEN 1 ELSE 0 END) FROM T LEFT JOIN U ON U.k = T.k').not.toMatch(NOT_TAUGHT_YET);
});

it('gives every Phần 2 lesson its own Cơ bản chapter, in lesson order', () => {
  const partTwo = lessons.filter(slug => slug.startsWith('2-'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  expect(ARCADE_CHAPTERS.filter(c => c.level === 'co-ban').map(c => c.lesson)).toEqual(partTwo);
  for (const c of ARCADE_CHAPTERS.filter(ch => ch.level === 'co-ban')) expect(c.lesson.startsWith(`${c.id}-`), c.id).toBe(true);
});

it('every challenge links at least the lesson of its own chapter', () => {
  for (const c of readChallengeFiles()) {
    const lesson = ARCADE_CHAPTERS.find(ch => ch.id === c.chapter)?.lesson;
    expect(c.lessons, c.id).toContain(lesson);
  }
});

/**
 * The Cơ bản chapter that first teaches each keyword, from the table in docs/quy-uoc.md 2.8. The answer and the statement
 * to fix are what a learner reads or writes, so they keep to keywords taught up to their chapter; catches are never shown.
 */
const FIRST_TAUGHT: [number, RegExp][] = [
  [2, /\bWHERE\b/i],
  [3, /\b(AND|OR|IN|BETWEEN|LIKE)\b|<>/i],
  [4, /\bORDER\s+BY\b|\bTOP\b/i],
  [5, /\bIS\s+(NOT\s+)?NULL\b|\b(COALESCE|ISNULL)\s*\(/i],
  [6, /\bDISTINCT\b/i],
  [7, /\b(UPPER|LOWER|LEN|LEFT|RIGHT|SUBSTRING|TRIM|LTRIM|RTRIM|CONCAT)\s*\(|\bCOLLATE\b/i],
  [8, /\b(CAST|CONVERT|TRY_CONVERT|NULLIF)\s*\(/i],
  [9, /\bROUND\s*\(|[-+*\/]/i],
  [10, /\b(DATEADD|DATEDIFF|EOMONTH|MONTH)\s*\(|<(?![>=])/i],
  [11, /(?<![<>])>(?!=)|<=/],
  [12, /\bCASE\b/i],
  [13, /\b(YEAR|DAY|REPLACE|CHARINDEX|FORMAT|IIF)\s*\(|\bPERCENT\b/i],
];
const bare = (sql: string) => sql.replace(/N?'(?:[^']|'')*'/g, "''").replace(/\[[^\]]*\]/g, '[]')
  .replace(/\bSELECT\s+(DISTINCT\s+)?(TOP\s*\(\s*\d+\s*\)\s*)?\*/gi, 'SELECT');
const tooEarly = (sql: string, chapter: number) =>
  FIRST_TAUGHT.filter(([from, re]) => from > chapter && re.test(bare(sql))).map(([from, re]) => `${re} (chương 2-${from})`);

it('Cơ bản answers and statements to fix use only keywords taught up to their chapter', () => {
  for (const c of readChallengeFiles().filter(f => levelOf(f.chapter) === 'co-ban')) {
    const chapter = Number(c.chapter.split('-')[1]);
    for (const sql of [c.answer, c.faultySql ?? '']) expect(tooEarly(sql, chapter), c.id).toEqual([]);
  }
});

it('the chapter keyword guard ignores strings and titles but not keywords', () => {
  expect(tooEarly("SELECT a AS [Mã hoặc tên] FROM T WHERE b = N'Còn TOP và CASE'", 2)).toEqual([]);
  expect(tooEarly('SELECT a FROM T WHERE b <> 1', 2)).not.toEqual([]);
  expect(tooEarly('SELECT a FROM T WHERE b > 1', 10)).not.toEqual([]);
  expect(tooEarly('SELECT a FROM T WHERE b >= 1 AND c <> 2', 10)).toEqual([]);
  expect(tooEarly('SELECT * FROM T', 1)).toEqual([]);
  for (const [sql, chapter] of [['SELECT a FROM T WHERE b IN (1, 2)', 2], ['SELECT LEN(a) FROM T', 6], ['SELECT CAST(a AS date) FROM T', 7],
    ['SELECT a * 100 FROM T', 8], ['SELECT a FROM T WHERE b < 1', 9], ['SELECT a FROM T WHERE b <= 1', 10],
    ['SELECT CASE WHEN a = 1 THEN 1 END FROM T', 11], ['SELECT YEAR(a) FROM T', 12]] as const) {
    expect(tooEarly(sql, chapter), sql).not.toEqual([]);
  }
  expect(tooEarly('SELECT a FROM T ORDER BY a', 4)).toEqual([]);
});

it('a statement to fix shows no value of a hidden test', () => {
  for (const c of readChallengeFiles().filter(f => f.faultySql)) {
    // A hidden date is stored as 2026-09-30 but written in SQL as '20260930'; the prompt shows dates as 30/09/2026.
    const inPrompt = (v: string) => { const [y, m, d] = v.split('-'); return c.prompt.includes(`${d}/${m}/${y}`); };
    const values = hiddenOnlyValues(c).flatMap((v: string) => (!/^\d{4}-\d{2}-\d{2}$/.test(v) ? [v] : inPrompt(v) ? [] : [v, v.replaceAll('-', '')]));
    expect(findHiddenLeaks(c.faultySql!, values), c.id).toEqual([]);
  }
});
