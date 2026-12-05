import { it, expect } from 'vitest';
import { ARCADE_CHAPTERS } from '../src/data/arcade';
import { challengeSchema, checkChallenge } from '../src/lib/arcade-schema';
import { readChallengeEntries, readChallengeFiles } from './helpers/arcade';
import type { Challenge } from '../src/lib/arcade-types';
import { readLessonFiles } from './helpers/lessons';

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
  expect(mix(files.filter(f => levelOf(f.chapter) === 'co-ban'))).toEqual({ de: 20, vua: 20, kho: 10 });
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

it('every challenge links at least the lesson of its own chapter', () => {
  for (const c of readChallengeFiles()) {
    const lesson = ARCADE_CHAPTERS.find(ch => ch.id === c.chapter)?.lesson;
    expect(c.lessons, c.id).toContain(lesson);
  }
});
