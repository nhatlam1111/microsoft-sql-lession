import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { animationFingerprint } from '../../src/lib/animation-assets.ts';
import { orderTopStory } from './order-top-story.mts';

const id = '2-4-order-top';
const folder = `public/lesson-animations/${id}`;
const scene = 'scripts/animations/order-top-scene.html';
const skill = '.agents/skills/sql-course-gif/scripts';
const preview = `${skill}/render-preview.mjs`;
const fonts = ['be-vietnam-pro', 'jetbrains-mono'].flatMap(family =>
  ['latin', 'vietnamese'].map(subset => `node_modules/@fontsource/${family}/files/${family}-${subset}-400-normal.woff`));
const sources = [
  scene, 'scripts/animations/order-top-story.mts', 'scripts/animations/render-order-top.mts',
  preview, `${skill}/lesson-units.mts`, `${skill}/encode-frames.py`, 'src/lib/run-flow.ts', 'src/lib/sql-guard.ts', ...fonts,
];

const [unit] = loadLessonUnits('2.4', id);
assert(unit?.kind === 'sql');
const { query, steps } = unit;
const story = orderTopStory(query, steps);
const { source, columns, eligible, ranked, result, excludedKey, totals, tie } = story;
const last = ranked[totals.limit - 1][0];
const next = ranked[totals.limit][0];
const alt = [
  `FROM đọc NhanVien. Hình trích ${source.length} hồ sơ và ${columns.length} cột.`,
  `WHERE loại ${excludedKey} đã nghỉ. Trong toàn bảng, ${totals.filtered} trên ${totals.source} hồ sơ qua lọc.`,
  `SELECT lấy bốn cột từ ${eligible.length} hồ sơ qua lọc trong hình và đặt tiêu đề tiếng Việt bằng AS.`,
  `ORDER BY xếp ngày mới nhất trước. Ở ví dụ giả định cùng ngày ${tie[0][1]}, MaNV ASC đưa ${next} lên trước ${last}.`,
  `TOP (${totals.limit}) giữ ${result.length} hồ sơ trên vạch. Với ngày thật, ${last} đứng thứ ${totals.limit}, ${next} đứng thứ ${totals.limit + 1}.`,
];
let elapsed = 0;
const stills = story.timings.flatMap(timing => {
  elapsed += timing.leadMs + 100 * (timing.positions - 2) + timing.holdMs;
  return 'still' in timing && timing.still !== undefined ? [{ file: timing.still, at: elapsed - 10 }] : [];
});

const scratch = mkdtempSync(join(tmpdir(), `${id}-`));
try {
  const gif = join(scratch, 'animation.gif');
  const json = join(scratch, 'story.json');
  writeFileSync(json, JSON.stringify(story));
  execFileSync(process.execPath, [preview, '--data', json, '--scene', scene, '--out', gif], { stdio: 'inherit' });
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
  images['poster.png'] = images['from.png'];
  const files = Object.fromEntries(Object.entries(images).map(([file, bytes]) =>
    [file, createHash('sha256').update(bytes).digest('hex')]));
  const manifest = {
    fingerprint: animationFingerprint(query, steps, sources), sources, width, height, files,
    caption: `Hình theo dõi ${source.length} hồ sơ trích từ NhanVien. Bảng “CÙNG NGÀY GIẢ ĐỊNH” minh họa cách xếp theo mã khi ngày trùng nhau. Kết quả TOP dùng ngày vào làm trong dữ liệu của bài.`,
    alt: `WHERE loại ${excludedKey}, SELECT đặt tiêu đề cho bốn cột, ORDER BY đưa ngày mới nhất lên đầu. TOP (${totals.limit}) dừng ở ${last} ngay trước ${next}.`,
    scenes: stills.map(({ file }, step) => ({ step, file, alt: alt[step] })),
  };
  for (const [file, bytes] of Object.entries(images)) writeFileSync(join(folder, file), bytes);
  writeFileSync(join(folder, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Đã xuất ${folder}`);
} finally {
  if (dirname(resolve(scratch)) === resolve(tmpdir()) && basename(scratch).startsWith(`${id}-`)) {
    rmSync(scratch, { recursive: true, force: true });
  }
}
