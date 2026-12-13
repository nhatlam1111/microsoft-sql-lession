// Checks that every slide of a deck fits the 1280×720 stage, in the question and the answer state,
// and that practice questions show their SQL before the answer. Run against a dev or preview server:
//   PRESENTATION_URL=http://localhost:4325/microsoft-sql-lession node scripts/check-presentation-fit.mts
import { chromium, type Page } from 'playwright';

const base = process.env.PRESENTATION_URL || 'http://localhost:4325/microsoft-sql-lession';
const deck = process.env.DECK || 'co-ban';
const url = `${base}/bai-giang/${deck}/`;
const failures: string[] = [];
const rows: string[] = [];

type State = { height: string; width: string; fits: boolean; sql: boolean; result: boolean; assumption: boolean | null };

async function measure(page: Page, target: string): Promise<State> {
  return page.evaluate(id => {
    const visible = (el: Element | null | undefined) => !!el && (el as HTMLElement).getClientRects().length > 0
      && getComputedStyle(el).visibility !== 'hidden';
    const element = document.getElementById(id)!;
    const section = element.closest<HTMLElement>('section[data-slide]')!;
    // A slide id stands for its first practice variant; an alias is its own variant.
    const variants = [...section.querySelectorAll('.practice .variants > :not(script, style)')];
    const scope = element !== section ? element : variants.find(visible) ?? section;
    const assumption = scope.querySelector('.assumption');
    return {
      height: `${section.scrollHeight}/${section.clientHeight}`,
      width: `${section.scrollWidth}/${section.clientWidth}`,
      fits: section.scrollHeight <= section.clientHeight + 1 && section.scrollWidth <= section.clientWidth + 1,
      sql: [...scope.querySelectorAll('.sql-code')].some(visible),
      result: [...scope.querySelectorAll('.result')].some(visible),
      assumption: assumption ? visible(assumption) : null,
    };
  }, target);
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.locator('.presentation-workspace.is-enhanced').waitFor();
  const targets = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('section[data-slide]')].flatMap(section => {
    const variants = [...section.querySelectorAll<HTMLElement>('.practice .variants > :not(script, style)')];
    if (!variants.length) return [{ id: section.id, practice: false }];
    return variants.map(variant => ({ id: variant.id || section.id, practice: true }));
  }));

  for (const { id, practice } of targets) {
    await page.goto(`${url}?slide=${id}`);
    await page.locator('.presentation-workspace.is-enhanced').waitFor();
    await page.waitForTimeout(200);
    const question = await measure(page, id);
    const states: [string, State][] = [['đề', question]];
    if (practice) {
      if (!question.sql) failures.push(`${id}: chưa thấy SQL ở trạng thái đề`);
      if (question.result) failures.push(`${id}: lộ đáp án ở trạng thái đề`);
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(300);
      const answer = await measure(page, id);
      if (!answer.result) failures.push(`${id}: không thấy đáp án sau khi mở lời giải`);
      states.push(['lời giải', answer]);
    }
    for (const [name, state] of states) {
      if (!state.fits) failures.push(`${id} (${name}): tràn khung ${state.height} · ${state.width}`);
      if (state.assumption === false) failures.push(`${id} (${name}): giả định bị ẩn`);
      rows.push(`${id.padEnd(16)} ${name.padEnd(9)} cao ${state.height.padEnd(9)} rộng ${state.width}`);
    }
  }

  // Without JavaScript the deck reads top to bottom and answers stay inside <details>.
  const plain = await browser.newPage({ viewport: { width: 1600, height: 1000 }, javaScriptEnabled: false });
  await plain.goto(url);
  const noScript = await plain.evaluate(() => [...document.querySelectorAll<HTMLElement>('.practice')].map(practice => {
    const first = practice.querySelector('.variants > :not(script, style)')!;
    const visible = (el: Element | null) => !!el && (el as HTMLElement).getClientRects().length > 0;
    return {
      slide: practice.closest('section')!.id,
      details: !!practice.querySelector(':scope > details[data-answer]'),
      sql: visible(first.querySelector('.sql-code')),
      question: visible(first.querySelector('.task, .projection-question')),
      result: visible(first.querySelector('.result')),
    };
  }));
  for (const item of noScript) {
    if (!item.details || !item.sql || !item.question || item.result) failures.push(`${item.slide} (không JS): ${JSON.stringify(item)}`);
  }
  rows.push(`không JS: ${noScript.length} slide thực hành, đều có SQL và câu hỏi, đáp án nằm trong details`);
  for (const error of errors) failures.push(`pageerror: ${error}`);
} finally {
  await browser.close();
}

console.log(rows.join('\n'));
if (failures.length) {
  console.error(`\n${failures.length} lỗi:\n${failures.join('\n')}`);
  process.exit(1);
}
console.log(`\nĐạt: ${rows.length - 1} trạng thái vừa khung 1280×720.`);
