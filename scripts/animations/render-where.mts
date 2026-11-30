import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, sep } from 'node:path';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { animationFingerprint } from '../../src/lib/animation-assets.ts';

const id = '2-2-where';
const folder = `public/lesson-animations/${id}`;
const skill = '.agents/skills/sql-course-gif/scripts';
const scene = 'scripts/animations/where-scene.html';
const preview = `${skill}/render-preview.mjs`;
const fonts = ['be-vietnam-pro', 'jetbrains-mono'].flatMap(family =>
  ['latin', 'vietnamese'].map(subset => `node_modules/@fontsource/${family}/files/${family}-${subset}-400-normal.woff`));
const sources = [
  scene, 'scripts/animations/render-where.mts', preview, `${skill}/lesson-units.mts`, `${skill}/encode-frames.py`,
  'src/lib/run-flow.ts', 'src/lib/sql-guard.ts', ...fonts,
];
const [unit] = loadLessonUnits('2.2', id);
assert(unit?.kind === 'sql', `Không tìm thấy SQL cho ${id}`);
const { query, steps } = unit;
const [source, filtered, result] = steps;
const stills = [
  { step: 0, file: 'from.png', at: 0, alt: 'FROM chọn bảng NhanVien. Hình trích bốn hồ sơ và năm cột.' },
  { step: 1, file: 'where.png', at: 10000, alt: `WHERE giữ ${filtered.total} trong ${source.total} hồ sơ. NV001 có mã KT bị loại. NV020 có mã KD giữ nguyên trạng thái Đã nghỉ.` },
  { step: 2, file: 'select.png', at: 19000, alt: `SELECT lấy bốn cột và đặt tiêu đề tiếng Việt. Kết quả giữ ${result.total} hồ sơ, trong đó có NV020.` },
];

const scratch = mkdtempSync(join(tmpdir(), 'lesson-2-2-where-'));
try {
  const gif = join(scratch, 'animation.gif');
  const data = join(scratch, 'unit.json');
  writeFileSync(data, JSON.stringify(unit));
  execFileSync(process.execPath, [preview, '--data', data, '--scene', scene, '--out', gif], { stdio: 'inherit' });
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
    [file, readFileSync(join(scratch, file))]));
  images['poster.png'] = images['from.png'];
  const files = Object.fromEntries(Object.entries(images).map(([file, bytes]) =>
    [file, createHash('sha256').update(bytes).digest('hex')]));
  const manifest = {
    fingerprint: animationFingerprint(query, steps, sources), sources, width, height, files,
    caption: 'Hình trích bốn hồ sơ và năm cột để theo dõi cách lọc theo mã phòng rồi chọn cột kết quả.',
    alt: `FROM chọn NhanVien. WHERE loại NV001 mã KT và giữ NV020 mã KD dù đã nghỉ. SELECT lấy bốn cột từ ${result.total} hồ sơ.`,
    scenes: stills.map(({ step, file, alt }) => ({ step, file, alt })),
  };
  for (const [file, bytes] of Object.entries(images)) writeFileSync(join(folder, file), bytes);
  writeFileSync(join(folder, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Đã xuất ${folder}`);
} finally {
  const local = relative(tmpdir(), scratch);
  if (!isAbsolute(local) && !local.includes(sep) && local.startsWith('lesson-2-2-where-')) {
    rmSync(scratch, { recursive: true, force: true });
  }
}
