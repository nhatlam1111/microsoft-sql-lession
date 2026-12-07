import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import type { LessonUnit } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { animationFingerprint } from '../../src/lib/animation-assets.ts';

const skill = '.agents/skills/sql-course-gif/scripts';
const preview = `${skill}/render-preview.mjs`;
const fonts = ['be-vietnam-pro', 'jetbrains-mono'].flatMap(family =>
  ['latin', 'vietnamese'].map(subset => `node_modules/@fontsource/${family}/files/${family}-${subset}-400-normal.woff`));

type Still = { state: 'from' | 'collapse' | 'project' | 'alias'; step: number; file: string; alt: string };

export function renderSingleTable(unit: Extract<LessonUnit, { kind: 'sql' }>, options: {
  scene: string; dependencies: string[]; stills: Still[]; caption: string; alt: string;
}) {
  const { id, query, steps } = unit;
  const { scene, dependencies, stills, caption, alt } = options;
  const sources = [
    scene, 'scripts/animations/animation-palette.css', 'scripts/animations/single-table-scene.css',
    'scripts/animations/single-table-scene.mjs', 'scripts/animations/render-single-table.mts', ...dependencies,
    preview, `${skill}/lesson-units.mts`, `${skill}/encode-frames.py`, 'src/lib/run-flow.ts', 'src/lib/sql-guard.ts', ...fonts,
  ];
  const folder = process.argv[2] ?? `public/lesson-animations/${id}`;
  const prefix = `${id}-`;
  const scratch = mkdtempSync(join(tmpdir(), prefix));
  try {
    const gif = join(scratch, 'animation.gif');
    const data = join(scratch, 'unit.json');
    const timelineFile = join(scratch, 'timeline.json');
    writeFileSync(data, JSON.stringify(unit));
    execFileSync(process.execPath, [preview, '--data', data, '--scene', scene, '--out', gif,
      '--course-fonts', '--timeline', timelineFile], { stdio: 'inherit' });
    const timeline: Record<string, { start: number; settled: number }> = JSON.parse(readFileSync(timelineFile, 'utf8'));
    const checkpoints = stills.map(({ state, file }) => {
      const at = state === 'from' ? timeline[state]?.start : timeline[state]?.settled;
      assert(at !== undefined, `${id}/${file}: timeline thiếu trạng thái ${state}.`);
      return { at, file };
    });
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
`, scratch, JSON.stringify(checkpoints)], { encoding: 'utf8' }));
    const images = Object.fromEntries(['animation.gif', ...stills.map(({ file }) => file)].map(file =>
      [file, readFileSync(join(scratch, file))]));
    images['poster.png'] = images['from.png'];
    const files = Object.fromEntries(Object.entries(images).map(([file, bytes]) =>
      [file, createHash('sha256').update(bytes).digest('hex')]));
    const manifest = {
      fingerprint: animationFingerprint(query, steps, sources), sources, width, height, files, caption, alt,
      scenes: stills.map(({ step, file, alt }) => ({ step, file, alt })),
    };
    mkdirSync(folder, { recursive: true });
    for (const [file, bytes] of Object.entries(images)) writeFileSync(join(folder, file), bytes);
    writeFileSync(join(folder, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
    console.log(`Đã xuất ${folder}`);
  } finally {
    if (dirname(resolve(scratch)) === resolve(tmpdir()) && basename(scratch).startsWith(prefix)) {
      rmSync(scratch, { recursive: true, force: true });
    }
  }
}
