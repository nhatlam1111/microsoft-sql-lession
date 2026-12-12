import { expect, it, vi } from 'vitest';
import { handleGrade, handleRun, type Deps } from '../api/src/core';
import { createExerciseClient } from '../src/lib/exercise-client';
import { checkExerciseFile, exerciseFileSchema, publicExercises } from '../src/lib/exercises';

const template = {
  title: 'Đề thử',
  summary: 'Đề thử',
  prompt: 'Chọn một giá trị.',
  columns: ['n'],
  ordered: false,
  kind: 'query' as const,
};
const moved = { ...template, id: '2-8-1', answer: 'SELECT 1 AS n' };
const added = { ...template, id: 'hrm-2-8-1', answer: 'SELECT 2 AS n' };

it('accepts the HRM exercise ID for the reused lesson number and keeps the original ID on the moved lesson', () => {
  const lessons = [
    { slug: '2-8-chuyen-kieu-du-lieu', num: '2.8' },
    { slug: '2-11-moc-thoi-gian-hr', num: '2.11' },
  ];
  const addedFile = exerciseFileSchema.parse({ lesson: lessons[0].slug, exercises: [added] });
  const movedFile = exerciseFileSchema.parse({ lesson: lessons[1].slug, exercises: [moved] });
  expect(checkExerciseFile(addedFile, lessons)).toEqual([]);
  expect(checkExerciseFile(movedFile, lessons)).toEqual([]);
  expect(checkExerciseFile({ ...addedFile, exercises: [moved] }, lessons)[0]).toContain(added.id);
  expect(publicExercises(addedFile)[0]).toMatchObject({ id: added.id, n: 1 });
});

it('sends an HRM exercise ID through run and grades each ID against its own answer', async () => {
  const run: Deps['run'] = vi.fn(async (sql: string) => ({
    shape: { columns: [{ name: 'n', type: 'int' }], rows: [[sql === added.answer ? 2 : 1]] },
    affected: [1], check: null, error: null, errorKind: null, ms: 1,
  }));
  const deps: Deps = {
    codes: ['code'], allow: () => true, exercises: { [moved.id]: moved, [added.id]: added }, run,
  };
  const request: typeof fetch = vi.fn(async (url, init) => {
    const body = JSON.parse(String(init?.body));
    const code = new Headers(init?.headers).get('x-access-code');
    const handler = String(url).endsWith('/grade') ? handleGrade : handleRun;
    const reply = await handler(body, code, deps);
    return Response.json(reply.body, { status: reply.status });
  });
  const client = createExerciseClient('https://example.test/api', request);
  expect(await client.run(added.id, added.answer, 'code')).toMatchObject({ ok: true, rows: [[2]] });
  expect(await client.grade(added.id, added.answer, 'code')).toMatchObject({ ok: true, correct: true });
  expect(await client.grade(moved.id, added.answer, 'code')).toMatchObject({ ok: true, correct: false });
  expect(run).toHaveBeenLastCalledWith(moved.answer, undefined);
});
