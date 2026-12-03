import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { animationFingerprint } from '../../src/lib/animation-assets.ts';
import { selectStory } from './select-story.ts';

const id = '2-1-select';
const folder = `public/lesson-animations/${id}`;
const skill = '.agents/skills/sql-course-gif/scripts';
const scene = 'scripts/animations/select-scene.html';
const preview = `${skill}/render-preview.mjs`;
const fonts = ['be-vietnam-pro', 'jetbrains-mono'].flatMap(family =>
  ['latin', 'vietnamese'].map(subset => `node_modules/@fontsource/${family}/files/${family}-${subset}-400-normal.woff`));
const sources = [
  scene, 'scripts/animations/render-select.mts', 'scripts/animations/select-story.ts',
  preview, `${skill}/lesson-units.mts`, `${skill}/encode-frames.py`,
  'src/lib/run-flow.ts', 'src/lib/sql-guard.ts', ...fonts,
];
const [unit] = loadLessonUnits('2.1', id);
assert(unit?.kind === 'sql', `Không tìm thấy SQL cho ${id}`);
const { query, steps } = unit;
const { result } = selectStory(query, steps);

// Read the stills from the GIF while each corresponding state is held.
const stills = [
  { step: 0, file: 'from.png', at: 0, alt: 'FROM chọn NhanVien làm nguồn. Hình trích bốn hồ sơ và bốn cột.' },
  { step: 1, file: 'select.png', at: 4300, alt: `MaNV, HoTen và NgayVaoLam đã tới bảng kết quả theo thứ tự viết trong SELECT. Kết quả có ${result.total} hồ sơ.` },
  { step: 1, file: 'aliases.png', at: 8000, alt: 'AS đặt ba tiêu đề tiếng Việt ở bảng kết quả. Mã, họ tên và ngày vào làm của từng hồ sơ giữ nguyên.' },
];
const prefix = 'lesson-2-1-select-';
const scratch = mkdtempSync(join(tmpdir(), prefix));
try {
  const gif = join(scratch, 'animation.gif');
  const data = join(scratch, 'unit.json');
  writeFileSync(data, JSON.stringify(unit));
  execFileSync(process.execPath, [preview, '--data', data, '--scene', scene, '--out', gif], { stdio: 'inherit' });
  const dimensions = execFileSync(process.env.PYTHON || 'python', ['-c', `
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
`, scratch, JSON.stringify(stills.map(({ file, at }) => ({ file, at })))], { encoding: 'utf8' });
  const [width, height]: [number, number] = JSON.parse(dimensions);
  const images = Object.fromEntries(['animation.gif', ...stills.map(({ file }) => file)].map(file =>
    [file, readFileSync(join(scratch, file))]));
  images['poster.png'] = images['from.png'];
  const files = Object.fromEntries(Object.entries(images).map(([file, bytes]) =>
    [file, createHash('sha256').update(bytes).digest('hex')]));
  const manifest = {
    fingerprint: animationFingerprint(query, steps, sources), sources, width, height, files,
    caption: 'Hình trích bốn hồ sơ để theo dõi ba cột từ NhanVien đến danh sách gửi Kế toán.',
    alt: `FROM chọn bảng NhanVien. SELECT chuyển ba cột cùng lúc, rồi AS đổi tiêu đề. Kết quả có ${result.total} hồ sơ.`,
    scenes: stills.map(({ step, file, alt }) => ({ step, file, alt })),
  };
  for (const [file, bytes] of Object.entries(images)) writeFileSync(join(folder, file), bytes);
  writeFileSync(join(folder, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Đã xuất ${folder}`);
} finally {
  if (dirname(scratch) === tmpdir() && basename(scratch).startsWith(prefix)) {
    rmSync(scratch, { recursive: true, force: true });
  }
}
