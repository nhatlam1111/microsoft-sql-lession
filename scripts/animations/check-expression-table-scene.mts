import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { expressionTableStory, type ExpressionTableId } from './expression-table-story.mts';
import type { TableFlowStory } from './table-flow-story.mts';

type SceneWindow = {
  prepare(story: TableFlowStory): { width: number; height: number };
  draw(index: number, progress: number): void;
};

const fixtures = [
  { lesson: '2.7', id: '2-7-strings', dropped: ['NV003'], computed: ['CONCAT', 'LEN'],
    results: [['NV007', '007 - BÙI THANH SƠN', '13'], ['NV011', '011 - LÝ MINH KHOA', '12']] },
  { lesson: '2.8', id: '2-8-dates', dropped: ['HD2015-001', 'HD2023-003', 'HD2026-002'], computed: ['DATEDIFF'],
    results: [['HD2025-014', '10'], ['HD2026-004', '23'], ['HD2024-008', '24']] },
  { lesson: '2.9', id: '2-9-case', dropped: ['NV020'], computed: ['CASE'],
    results: [['NV003', 'Từ 3 năm trở lên'], ['NV025', 'Từ 1 đến dưới 3 năm'], ['NV045', 'Dưới 1 năm']] },
] satisfies { lesson: string; id: ExpressionTableId; dropped: string[]; computed: string[]; results: string[][] }[];

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(resolve('scripts/animations/order-top-scene.html')).href);
  for (const { lesson, id, dropped, computed, results } of fixtures) {
    const [unit] = loadLessonUnits(lesson, id);
    assert(unit?.kind === 'sql');
    const { query, steps } = unit;
    const story = expressionTableStory(id, query, steps);
    await page.setViewportSize(await page.evaluate(data => (window as unknown as SceneWindow).prepare(data), story));

    async function draw(index: number, progress: number) {
      const state = await page.evaluate(async ([index, progress]) => {
        (window as unknown as SceneWindow).draw(index, progress);
        await document.fonts.ready;
        const cards = document.querySelectorAll('.card');
        if (cards.length !== 1) throw new Error('Cần một bảng dữ liệu.');
        const header = cards[0].querySelector('.header')!;
        const { x, y } = header.getBoundingClientRect();
        const inside = (element: Element) => {
          const text = document.createRange();
          text.selectNodeContents(element);
          return text.getBoundingClientRect().right <= element.parentElement!.getBoundingClientRect().right + 0.5;
        };
        const cells = (element: Element) => [...element.querySelectorAll<HTMLElement>('.cell')].map(cell => {
          const value = cell.querySelector<HTMLElement>('.value')!;
          return {
            column: cell.dataset.column!, value: value.textContent!, width: cell.getBoundingClientRect().width,
            fits: inside(value), y: value.getBoundingClientRect().y,
            opacity: Number(getComputedStyle(value).opacity),
            decoration: getComputedStyle(value).textDecorationLine,
          };
        });
        const pre = document.querySelector('pre')!;
        const cue = document.querySelector('#cue')!;
        return {
          anchor: [x, y], headings: cells(header), sql: pre.textContent, highlight: pre.querySelector('mark')?.textContent,
          fits: pre.scrollWidth <= pre.clientWidth && cue.scrollHeight <= cue.clientHeight,
          rows: [...cards[0].querySelectorAll<HTMLElement>('[data-key]')].map(row => ({
            key: row.dataset.key!, y: row.getBoundingClientRect().y, height: row.getBoundingClientRect().height,
            opacity: Number(getComputedStyle(row).opacity), cells: cells(row),
          })),
        };
      }, [index, progress]);
      assert.equal(state.sql, query);
      assert(state.fits);
      return state;
    }

    const from = await draw(0, 1);
    const whereIndex = story.timings.findIndex(beat => beat.still?.step === 1);
    const where = await draw(whereIndex, 0.5);
    const filtered = await draw(whereIndex, 1);
    assert.deepEqual(where.anchor, from.anchor);
    assert.deepEqual(filtered.headings, from.headings);
    assert.deepEqual(filtered.rows.map(row => row.key), from.rows.map(row => row.key).filter(key => !dropped.includes(key)));
    for (const key of dropped) {
      const old = from.rows.find(row => row.key === key)!;
      const moving = where.rows.find(row => row.key === key)!;
      assert(moving.height > 0 && moving.height < old.height);
      assert(moving.opacity > 0 && moving.opacity < 1);
      assert(moving.cells.every(cell => cell.decoration === 'line-through'));
    }
    assert(where.rows.at(-1)!.y < from.rows.at(-1)!.y);
    if (id === '2-8-dates') {
      for (const [index, key] of [[1, 'HD2026-002'], [2, 'HD2023-003']] as const) {
        const view = await draw(index, 1);
        assert(view.rows.find(row => row.key === key)!.cells.every(cell => cell.decoration === 'line-through'));
      }
    }

    const opening = await draw(whereIndex + 1, 0);
    assert.deepEqual(opening.rows, filtered.rows.map(row => ({ ...row,
      cells: row.cells.map(cell => ({ ...cell, decoration: 'none' })) })));
    const selectIndex = story.timings.findIndex(beat => beat.still?.step === 2);
    const beforeProjection = selectIndex - (id === '2-8-dates' ? 0 : 1);
    const calculated = await draw(beforeProjection, 0);
    assert.deepEqual(calculated.anchor, from.anchor);
    assert.deepEqual(calculated.headings.map(cell => cell.column), [...from.headings.map(cell => cell.column), ...computed]);
    for (const [key, ...values] of results) {
      const row = calculated.rows.find(row => row.key === key)!;
      assert.equal(row.y, filtered.rows.find(row => row.key === key)!.y);
      assert.deepEqual(row.cells.filter(cell => computed.includes(cell.column)).map(cell => cell.value), values);
    }
    for (let i = whereIndex + 2; i < beforeProjection; i++) {
      const beat = story.timings[i];
      if (!beat.to) continue;
      const rising = await draw(i, 0.8);
      const previous = await draw(i, 0);
      const before = previous.rows.find(row => row.key === beat.marked?.[0])!;
      const after = rising.rows.find(row => row.key === before.key)!;
      const appeared = after.cells.filter((cell, j) => cell.value && !before.cells[j].value);
      assert.equal(appeared.length, 1);
      assert(appeared[0].opacity > 0.5 && appeared[0].opacity < 1 && appeared[0].fits);
      assert.equal(after.y, before.y);
      if (id === '2-9-case') {
        const branch = { NV003: 'WHEN DATEADD(year, 3', NV025: 'WHEN DATEADD(year, 1', NV045: 'ELSE' }[before.key];
        assert(branch && rising.highlight?.startsWith(branch));
      }
    }
    if (id !== '2-8-dates') {
      const projecting = await draw(beforeProjection, 0.5);
      for (const column of calculated.headings) {
        if (!story.timings[beforeProjection].to!.columns.includes(column.column)) {
          const narrowing = projecting.headings.find(cell => cell.column === column.column)!;
          assert(narrowing.width > 0 && narrowing.width < column.width);
        }
      }
    }

    const selected = await draw(selectIndex, 1);
    assert.deepEqual(selected.headings.map(cell => cell.value), steps[2].columns);
    const moving = story.timings.findIndex(beat => beat.sorted);
    const sortBeat = story.timings[moving];
    const beforeSort = await draw(moving, 0);
    const duringSort = await draw(moving, 0.5);
    const movingBefore = beforeSort.rows.find(row => row.key === sortBeat.movingKey)!;
    const movingDuring = duringSort.rows.find(row => row.key === sortBeat.movingKey)!;
    const shift = movingDuring.y - movingBefore.y;
    assert.notEqual(shift, 0);
    assert(movingDuring.cells.every((cell, i) => cell.value === movingBefore.cells[i].value && cell.y - movingBefore.cells[i].y === shift));
    const final = await draw(story.timings.length - 1, 1);
    assert.deepEqual(final.anchor, from.anchor);
    assert.deepEqual(final.rows.map(row => [row.key, ...row.cells.filter(cell => computed.includes(cell.column)).map(cell => cell.value)]), results);
    assert([...final.headings, ...final.rows.flatMap(row => row.cells)].every(cell => cell.fits));
    console.log(`${lesson} · Lọc, tính theo dòng, đổi tiêu đề và sắp xếp trên cùng bảng.`);
  }
} finally {
  await browser.close();
}
