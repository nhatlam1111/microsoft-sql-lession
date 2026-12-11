import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { localConfig } from '../../api/src/local-config.ts';
import { createRunner } from '../../api/src/runner.ts';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import type { ExerciseFile } from '../../src/lib/exercise-types.ts';

const runner = createRunner(localConfig());
try {
  const pool = await runner.getPool();
  for (const [lesson, id] of [['2.3', '2-3-exclusion'], ['2.4', '2-4-top-with-ties'], ['2.5', '2-5-exclusion-null']]) {
    const [unit] = loadLessonUnits(lesson, id);
    assert(unit?.kind === 'sql');
    for (const step of unit.steps) {
      const { recordset } = await pool.request().query(step.sql);
      const columns = Object.keys(recordset.columns);
      assert.deepEqual(columns, step.columns, `${id}/${step.clause}: columns`);
      assert.equal(recordset.length, step.total, `${id}/${step.clause}: total`);
      const rows = recordset.map(row => columns.map(column => {
        const value = row[column];
        return value instanceof Date ? value.toISOString().slice(0, 10) : value;
      }));
      for (const row of step.rows) {
        assert(rows.some(actual => JSON.stringify(actual) === JSON.stringify(row)), `${id}/${step.clause}: ${row[0]}`);
      }
      if (id === '2-4-top-with-ties' && step.clause === 'TOP') {
        assert.deepEqual(rows.slice(0, 4).map(row => row[0]), ['NV048', 'NV047', 'NV046', 'NV045']);
        assert.deepEqual(rows.slice(4).map(row => row[0]).sort(), ['NV040', 'NV044']);
        const capped = await pool.request().query(step.sql.replace(' WITH TIES', '').replace(/DESC;$/, 'DESC, MaNV ASC;'));
        assert.deepEqual(capped.recordset.map(row => row['Mã nhân viên']), ['NV048', 'NV047', 'NV046', 'NV045', 'NV040']);
        const actual: { recordset: unknown[] } = await pool.request().query(unit.query);
        assert.equal(actual.recordset.length, 5);
      }
    }
    console.log(`${id}: ${unit.steps.map(step => `${step.clause} ${step.total}`).join(' → ')}`);
  }

  for (const [slug, id, expected] of [
    ['2-3-and-or-in-between-like', '2-3-5', 22],
    ['2-5-null-o-trong', '2-5-4', 35],
  ] as const) {
    const file = parse(readFileSync(`src/content/exercises/${slug}.yaml`, 'utf8')) as ExerciseFile;
    const exercise = file.exercises.find(item => item.id === id);
    assert(exercise?.kind === 'query');
    const result = await runner.run(exercise.answer);
    assert.equal(result.errorKind ?? result.error, null);
    assert.equal(result.shape?.rows.length, expected);
    if (id === '2-5-4') assert(result.shape?.rows.some(row => row[0] === 'NV004' && row[2] === null));
    console.log(`${id}: ${expected} dòng`);
  }

  for (const [predicate, expected] of [
    ["MaQuanLy <> 'NV006'", 34],
    ["MaPB NOT IN ('KD', NULL)", 0],
    ["MaPB = 'VH' AND NgayNghiViec <> '20260630'", 1],
  ] as const) {
    const result = await pool.request().query(`SELECT COUNT(*) AS n FROM NhanVien WHERE ${predicate};`);
    assert.equal(result.recordset[0]?.n, expected, predicate);
    console.log(`${predicate}: ${expected} dòng`);
  }
} catch (error) {
  if (error instanceof assert.AssertionError) throw error;
  const failure = error as { name?: string; code?: string; number?: number };
  console.error(`SQL Server verification failed (${failure.name ?? 'Error'}, ${failure.code ?? '?'}${failure.number ? ` ${failure.number}` : ''}).`);
  process.exitCode = 1;
} finally {
  await runner.close();
}