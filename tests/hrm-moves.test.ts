import { expect, it } from 'vitest';
import { hrmExerciseId, hrmRoutes, numAtV6 } from '../src/data/hrm-moves.mjs';

const basicMoves = [
  ['2-8-ham-ngay-tham-nien', '2-11-moc-thoi-gian-hr', '2-8'],
  ['2-9-case-when-ham-if', '2-12-case-when-ham-if', '2-9'],
] as const;
const newLessons = [
  ['2-8-chuyen-kieu-du-lieu', '2-8'],
  ['2-9-tinh-toan-ty-le', '2-9'],
  ['2-10-ham-ngay', '2-10'],
] as const;

it('moves only the two existing basic lessons at v6', () => {
  expect(['2.7', '2.8', '2.9', '2.10', '2.11', '2.12', '3.16', '3.17', '3.18', '3.19'].map(numAtV6))
    .toEqual(['2.7', '2.11', '2.12', '2.10', '2.11', '2.12', '3.16', '3.17', '3.18', '3.19']);
});

it.each(basicMoves)('preserves the three existing exercise IDs of %s at %s', (_from, to, id) => {
  expect([1, 2, 3].map(n => hrmExerciseId(to, n))).toEqual([`${id}-1`, `${id}-2`, `${id}-3`]);
});

it.each(newLessons)('assigns new exercise IDs to %s', (slug, id) => {
  expect([1, 2, 3].map(n => hrmExerciseId(slug, n))).toEqual([`hrm-${id}-1`, `hrm-${id}-2`, `hrm-${id}-3`]);
});

it('assigns a new ID to the fourth CASE exercise and defers unrelated IDs', () => {
  expect(hrmExerciseId('2-12-case-when-ham-if', 4)).toBe('hrm-2-12-4');
  expect(hrmExerciseId('2-7-ham-chuoi', 1)).toBeNull();
  expect(hrmExerciseId('3-17-window-nang-cao', 1)).toBeNull();
});

it.each(['/course', '/course/'])('redirects only old basic lesson and exercise URLs at %s', base => {
  const expected = Object.fromEntries(basicMoves.flatMap(([from, to]) => [
    [`/bai/${from}/`, `/course/bai/${to}/`],
    ...[1, 2, 3].map(n => [`/bai/${from}/bai-tap/${n}/`, `/course/bai/${to}/bai-tap/${n}/`]),
  ]));
  expect(hrmRoutes(base)).toEqual(expected);
});
