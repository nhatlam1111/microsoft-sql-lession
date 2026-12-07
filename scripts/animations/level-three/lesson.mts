import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readLessonUnits } from '../../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';

export function readLevelThreeUnit(id: string | undefined, folder = 'src/content/lessons') {
  assert(id, 'Cần mã GIF, ví dụ 3-1-aggregate.');
  const [, number] = /^(3-[1-9]\d*)-[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.exec(id) ?? [];
  assert(number, `Mã GIF không hợp lệ: ${id}`);
  const files = readdirSync(folder).filter(file => file.startsWith(`${number}-`) && file.endsWith('.mdx'));
  assert(files.length === 1, `Cần đúng một bài cho ${id}, tìm thấy ${files.length}.`);
  const [mdx] = files;
  const { num, units } = readLessonUnits(mdx.slice(0, -4), readFileSync(join(folder, mdx), 'utf8'));
  assert(num === number.replace('-', '.'), `Mã bài trong ${mdx} không khớp ${id}.`);
  const matches = units.filter(unit => unit.id === id);
  const [unit] = matches;
  assert(matches.length === 1 && unit.kind === 'sql', `Không tìm thấy luồng SQL duy nhất ${id}`);
  return unit;
}
