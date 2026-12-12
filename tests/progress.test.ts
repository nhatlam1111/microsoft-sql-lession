import { it, expect } from 'vitest';
import * as P from '../src/lib/progress';
import { ALL_NUMS } from './helpers/expected';

const NOW = new Date(2026, 9, 17, 9, 0).getTime();

it('markSeen turns a todo lesson into seen and remembers it as the last lesson', () => {
  const s = P.markSeen(P.emptyState(), '3.5', NOW);
  expect([P.statusOf(P.emptyState(), '3.5'), P.statusOf(s, '3.5'), s.lastLessonNum]).toEqual(['todo', 'seen', '3.5']);
});
it('markSeen never downgrades a done lesson', () => {
  const s = P.markSeen(P.toggleDone(P.markSeen(P.emptyState(), '1.1', NOW), '1.1', NOW), '1.1', NOW + 1);
  expect(P.statusOf(s, '1.1')).toBe('done');
});
it('toggleDone switches seen and done, and only done is counted', () => {
  let s = P.markSeen(P.markSeen(P.emptyState(), '3.5', NOW), '3.6', NOW);
  s = P.toggleDone(s, '3.5', NOW);
  expect(P.countDone(s, ALL_NUMS)).toBe(1);
  expect(P.statusOf(P.toggleDone(s, '3.5', NOW), '3.5')).toBe('seen');
});
it('the flag is independent of the status and wins the icon', () => {
  const s = P.toggleFlag(P.toggleDone(P.markSeen(P.emptyState(), '2.8', NOW), '2.8', NOW), '2.8', NOW);
  expect([P.statusOf(s, '2.8'), P.isFlagged(s, '2.8'), P.iconOf(s, '2.8'), P.countDone(s, ALL_NUMS)]).toEqual(['done', true, 'flag', 1]);
  expect(P.statusOf(P.toggleFlag(P.emptyState(), '4.1', NOW), '4.1')).toBe('seen');
});
it('does not mutate its input', () => {
  const s = P.emptyState();
  P.markSeen(s, '1.1', NOW);
  expect(s).toEqual(P.emptyState());
});
it('serialize then parse gives the same state', () => {
  const s = P.demoState(NOW);
  expect(P.parseProgress(P.serializeProgress(s), ALL_NUMS)).toEqual({ ok: true, state: s, ignored: 0 });
});
it('rejects text that is not JSON', () => {
  expect(P.parseProgress('abc', ALL_NUMS)).toEqual({ ok: false, error: 'File không phải JSON hợp lệ.' });
});
it('rejects JSON of the wrong shape', () => {
  for (const t of ['{}', '[]', '{"version":8,"lessons":{}}', '{"version":1,"lessons":{"1.1":{"status":"great","flagged":false,"seenAt":1}}}']) {
    expect(P.parseProgress(t, ALL_NUMS)).toEqual({ ok: false, error: 'File không đúng định dạng tiến độ của khóa học.' });
  }
});
it('ignores lessons that are no longer in the course and counts them', () => {
  const text = JSON.stringify({ version: 1, lastLessonNum: '9.9', lastActiveAt: 5,
    lessons: { '1.1': { status: 'done', flagged: false, seenAt: 1 }, '9.9': { status: 'seen', flagged: false, seenAt: 2 } } });
  const r = P.parseProgress(text, ALL_NUMS);
  expect(r.ok && [Object.keys(r.state.lessons), r.state.lastLessonNum, r.ignored]).toEqual([['1.1'], null, 1]);
});
it('the demo state matches the mockup', () => {
  const s = P.demoState(NOW);
  expect(P.countDone(s, ALL_NUMS)).toBe(17);
  expect([P.iconOf(s, '2.11'), P.statusOf(s, '2.12'), P.statusOf(s, '3.5'), P.statusOf(s, '3.7'), s.lastLessonNum]).toEqual(['flag', 'done', 'seen', 'seen', '3.5']);
  expect(s.lastActiveAt).toBe(NOW - 14 * 86_400_000);
});
it('names the export file by local date', () => {
  expect(P.exportFileName(NOW)).toBe('tien-do-sql-server-2026-10-17.json');
});

