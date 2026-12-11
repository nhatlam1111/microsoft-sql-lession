import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Page } from 'playwright';

const base = process.env.LESSON_PREVIEW_URL ?? 'http://127.0.0.1:4322/microsoft-sql-lession';
const evidence = process.env.VARIANT_ANIMATION_EVIDENCE_DIR ?? join('node_modules', '.cache', 'chapter-two-variants');
mkdirSync(evidence, { recursive: true });

const lessons = [
  { slug: '2-3-and-or-in-between-like', original: '2-3-conditions', variant: '2-3-exclusion', ends: ['NV030'], steps: 3 },
  { slug: '2-4-sap-xep-va-top', original: '2-4-order-top', variant: '2-4-top-with-ties', ends: ['NV040', 'NV044'], steps: 5 },
  { slug: '2-5-null-o-trong', original: '2-5-null', variant: '2-5-exclusion-null', ends: ['NV041', 'NV044'], steps: 3 },
];
const player = (id: string) => `.animated-flow[data-animation$="/${id}/animation.gif"]`;
const pressState = (page: Page, id: string, pressed: boolean) =>
  page.locator(player(id)).locator(`.af-play[aria-pressed="${pressed}"]`).waitFor();

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const { slug, original, variant, ends, steps } of lessons) {
    const url = `${base}/bai/${slug}/`;
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const errors: string[] = [];
    desktop.on('pageerror', error => errors.push(error.message));
    await desktop.goto(url);
    await desktop.locator('.rp-modal').getByRole('button', { name: 'Đóng', exact: true }).click();
    assert.equal(await desktop.locator('.animated-flow').count(), 2);
    for (const id of [original, variant]) {
      const root = desktop.locator(player(id));
      const button = root.locator('.af-play');
      const image = root.locator('.af-image');
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img: HTMLImageElement) => img.decode());
      assert((await image.getAttribute('src'))?.endsWith('/poster.png'));
      assert((await root.getByRole('link', { name: 'Tải GIF' }).getAttribute('href'))?.endsWith(`/${id}/animation.gif`));
      await button.press('Enter');
      await pressState(desktop, id, true);
      await pressState(desktop, id === variant ? original : variant, false);
      await image.evaluate((img: HTMLImageElement) => img.decode());
      assert((await image.getAttribute('src'))?.includes(`/${id}/animation.gif?play=`));
      if (id === variant) await root.screenshot({ path: join(evidence, `${id}-desktop.png`) });
      await button.press('Space');
      await pressState(desktop, id, false);
      assert((await image.getAttribute('src'))?.endsWith('/poster.png'));
    }
    assert.deepEqual(errors, []);
    await desktop.close();

    const narrow = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    for (const id of [original, variant]) {
      await narrow.goto(url);
      const root = narrow.locator(player(id));
      const image = root.locator('.af-image');
      const box = await image.boundingBox();
      const narrowShell = !!box && box.width >= 200 && box.x >= 0 && box.x + box.width <= 390;
      // Check the fallback in a narrow column if the existing lesson shell compresses the article.
      if (!narrowShell) {
        await root.evaluate(element => {
          const column = document.createElement('main');
          column.className = 'prose';
          column.style.cssText = 'width:100%;padding:12px;min-width:0';
          column.append(element);
          document.body.replaceChildren(column);
        });
      }
      assert.equal(await root.locator('.af-play').isVisible(), false);
      const poster = root.getByRole('link', { name: 'Xem kích thước gốc', exact: true });
      const href = await poster.getAttribute('href');
      assert(href && href.endsWith(`/${id}/poster.png`));
      assert((await narrow.request.get(new URL(href, url).href)).ok());
      await root.locator('.af-details summary').click();
      const result = root.locator('.af-step').last().getByRole('table', { name: /^Trích/ }).last();
      assert(await result.isVisible());
      if (id === variant) {
        assert.equal(await root.locator('.af-step').count(), steps);
        for (const key of ends) assert(await result.getByRole('cell', { name: key, exact: true }).isVisible());
        const still = root.locator('.af-step').last().getByRole('link', { name: /Xem kích thước gốc/ });
        const stillHref = await still.getAttribute('href');
        assert(stillHref && stillHref.includes(`/${id}/`));
        assert((await narrow.request.get(new URL(stillHref, url).href)).ok());
        await root.locator('.af-step').last().screenshot({ path: join(evidence, `${id}-narrow.png`) });
      }
      console.log(`${id}: keyboard, playback, reduced motion, HTML without JavaScript; 390 px ${narrowShell ? 'lesson' : 'isolated figure (existing shell too narrow)'}`);
    }
    await narrow.close();
  }
} finally {
  await browser.close();
}