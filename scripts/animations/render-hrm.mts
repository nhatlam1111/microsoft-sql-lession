import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { tableEntry, tableStories } from './hrm/render-table.mts';
import { hrmUnits } from './hrm-units.mts';

const staging = 'docs/superpowers/staging/hrm/phan-3';
const moved = new Map([
  ['2-8-dates', { num: '2.8', entry: 'scripts/animations/render-dates.mts' }],
  ['2-9-case', { num: '2.9', entry: 'scripts/animations/render-case.mts' }],
]);

function render(id: string, destination?: string) {
  const legacy = moved.get(id);
  const intermediate = /^3-\d+-[a-z][a-z0-9-]*$/.test(id) && existsSync(`scripts/animations/level-three/${id}.mts`);
  assert(tableStories.has(id) || legacy || intermediate, `Không tìm được renderer cho ${id}.`);
  const stagedLessons = join(staging, 'lessons');
  const staged = existsSync(stagedLessons) ? hrmUnits(stagedLessons).get(id) : undefined;
  const lessons = staged ? stagedLessons : 'src/content/lessons';
  const unit = staged ?? hrmUnits(lessons).get(id);
  assert(unit?.kind === 'sql', `Không tìm thấy bài sở hữu luồng SQL ${id}.`);
  const output = resolve(destination ?? join(staged ? join(staging, 'animations') : 'public/lesson-animations', id));
  const owner = readFileSync(join(lessons, `${unit.slug}.mdx`), 'utf8');
  const num = legacy?.num ?? (intermediate ? id.split('-').slice(0, 2).join('.') : unit.num);
  const prefix = num.replace('.', '-');
  const scratch = mkdtempSync(join(resolve(tmpdir()), 'hrm-animation-'));
  try {
    cpSync('scripts/animations', join(scratch, 'scripts/animations'), { recursive: true });
    const stageStory = join(staging, 'scripts/animations/level-three', `${id}.mts`);
    if (staged && existsSync(stageStory)) cpSync(stageStory, join(scratch, 'scripts/animations/level-three', `${id}.mts`));
    mkdirSync(join(scratch, 'src/content/lessons'), { recursive: true });
    for (const path of ['.agents', 'node_modules', 'src/lib']) {
      symlinkSync(resolve(path), join(scratch, path), 'junction');
    }
    // The old entry points expect their original lesson number. Only the temporary frontmatter changes.
    const mdx = num === unit.num ? owner : owner.replace(
      /^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/,
      frontmatter => frontmatter.replace(/^num:.*$/m, `num: "${num}"`),
    );
    writeFileSync(join(scratch, 'src/content/lessons', `${prefix}-${id}.mdx`), mdx);
    const args = intermediate ? ['scripts/animations/render-level-three.mts', id, output]
      : legacy ? [legacy.entry, output] : [tableEntry, output, num, id];
    execFileSync(process.execPath, args, { cwd: scratch, stdio: 'inherit' });
  } finally {
    if (dirname(resolve(scratch)) === resolve(tmpdir()) && basename(scratch).startsWith('hrm-animation-')) {
      rmSync(scratch, { recursive: true, force: true });
    }
  }
}

render(process.argv[2] ?? '', process.argv[3]);
