/** The quality gate of a challenge: its answer and its wrong statements run on the data of every test. */
import { guardArcade } from '../../src/lib/sql-guard';
import { compareResults, type Cell, type Shape, type Verdict } from '../../src/lib/grade';
import type { Challenge, ChallengeTest } from '../../src/lib/arcade-types';
import { buildSetup } from './arcade-sql';
import type { RunOutcome } from './core';

export type ArcadeRun = (text: string, check?: string, setup?: string) => Promise<RunOutcome>;

const NOTHING: Shape = { columns: [], rows: [] };

/** A test's expected result in the form the grader compares; the column types let numbers compare as numbers. */
export function expectedShape(c: Challenge, t: ChallengeTest): Shape {
  return { columns: c.columns.map((name, i) => ({ name, type: c.resultTypes[i] ?? '' })), rows: t.expected };
}

const runOn = (c: Challenge, t: ChallengeTest, sql: string, run: ArcadeRun, reverse = false) =>
  run(sql, undefined, buildSetup(c.tables, t.rows, { reverse }));

const failureOf = (o: RunOutcome) => o.errorKind ?? o.error;
const compare = (c: Challenge, t: ChallengeTest, o: RunOutcome): Verdict => compareResults(o.shape ?? NOTHING, expectedShape(c, t), c.ordered);
const passes = (c: Challenge, t: ChallengeTest, o: RunOutcome) => !failureOf(o) && compare(c, t, o).correct;
/** A fault of the service, not of the statement: whether the statement fails is still unknown. A timeout counts against the statement, as in grading. */
const serviceFault = (o: RunOutcome) => (o.errorKind && o.errorKind !== 'timeout' ? o.errorKind : null);

async function checkAnswer(c: Challenge, run: ArcadeRun): Promise<string[]> {
  const problems: string[] = [];
  let unitRows = 0;
  for (const t of c.tests) {
    const o = await runOn(c, t, c.answer, run);
    const failure = failureOf(o);
    if (failure) {
      problems.push(`test ${t.id}: đáp án lỗi: ${failure}`);
      continue;
    }
    const verdict = compare(c, t, o);
    if (!verdict.correct) problems.push(`test ${t.id}: đáp án khác expected (${verdict.reason})`);
    if (t.visible) unitRows += o.shape?.rows.length ?? 0;
    if (c.ordered && !passes(c, t, await runOn(c, t, c.answer, run, true))) problems.push(`test ${t.id}: kết quả phụ thuộc thứ tự chèn`);
  }
  if (unitRows === 0) problems.push('không unit test nào ra dữ liệu');
  return problems;
}

async function checkCatches(c: Challenge, t: ChallengeTest, run: ArcadeRun): Promise<string[]> {
  const at = `catches của test ${t.id}`;
  const guard = guardArcade(t.catches ?? '');
  if (!guard.ok) return [`${at}: bộ chặn từ chối: ${guard.reason}`];
  const problems: string[] = [];
  for (const unit of c.tests.filter(u => u.visible)) {
    const o = await runOn(c, unit, t.catches!, run);
    const fault = serviceFault(o);
    if (fault) problems.push(`${at}: máy chạy lỗi ${fault} ở unit test ${unit.id}, chưa biết có qua không`);
    else if (!passes(c, unit, o)) problems.push(`${at} trượt unit test ${unit.id}`);
  }
  const caught = await runOn(c, t, t.catches!, run);
  const fault = serviceFault(caught);
  if (fault) problems.push(`${at}: máy chạy lỗi ${fault} ở test ${t.id}, chưa biết có bắt được không`);
  else if (passes(c, t, caught)) problems.push(`${at} không bắt được test ${t.id}`);
  return problems;
}

/** The statement of a find-the-bug challenge must show its fault: it fails, or errs on, at least one unit test. */
async function checkFaulty(c: Challenge, sql: string, run: ArcadeRun): Promise<string[]> {
  const guard = guardArcade(sql);
  if (!guard.ok) return [`câu cần sửa: bộ chặn từ chối: ${guard.reason}`];
  for (const unit of c.tests.filter(u => u.visible)) {
    const o = await runOn(c, unit, sql, run);
    const fault = serviceFault(o);
    if (fault) return [`câu cần sửa: máy chạy lỗi ${fault} ở unit test ${unit.id}, chưa biết câu có trượt không`];
    if (!passes(c, unit, o)) return [];
  }
  return ['câu cần sửa đạt mọi unit test, học viên không thấy được lỗi'];
}

/** Everything wrong with one challenge; empty when it may ship. */
export async function checkOne(c: Challenge, run: ArcadeRun): Promise<string[]> {
  const guard = guardArcade(c.answer);
  if (!guard.ok) return [`bộ chặn từ chối đáp án: ${guard.reason}`];
  const problems = await checkAnswer(c, run);
  for (const t of c.tests.filter(h => !h.visible)) problems.push(...await checkCatches(c, t, run));
  if (c.faultySql !== undefined) problems.push(...await checkFaulty(c, c.faultySql, run));
  return problems;
}

/** What the answer returns on each test; throws when it fails, so a broken answer never becomes an expected result. */
export async function fillExpected(c: Challenge, run: ArcadeRun): Promise<{ resultTypes: string[]; expected: Record<number, Cell[][]> }> {
  const expected: Record<number, Cell[][]> = {};
  let resultTypes: string[] = [];
  for (const t of c.tests) {
    const o = await runOn(c, t, c.answer, run);
    const failure = failureOf(o);
    if (failure || !o.shape) throw new Error(`${c.id} test ${t.id}: ${failure ?? 'không có kết quả'}`);
    expected[t.id] = o.shape.rows;
    resultTypes = o.shape.columns.map(column => column.type);
  }
  return { resultTypes, expected };
}
