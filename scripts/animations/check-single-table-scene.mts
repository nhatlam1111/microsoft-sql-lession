import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';

const fixtures = [
  { lesson: '2.2', scene: 'where', rejected: ['NV001'], kept: ['NV002', 'NV003', 'NV020'],
    projected: ['MaNV', 'HoTen', 'MaPB', 'TrangThai'] },
  { lesson: '2.1', scene: 'select', kept: ['NV001', 'NV002', 'NV003', 'NV033'],
    projected: ['MaNV', 'HoTen', 'NgayVaoLam'] },
  { lesson: '2.3', scene: 'conditions', rejected: ['NV002', 'NV030'], kept: ['NV003', 'NV043'],
    projected: ['MaNV', 'HoTen', 'MaPB', 'NgayVaoLam'] },
] as const;

const requested = process.argv[2];
const selected = fixtures.filter(({ lesson }) => !requested || requested === lesson);
assert(selected.length, `Không có cảnh một bảng cho bài ${requested}`);
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const fixture of selected) {
    const [unit] = loadLessonUnits(fixture.lesson);
    assert(unit?.kind === 'sql');
    const result = unit.steps.at(-1)!;
    await page.goto(pathToFileURL(resolve(`scripts/animations/${fixture.scene}-scene.html`)).href);
    const { width, height, scenes } = await page.evaluate(data => (window as any).prepare(data), unit);
    await page.setViewportSize({ width, height });
    async function draw(state: string, progress: number) {
      const scene = scenes.findIndex((beat: { state: string }) => beat.state === state);
      assert(scene >= 0, `${fixture.lesson}: thiếu trạng thái ${state}`);
      return page.evaluate(async ([scene, progress]) => {
        (window as any).draw(scene, progress);
        await document.fonts.ready;
        if (document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight) {
          throw new Error(`Cảnh ${scene} tràn khung ${innerWidth} × ${innerHeight}.`);
        }
        const table = document.querySelectorAll('.grid');
        if (table.length !== 1) throw new Error(`Cần một bảng dữ liệu trong cảnh ${scene}, thấy ${table.length}.`);
        const header = table[0].querySelector('.header')!;
        const box = (el: Element) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return { x, y, width, height };
        };
        return {
          header: box(header),
          headings: [...header.querySelectorAll('.value')].map(el => el.textContent),
          extra: header.querySelector('[data-column="GioiTinh"]')?.getBoundingClientRect().width ?? 0,
          rows: [...table[0].querySelectorAll<HTMLElement>('[data-key]')].map(el => ({
            key: el.dataset.key, ...box(el), classes: el.className, opacity: Number(getComputedStyle(el).opacity),
            values: [...el.querySelectorAll('.value')].map(cell => cell.textContent),
          })),
        };
      }, [scene, progress]);
    }

    const source = await draw('from', 0);
    const projectStart = await draw('project', 0);
    if ('rejected' in fixture) {
      const marked = await draw('mark', 0);
      const middle = await draw('collapse', 0.5);
      const settled = await draw('collapse', 1);
      assert.deepEqual(marked.rows.filter(row => row.classes.includes('rejected')).map(row => row.key), fixture.rejected);
      assert.deepEqual(marked.rows.filter(row => row.classes.includes('kept')).map(row => row.key), fixture.kept);
      for (const key of fixture.rejected) {
        const before = marked.rows.find(row => row.key === key)!;
        const during = middle.rows.find(row => row.key === key)!;
        assert(during.height > 0 && during.height < before.height && during.opacity < 1);
      }
      for (const key of fixture.kept) {
        const before = marked.rows.find(row => row.key === key)!;
        const during = middle.rows.find(row => row.key === key)!;
        assert.equal(during.x, before.x);
        assert(during.y < before.y);
      }
      assert.deepEqual([source.header, middle.header, settled.header], [marked.header, marked.header, marked.header]);
      assert.deepEqual(settled, projectStart);
    } else {
      assert.deepEqual(source, projectStart);
    }

    const projecting = await draw('project', 0.5);
    const projected = await draw('project', 1);
    const aliased = await draw('alias', 1);
    assert(projecting.extra > 0 && projecting.extra < projectStart.extra);
    assert.equal(projected.extra, 0);
    assert.deepEqual(projected.headings, fixture.projected);
    assert.deepEqual(aliased.headings, result.columns);
    assert.deepEqual(aliased.rows.map(row => row.key), fixture.kept);
    assert.deepEqual(aliased.rows.map(row => row.values), result.rows);
    assert.deepEqual(aliased.rows.map(row => row.y), projectStart.rows.map(row => row.y));
    assert.equal(aliased.header.x, source.header.x);
    assert.equal(aliased.header.y, source.header.y);
    console.log(`${fixture.lesson} · Kiểm bảng nguồn, khung chuyển động và kết quả khớp MDX.`);
  }
} finally {
  await browser.close();
}
