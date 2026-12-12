import { readFileSync } from 'node:fs';
import { guardExercise } from '../src/lib/sql-guard';
import { expect, it } from 'vitest';
import { hrmLesson } from './helpers/hrm-content';

it('keeps both subquery sets and teaches intervals', () => {
  expect(hrmLesson('3.10').file.exercises.map(e => e.id))
    .toEqual(['3-10-1','3-10-2','3-10-3','3-11-1','3-11-2','3-11-3']);
  expect(hrmLesson('3.13').body).not.toMatch(/FIRST_VALUE|LAST_VALUE/i);
  expect(hrmLesson('3.16').body).toContain('QuaTrinh');
  expect(hrmLesson('3.17').body).toContain('IS NULL');
});

it('ships copyable HR history and three valid queries per analysis lesson', () => {
  const fixture = readFileSync('tests/fixtures/hrm-history.sql','utf8').replace(/\r\n/g, '\n').trim();
  expect(hrmLesson('3.16').body.replace(/\r\n/g, '\n')).toContain(fixture);
  expect(hrmLesson('3.21').body.replace(/\r\n/g, '\n')).toContain(fixture);
  for (const num of ['3.16','3.17','3.18','3.20']) {
    const exercises = hrmLesson(num).file.exercises;
    expect(exercises).toHaveLength(3);
    for (const { id, answer } of exercises) {
      expect(guardExercise(answer), id).toEqual({ ok: true });
      expect(answer.length, id).toBeLessThanOrEqual(4000);
    }
  }
});
