import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { animationFingerprint } from '../../src/lib/animation-assets.ts';

const id = '2-3-conditions';
const folder = `public/lesson-animations/${id}`;
const skill = '.agents/skills/sql-course-gif/scripts';
const scene = 'scripts/animations/conditions-scene.html';
const preview = `${skill}/render-preview.mjs`;
const fonts = ['be-vietnam-pro', 'jetbrains-mono'].flatMap(family => {
  const root = `node_modules/@fontsource/${family}`;
  return [`${root}/400.css`, ...['latin', 'vietnamese'].flatMap(subset =>
    ['woff', 'woff2'].map(format => `${root}/files/${family}-${subset}-400-normal.${format}`))];
});
const sources = [
  scene, 'scripts/animations/render-conditions.mts', preview, `${skill}/lesson-units.mts`, `${skill}/encode-frames.py`,
  'src/lib/run-flow.ts', 'src/lib/sql-guard.ts', ...fonts,
];
const [unit] = loadLessonUnits('2.3', id);
assert(unit?.kind === 'sql', `Không tìm thấy SQL cho ${id}`);
const { query, steps } = unit;
const [from, where, select] = steps;
const stills = [
  { step: 0, file: 'from.png', at: 0, alt: 'FROM chọn NhanVien. Hình trích bốn hồ sơ và năm cột.' },
  { step: 1, file: 'where.png', at: 13400, alt: `WHERE giữ ${where.total} trong ${from.total} hồ sơ. NV002 sai khoảng ngày, NV030 sai mã phòng. NV003 và NV043 đạt cả hai điều kiện.` },
  { step: 2, file: 'select.png', at: 23400, alt: `SELECT lấy bốn cột từ ${select.total} hồ sơ. AS đặt các tiêu đề Mã nhân viên, Họ tên, Mã phòng và Ngày vào làm.` },
];

const scratch = mkdtempSync(join(tmpdir(), 'lesson-2-3-conditions-'));
try {
  execFileSync(process.execPath, [preview, '--lesson', '2.3', '--unit', id, '--scene', scene,
    '--out', join(scratch, 'animation.gif')], { stdio: 'inherit' });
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
    caption: 'Minh họa xử lý logic với bốn hồ sơ trích từ NhanVien. Hình tách hai phép kiểm trong WHERE để dễ theo dõi. Số đếm ở cuối WHERE tính trên cả bảng.',
    alt: `FROM chọn NhanVien. NV002 sai khoảng ngày, NV030 sai mã phòng. WHERE giữ NV003 và NV043. SELECT chọn bốn cột và đặt tiêu đề tiếng Việt cho ${select.total} hồ sơ.`,
    scenes: stills.map(({ step, file, alt }) => ({ step, file, alt })),
  };
  for (const [file, bytes] of Object.entries(images)) writeFileSync(join(folder, file), bytes);
  writeFileSync(join(folder, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Đã xuất ${folder}`);
} finally {
  if (dirname(scratch) === tmpdir()) rmSync(scratch, { recursive: true, force: true });
}
