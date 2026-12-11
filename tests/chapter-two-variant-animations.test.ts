import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadLessonUnits } from '../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { readAnimation } from '../src/lib/animation-assets';

it.each([
  ['2.3', '2-3-exclusion', 1, ['NV030'], ['NV001', 'NV003', 'NV030', 'NV043']],
  ['2.4', '2-4-top-with-ties', 6, ['NV040', 'NV044', 'NV045', 'NV046', 'NV047', 'NV048'], ['NV040', 'NV044']],
  ['2.5', '2-5-exclusion-null', 9, ['NV041', 'NV044'], ['NV033', 'NV041', 'NV044']],
] as const)('%s runs a separate GIF with the intended rows and a still for each step', (lesson, id, total, expected, source) => {
  const unit = loadLessonUnits(lesson).find(item => item.id === id);
  expect(unit?.kind, id).toBe('sql');
  if (unit?.kind !== 'sql') return;
  const { query, steps } = unit;
  expect(steps[0].rows.map(row => row[0])).toEqual(expect.arrayContaining([...source]));
  expect(steps.at(-1)?.total).toBe(total);
  expect(steps.at(-1)?.rows.map(row => row[0]).sort()).toEqual([...expected].sort());

  const manifest = readAnimation(id, query, steps);
  expect(manifest.scenes.map(scene => scene.step)).toEqual(steps.map((_, index) => index));
  const gif = readFileSync(`public/lesson-animations/${id}/animation.gif`);
  expect(gif.toString('ascii', 0, 6)).toBe('GIF89a');
  expect([gif.readUInt16LE(6), gif.readUInt16LE(8)]).toEqual([manifest.width, manifest.height]);
});