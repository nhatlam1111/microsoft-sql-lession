import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { animationFingerprint } from '../../src/lib/animation-assets.ts';
import type { FlowStep } from '../../src/lib/run-flow.ts';
import { orderTopStory } from './order-top-story.mts';
import { tableFlowStory, type TableFlowStory } from './table-flow-story.mts';

const scene = 'scripts/animations/order-top-scene.html';
const skill = '.agents/skills/sql-course-gif/scripts';
const preview = `${skill}/render-preview.mjs`;
const fonts = ['be-vietnam-pro', 'jetbrains-mono'].flatMap(family =>
  ['latin', 'vietnamese'].map(subset => `node_modules/@fontsource/${family}/files/${family}-${subset}-400-normal.woff`));

type StoryBuilder = (query: string, steps: FlowStep[]) => TableFlowStory;

export async function renderTableFlow(lesson: string, id: string, createStory?: StoryBuilder, dependencies: string[] = []) {
  const [unit] = loadLessonUnits(lesson, id);
  assert(unit?.kind === 'sql');
  const { query, steps } = unit;
  const story = createStory ? createStory(query, steps) : defaultStory(id, query, steps);
  const sources = [
    scene, 'scripts/animations/table-flow-scene.mjs', 'scripts/animations/single-table-scene.css', 'scripts/animations/animation-palette.css',
    'scripts/animations/render-table-flow.mts', 'scripts/animations/table-flow-story.mts',
    ...(id === '2-4-order-top' ? ['scripts/animations/order-top-story.mts'] : []),
    'scripts/animations/storyboard.mts', 'scripts/animations/select-story.ts',
    preview, `${skill}/lesson-units.mts`, `${skill}/encode-frames.py`, 'src/lib/run-flow.ts', 'src/lib/sql-guard.ts', ...fonts, ...dependencies,
  ];

  let elapsed = 0;
  const stills = story.timings.flatMap(({ positions, leadMs, holdMs, still }) => {
    elapsed += leadMs + 100 * (positions - 2) + holdMs;
    return still ? [{ ...still, at: elapsed - 10 }] : [];
  });
  assert.deepEqual(stills.map(({ step }) => step), steps.map((_, index) => index));
  stills.push({ ...stills[0], file: 'poster.png', at: 0 });
  const folder = process.argv[2] ?? `public/lesson-animations/${id}`;
  const scratch = mkdtempSync(join(tmpdir(), `${id}-`));
  try {
    const gif = join(scratch, 'animation.gif');
    const data = join(scratch, 'story.json');
    writeFileSync(data, JSON.stringify(story));
    execFileSync(process.execPath, [preview, '--data', data, '--scene', scene, '--out', gif, '--course-fonts'], { stdio: 'inherit' });
    const [width, height]: [number, number] = JSON.parse(execFileSync(process.env.PYTHON || 'python', ['-c', `
import json
import sys
from pathlib import Path
from PIL import Image

folder = Path(sys.argv[1])
stills = json.loads(sys.argv[2])
elapsed = 0
with Image.open(folder / 'animation.gif') as gif:
    for frame in range(gif.n_frames):
        gif.seek(frame)
        end = elapsed + gif.info['duration']
        for still in stills:
            if elapsed <= still['at'] < end:
                gif.convert('RGB').save(folder / still['file'])
        elapsed = end
    print(json.dumps(gif.size))
`, scratch, JSON.stringify(stills)], { encoding: 'utf8' }));
    const images = Object.fromEntries(['animation.gif', ...stills.map(({ file }) => file)].map(file =>
      [file, readFileSync(join(scratch, file))] as const));
    const files = Object.fromEntries(Object.entries(images).map(([file, bytes]) =>
      [file, createHash('sha256').update(bytes).digest('hex')]));
    const manifest = {
      fingerprint: animationFingerprint(query, steps, sources), sources, width, height, files,
      caption: story.caption, alt: story.alt,
      scenes: stills.filter(({ file }) => file !== 'poster.png').map(({ step, file, alt }) => ({ step, file, alt })),
    };
    mkdirSync(folder, { recursive: true });
    for (const [file, bytes] of Object.entries(images)) writeFileSync(join(folder, file), bytes);
    writeFileSync(join(folder, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
    console.log(`Đã xuất ${folder}`);
  } finally {
    if (dirname(resolve(scratch)) === resolve(tmpdir()) && basename(scratch).startsWith(`${id}-`)) {
      rmSync(scratch, { recursive: true, force: true });
    }
  }
}

function defaultStory(id: string, query: string, steps: FlowStep[]) {
  if (id === '2-4-order-top') return orderTopStory(query, steps);
  assert(id === '2-5-null' || id === '2-6-distinct', `Thiếu kịch bản cho ${id}`);
  return tableFlowStory(id, query, steps);
}
