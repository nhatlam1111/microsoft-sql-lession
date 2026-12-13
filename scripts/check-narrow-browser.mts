// Kiểm bố cục ở màn hẹp và giữ nguyên bố cục desktop. Chạy khi đã có dev server hoặc preview.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.LESSON_PREVIEW_URL || 'http://127.0.0.1:4322/microsoft-sql-lession';
const lesson = '/bai/3-3-having-loc-sau-khi-gop';
const pages = ['/', lesson, `${lesson}/bai-tap/1`, '/bai/3-7-self-join-quan-ly', '/bai/3-8-union-gop-danh-sach', '/gioi-thieu/', '/phu-luc/', '/phu-luc/pl-1-chi-tiet-kieu-du-lieu', '/luyen-sql/', '/luyen-sql/chon-hai-cot', '/khong-co-trang'];
const failures: string[] = [];
const check = async (label: string, run: () => void | Promise<void>) => {
  try { await run(); } catch (error) { failures.push(`${label}: ${(error as Error).message.split('\n')[0]}`); }
};

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
try {
  for (const width of [375, 390, 768, 959, 960, 1024, 1440]) {
    const phone = width < 700;
    const context = await browser.newContext({ viewport: { width, height: 812 }, isMobile: phone, hasTouch: phone });
    for (const path of pages) {
      const page = await context.newPage();
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
      const popup = page.locator('.rp-backdrop');
      if (await popup.waitFor({ timeout: 800 }).then(() => true, () => false)) await page.keyboard.press('Escape');
      const at = `${width}px ${path}`;

      await check(at, async () => {
        const size = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        assert.deepEqual(size, [width, width], `trang rộng ${size[0]}px, khung nhìn ${size[1]}px`);
      });

      await check(`${at} thanh trên`, async () => {
        const buttons = page.locator('.top-nav .top-btn');
        assert.equal(await buttons.count(), 6);
        await page.locator('.top-search').focus();
        for (let i = 0; i < 6; i++) {
          await page.keyboard.press('Tab');
          assert(await buttons.nth(i).evaluate(el => el === document.activeElement), `Tab không tới mục ${i + 1}`);
          const box = (await buttons.nth(i).boundingBox())!;
          const bar = (await page.locator('.topbar').boundingBox())!;
          assert(box.x >= -1 && box.x + box.width <= width + 1, `mục ${i + 1} nằm ngoài màn hình khi focus`);
          assert(box.y >= bar.y - 1 && box.y + box.height <= bar.y + bar.height + 1, `mục ${i + 1} tràn khỏi thanh trên`);
        }
        const height = Math.round((await page.locator('.topbar').boundingBox())!.height);
        assert.equal(height, width >= 960 ? 64 : 112, `thanh trên cao ${height}px`);
      });

      if (await page.locator('.lesson-layout').count()) {
        await check(`${at} bố cục bài`, async () => {
          const layout = await page.evaluate(() => {
            const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
            const side = box('.lesson-side'), main = box('.lesson-main'), rail = box('.lesson-rail');
            return { columns: getComputedStyle(document.querySelector('.lesson-layout')!).gridTemplateColumns, side: [side.top, side.height], main: [main.top, main.width], rail: rail.top };
          });
          if (width >= 960) assert.match(layout.columns, /^272px [\d.]+px 248px$/);
          else {
            assert.equal(Math.round(layout.main[1]), width, 'phần bài không dùng hết bề ngang');
            assert(layout.side[0] < layout.main[0] && layout.main[0] < layout.rail, 'thứ tự nhìn khác thứ tự DOM');
            assert(layout.side[1] <= 241, `mục lục khóa học cao ${layout.side[1]}px, đẩy bài xuống quá xa`);
          }
        });
      }
      if (width < 960 && await page.locator('.rf-card').count()) {
        await check(`${at} sơ đồ bước`, async () => {
          const cards = await page.locator('.rf').first().locator('.rf-card').evaluateAll(all => all.map(el => el.getBoundingClientRect().toJSON()));
          if (width <= 560 && !path.includes('union'))
            assert(cards.every((card, i) => i === 0 || card.top >= cards[i - 1].bottom), 'các bước chưa xếp một cột theo thứ tự');
          await page.locator('.rf-card').first().click();
          const drawer = page.locator('.rf-drawer:not([hidden])');
          await drawer.waitFor();
          await page.waitForTimeout(300);
          const box = (await drawer.boundingBox())!;
          assert(box.x >= -1 && box.x + box.width <= width + 1, `ngăn chi tiết rộng ${Math.round(box.width)}px, lệch khỏi màn hình`);
        });
      }
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error(`${failures.length} lỗi:\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('check-narrow: OK');
