import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readLessonUnits, type LessonUnit } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { readAnimation } from '../../src/lib/animation-assets.ts';

export function hrmUnits(folder: string): Map<string, LessonUnit> {
  const units = new Map<string, LessonUnit>();
  for (const name of readdirSync(folder).sort()) {
    if (!/^[23]-.*\.mdx$/.test(name)) continue;
    const lesson = readLessonUnits(name.slice(0, -4), readFileSync(join(folder, name), 'utf8'));
    for (const unit of lesson.units) {
      const previous = units.get(unit.id);
      if (previous) throw new Error(`Mã GIF ${unit.id} trùng ở ${previous.slug} và ${unit.slug}`);
      units.set(unit.id, unit);
    }
  }
  return units;
}

function hashes(dir: string) {
  return Object.fromEntries(readdirSync(dir).sort().map(file => {
    const bytes = readFileSync(join(dir, file));
    // Git may change line endings in JSON on checkout.
    const input = file.endsWith('.json') ? bytes.toString('utf8').replace(/\r\n/g, '\n') : bytes;
    return [file, createHash('sha256').update(input).digest('hex')];
  }));
}

const snapshotPath = (level: number) => `docs/verification/2026-12-12-hrm-gifs-${level}.json`;
if (import.meta.main && process.argv[2] === 'snapshot') {
  const level = Number(process.argv[3]);
  if (![2, 3].includes(level)) throw new Error('Chọn phần 2 hoặc 3');
  const records = [];
  for (const [id, unit] of hrmUnits('src/content/lessons')) {
    if (unit.kind !== 'sql') throw new Error(id);
    const { fingerprint } = readAnimation(id, unit.query, unit.steps);
    records.push({ id, slug: unit.slug, fingerprint, files: hashes(join('public/lesson-animations', id)) });
  }
  writeFileSync(snapshotPath(level), JSON.stringify(records, null, 2) + '\n', { flag: 'wx' });
  console.log(records.length, 'GIF');
}

type RecordHash = { id: string; files: Record<string, string> };

export function compareHrmAssets(level: 2 | 3) {
  const original: RecordHash[] = JSON.parse(readFileSync(snapshotPath(level), 'utf8'));
  const baseline = new Map(original.filter(r => r.id.startsWith(level + '-')).map(r => [r.id, r.files]));
  const units = hrmUnits('src/content/lessons');
  const kept: string[] = [], changed: string[] = [], added: string[] = [];
  for (const [id, unit] of units) {
    if (!id.startsWith(level + '-')) continue;
    if (unit.kind !== 'sql') throw new Error(id);
    readAnimation(id, unit.query, unit.steps);
    const actual = hashes(join('public/lesson-animations', id));
    const before = baseline.get(id);
    if (!before) added.push(id);
    else if (JSON.stringify(actual) === JSON.stringify(before)) kept.push(id);
    else changed.push(id);
    baseline.delete(id);
  }
  return { kept: kept.sort(), changed: changed.sort(), added: added.sort(), removed: [...baseline.keys()].sort() };
}
