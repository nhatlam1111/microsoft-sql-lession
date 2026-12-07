import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { orderTopStory } from './order-top-story.mts';
import { tableFlowStory, type TableFlowStory } from './table-flow-story.mts';

const [unit] = loadLessonUnits('2.4');
assert(unit?.kind === 'sql');
const order = orderTopStory(unit.query, unit.steps);
const [nullUnit] = loadLessonUnits('2.5');
const [distinctUnit] = loadLessonUnits('2.6');
assert(nullUnit?.kind === 'sql' && distinctUnit?.kind === 'sql');
const nullStory = tableFlowStory('2-5-null', nullUnit.query, nullUnit.steps);
const distinctStory = tableFlowStory('2-6-distinct', distinctUnit.query, distinctUnit.steps);
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });

async function prepare(page: Page, story: TableFlowStory) {
  const { width, height } = await page.evaluate(data => (window as any).prepare(data), story);
  await page.setViewportSize({ width, height });
}

async function draw(page: Page, index: number, progress: number) {
  return page.evaluate(async ([index, progress]) => {
    await (window as any).draw(index, progress);
    await document.fonts.ready;
    if (document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth) {
      throw new Error(`Cảnh ${index} tràn khung.`);
    }
    const cards = [...document.querySelectorAll('.card')].filter(card => getComputedStyle(card).visibility === 'visible');
    if (cards.length !== 1) throw new Error(`Cần một bảng dữ liệu, thấy ${cards.length}.`);
    const header = cards[0].querySelector('.header')!.getBoundingClientRect();
    return {
      anchor: [header.x, header.y],
      scope: document.querySelector('#scope')!.textContent,
      rows: [...cards[0].querySelectorAll<HTMLElement>('[data-key]')].map(row => {
        const { x, y, height } = row.getBoundingClientRect();
        return { key: row.dataset.key, values: [...row.querySelectorAll('.value')].map(cell => cell.textContent), x, y, height };
      }),
    };
  }, [index, progress]);
}

try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(resolve('scripts/animations/order-top-scene.html')).href);
  await prepare(page, order);
  const from = await draw(page, 0, 0);
  const where = await draw(page, 2, 0.5);
  const rejected = where.rows.find(row => row.key === 'NV020')!;
  assert(rejected.height > 0 && rejected.height < from.rows.find(row => row.key === 'NV020')!.height);
  assert(where.rows.find(row => row.key === 'NV040')!.y < from.rows.find(row => row.key === 'NV040')!.y);
  const tieIndex = order.timings.findIndex(beat => beat.focus === 'MaNV ASC');
  const hypothetical = await draw(page, tieIndex, 1);
  const actual = await draw(page, tieIndex + 1, 1);
  assert.deepEqual(hypothetical.rows.slice(-2).map(row => [row.key, row.values[3]]), [['NV040', '2025-08-04'], ['NV044', '2025-08-04']]);
  assert.deepEqual(actual.rows.slice(-2).map(row => [row.key, row.values[3]]), [['NV044', '2025-08-04'], ['NV040', '2025-05-05']]);
  const final = await draw(page, order.timings.length - 1, 1);
  assert.deepEqual(where.anchor, from.anchor);
  assert.deepEqual(final.anchor, from.anchor);
  assert.deepEqual(final.rows.map(row => row.values), order.result);
  assert.equal(final.rows.at(-1)?.key, 'NV044');
  console.log('2.4 · Bảng lọc tại chỗ và TOP giữ đúng năm dòng ngày thật.');

  await prepare(page, nullStory);
  const beforeCompute = await draw(page, 3, 1);
  const firstComputed = await draw(page, 4, 1);
  const secondComputed = await draw(page, 5, 1);
  const named = await draw(page, 7, 1);
  assert.deepEqual(beforeCompute.rows.map(row => row.values.at(-1)), ['', '']);
  assert.deepEqual(firstComputed.rows.map(row => [row.values[2], row.values.at(-1)]), [['NULL', '(chưa có)'], ['loi.pv@hrmdemo.vn', '']]);
  assert.deepEqual(secondComputed.rows.map(row => row.values.at(-1)), ['(chưa có)', 'loi.pv@hrmdemo.vn']);
  assert.match(secondComputed.scope!, /5\/12 cột nguồn \+ 1 cột tính/);
  assert.deepEqual(named.rows.map(row => row.values.length), [3, 3]);
  assert.deepEqual(firstComputed.rows.map(row => row.y), named.rows.map(row => row.y));
  assert.deepEqual((await draw(page, 8, 1)).rows.map(row => row.key), ['NV008', 'NV044']);
  const probe = { ...nullStory.timings[0], state: { columns: ['MaNV', 'HoTen', 'Email', 'MaPB'], keys: ['Kiểu'],
    rows: [[null, '', 0, { pending: true as const }]], total: 1, totalColumns: 4 } };
  await prepare(page, { ...nullStory, timings: [probe] });
  assert.deepEqual((await draw(page, 0, 0)).rows[0].values, ['NULL', "''", '0', '']);
  console.log('2.5 · Kết quả COALESCE xuất hiện trên đúng dòng, phân biệt NULL, chuỗi rỗng, 0 và ô kết quả đang chờ.');

  await prepare(page, distinctStory);
  const pairs = await draw(page, 1, 1);
  const paired = await draw(page, 2, 1);
  const together = paired.rows.filter(row => row.values.join() === 'KD,CV');
  assert.deepEqual(together.map(row => row.key), ['NV003', 'NV013']);
  assert.equal(together[1].y, together[0].y + together[0].height);
  const shrinking = (await draw(page, 3, 0.5)).rows.find(row => row.key === 'NV013')!;
  assert(shrinking.height > 0 && shrinking.height < together[1].height);
  const unique = await draw(page, 3, 1);
  assert.deepEqual(unique.rows.filter(row => row.values[0] === 'KD').map(row => row.values[1]), ['CVC', 'CV']);
  assert.match(unique.scope!, /4\/19 dòng/);
  assert.deepEqual(pairs.anchor, unique.anchor);
  assert.deepEqual((await draw(page, distinctStory.timings.length - 1, 1)).rows.map(row => row.values),
    [['BGD', 'GD'], ['KD', 'CV'], ['KD', 'CVC'], ['KT', 'CV']]);
  console.log('2.6 · DISTINCT thu đúng một bản sao của cặp đầy đủ, giữ KD / CVC và sắp xếp phần trích.');
} finally {
  await browser.close();
}