it('remembers solved exercises and still imports files without them', () => {
  const s = P.markExerciseDone(P.emptyState(), '3-5-1', 1000);
  expect(P.isExerciseDone(s, '3-5-1')).toBe(true);
  expect(P.isExerciseDone(s, '3-5-2')).toBe(false);
  const back = P.parseProgress(P.serializeProgress(s), ALL_NUMS);
  expect(back.ok && P.isExerciseDone(back.state, '3-5-1')).toBe(true);
  expect(P.parseProgress(P.serializeProgress(P.emptyState()), ALL_NUMS).ok).toBe(true);
  expect(P.parseProgress(JSON.stringify({ ...P.emptyState(), exercises: 5 }), ALL_NUMS)).toEqual({ ok: false, error: P.IMPORT_ERRORS.badShape });
});

it('preserves v5 lesson identity, flags and solved exercises across the two migrations', () => {
  const date = { status: 'seen', flagged: true, seenAt: 1 };
  const done = { status: 'done', flagged: false, seenAt: 1, doneAt: 2 };
  const intermediate = { ...done, flagged: true };
  const raw = {
    version: 5,
    lessons: { '2.8': date, '2.9': done, '3.17': intermediate },
    lastLessonNum: '3.17',
    lastActiveAt: 2,
    exercises: { '2-8-1': { doneAt: 2 }, '2-9-2': { doneAt: 2 }, '4-3-1': { doneAt: 2 } },
  };
  const result = P.parseProgress(JSON.stringify(raw), ALL_NUMS);
  expect(result).toEqual({
    ok: true,
    ignored: 1,
    state: { ...raw, version: 7, lastLessonNum: null, lessons: { '2.11': date, '2.12': done } },
  });
  if (!result.ok) throw Error(result.error);
  expect(P.statusOf(result.state, '2.10')).toBe('todo');
  expect(P.isExerciseDone(result.state, 'hrm-2-8-1')).toBe(false);
  expect(P.isExerciseDone(result.state, 'hrm-2-9-2')).toBe(false);
  expect(P.parseProgress(P.serializeProgress(result.state), ALL_NUMS)).toEqual({ ...result, ignored: 0 });

  const withNewLessons = P.markSeen(P.toggleDone(result.state, '2.8', 3), '2.9', 4);
  expect(P.parseProgress(P.serializeProgress(withNewLessons), ALL_NUMS)).toEqual({
    ok: true, ignored: 0, state: withNewLessons,
  });
});

it.each([1, 2, 3, 4, 5])('migrates both basic lessons and lastLessonNum from v%s', version => {
  const lesson = { status: 'done', flagged: true, seenAt: 1, doneAt: 2 };
  const raw = { version, lessons: { '2.8': lesson, '2.9': lesson }, lastLessonNum: '2.9' };
  expect(P.parseProgress(JSON.stringify(raw), ALL_NUMS)).toEqual({
    ok: true,
    ignored: 0,
    state: { version: 7, lessons: { '2.11': lesson, '2.12': lesson }, lastLessonNum: '2.12', lastActiveAt: null },
  });
});

it('combines both subquery lessons and rejects credit from retired lessons', () => {
  const earlier = { status: 'done', flagged: false, seenAt: 1, doneAt: 2 };
  const later = { status: 'done', flagged: true, seenAt: 3, doneAt: 5 };
  const raw = { version: 6, lessons: { '2.9': earlier, '3.10': earlier, '3.11': later, '3.17': later }, lastLessonNum: '3.17' };
  const result = P.parseProgress(JSON.stringify(raw), ALL_NUMS);
  expect(result).toEqual({ok:true,ignored:1,state:{version:7,
    lessons:{'2.9':earlier,'3.10':{status:'done',flagged:true,seenAt:1,doneAt:5}},
    lastLessonNum:null,lastActiveAt:null}});
  const partial = P.parseProgress(JSON.stringify({ ...raw, lessons: {'3.11':later}, lastLessonNum:'3.11' }), ALL_NUMS);
  if (!partial.ok) throw Error(partial.error);
  expect(partial.state.lessons['3.10']).toEqual({status:'seen',flagged:true,seenAt:3});
  expect(partial.state.lastLessonNum).toBe('3.10');
  expect(P.parseProgress(P.serializeProgress(partial.state), ALL_NUMS)).toEqual(partial);
});
