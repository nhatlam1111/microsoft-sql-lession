import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { animationFingerprint } from '../../src/lib/animation-assets.ts';
import { splitFocus } from '../../src/lib/run-flow.ts';
import { readLevelThreeUnit } from './level-three/lesson.mts';
import type { Lesson, Story } from './level-three/story-types.mts';
import type { BranchStory } from './level-three/branch-story.mts';

const unit = readLevelThreeUnit(process.argv[2]);
const { id, query, steps } = unit;
const script = `scripts/animations/level-three/${id}.mts`;
const { default: createStory }: { default: (unit: Lesson) => Story | BranchStory } = await import(pathToFileURL(script).href);
const story = createStory(unit);
const branch = 'sceneFile' in story ? story : undefined;
assert.deepEqual([...new Set(story.scenes.map(scene => scene.step))], steps.map((_, i) => i),
  'Kịch bản cần đi qua từng bước SQL theo thứ tự.');

let elapsed = 0;
const stills: { step: number; file: string; alt: string; at: number }[] = [];
const scenes = story.scenes.map((scene, index) => {
  const step = steps[scene.step];
  const focus = scene.focus ?? step.focus;
  const focusAt = query.indexOf(focus);
  const sql = (story.layout || branch) && focusAt >= 0 ?
    { before: query.slice(0, focusAt), focus, after: query.slice(focusAt + focus.length) } :
    splitFocus(query, focus);
  assert(sql, `Cảnh ${index + 1}: đoạn tô sáng cần khớp SQL của bài`);
  for (const table of [...scene.left, ...scene.right, ...(scene.joinTable ? [scene.joinTable] : [])]) {
    assert(table.columns.length > 0 && table.rows.every(row => row.length === table.columns.length), table.title);
    assert(!table.weights || (table.weights.length === table.columns.length && table.weights.every(w => Number.isFinite(w) && w > 0)), table.title);
  }
  const transfers = [...(scene.move ? [scene.move] : []), ...(scene.moves ?? [])];
  const moving = transfers.length > 0 || Boolean(scene.links?.length || scene.reorder || scene.aggregates?.length || scene.to || scene.settleJoin);
  if (scene.reorder) {
    const { side = 'right', table, from, to } = scene.reorder;
    assert([from, to].every(index => Number.isInteger(index) && index >= 0 && index < (scene[side][table]?.rows.length ?? 0)) && from !== to,
      `Cảnh ${index + 1}: vị trí sắp xếp không tồn tại`);
  }
  const positions = moving ? 9 : 2;
  const leadMs = scene.leadMs ?? (moving ? 600 : 800);
  const final = index === story.scenes.length - 1;
  const holdMs = final ? Math.max(2400, scene.holdMs ?? 0) : scene.holdMs ?? (moving ? 350 : 700);
  elapsed += leadMs + 100 * (positions - 2) + holdMs;
  const lastOfStep = story.scenes[index + 1]?.step !== scene.step;
  if (lastOfStep || scene.still) {
    const extra = lastOfStep ? '' : `-${stills.filter(still => still.step === scene.step).length + 1}`;
    stills.push({ step: scene.step, file: `step-${scene.step + 1}${extra}.png`, alt: `${step.clause}. ${scene.note}`, at: elapsed - 10 });
  }
  console.log(`${elapsed} ms · ${step.clause} · ${scene.note}`);
  return { ...scene, sql, clause: step.clause, transfers, positions, leadMs, holdMs };
});

const skill = '.agents/skills/sql-course-gif/scripts';
const preview = `${skill}/render-preview.mjs`;
const html = branch?.sceneFile ?? 'scripts/animations/level-three/scene.html';
const output = process.argv[3] ?? `public/lesson-animations/${id}`;
const fonts = ['be-vietnam-pro', 'jetbrains-mono'].flatMap(family =>
  ['latin', 'vietnamese'].map(subset => `node_modules/@fontsource/${family}/files/${family}-${subset}-400-normal.woff`));
const sources = [
  script,
  ...(story.layout ? ['scripts/animations/level-three/in-place-table.mjs', 'scripts/animations/level-three/group-scenes.mts'] : []),
  ...(story.layout === 'join' ? ['scripts/animations/level-three/join-scenes.mts'] : []),
  ...(branch ? ['scripts/animations/level-three/branch-story.mts', 'scripts/animations/level-three/in-place-table.mjs', ...branch.dependencies ?? []] : []),
  'scripts/animations/level-three/story-types.mts', 'scripts/animations/level-three/lesson.mts', html, 'scripts/animations/render-level-three.mts',
  'scripts/animations/select.css', 'scripts/animations/animation-palette.css',
  preview, `${skill}/lesson-units.mts`, `${skill}/encode-frames.py`, 'src/lib/run-flow.ts',
  'src/lib/sql-guard.ts', ...fonts,
];
const scratch = mkdtempSync(join(tmpdir(), `sql-animation-${id}-`));
try {
  const data = join(scratch, 'story.json');
  const gifFile = join(scratch, 'animation.gif');
  writeFileSync(data, JSON.stringify({ scenes, height: story.height, layout: story.layout }));
  execFileSync(process.execPath, [preview, '--data', data, '--scene', html, '--out', gifFile, '--course-fonts'], { stdio: 'inherit' });
  const [width, height] = JSON.parse(execFileSync(process.env.PYTHON || 'python', ['-c', `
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
        if frame == 0:
            gif.convert('RGB').save(folder / 'poster.png')
        for still in stills:
            if elapsed <= still['at'] < end:
                gif.convert('RGB').save(folder / still['file'])
        elapsed = end
    print(json.dumps(gif.size))
`, scratch, JSON.stringify(stills)], { encoding: 'utf8' }));
  const artifacts = ['animation.gif', 'poster.png', ...stills.map(still => still.file)].map(file =>
    [file, readFileSync(join(scratch, file))] as const);
  const files = Object.fromEntries(artifacts.map(([file, bytes]) => [file, createHash('sha256').update(bytes).digest('hex')]));
  const manifest = {
    fingerprint: animationFingerprint(query, steps, sources), sources, width, height, files,
    alt: story.alt, caption: story.caption, scenes: stills.map(({ step, file, alt }) => ({ step, file, alt })),
  };
  mkdirSync(output, { recursive: true });
  for (const [file, bytes] of artifacts) writeFileSync(join(output, file), bytes);
  writeFileSync(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Đã xuất ${output}`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
