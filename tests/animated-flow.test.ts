import { runInNewContext } from 'node:vm';
import { it, expect } from 'vitest';
import { experimental_AstroContainer } from 'astro/container';
import AnimatedFlow from '../src/components/lesson/AnimatedFlow.astro';
import { readAnimation } from '../src/lib/animation-assets';
import { lessonBlocks } from './helpers/lesson-blocks';
import { seedRows } from './helpers/hrm-seed';
import { selectStory } from '../scripts/animations/select-story';
import { moveBatches, storyboard } from '../scripts/animations/storyboard.mts';
import { orderTopStory } from '../scripts/animations/order-top-story.mts';
import aggregateStory from '../scripts/animations/level-three/3-1-aggregate.mts';
import groupByStory from '../scripts/animations/level-three/3-2-group-by.mts';
import havingStory from '../scripts/animations/level-three/3-3-having.mts';
import innerJoinStory from '../scripts/animations/level-three/3-4-inner-join.mts';
import leftJoinStory from '../scripts/animations/level-three/3-5-left-join.mts';
import multiJoinStory from '../scripts/animations/level-three/3-6-multi-join.mts';
import { readLessonFiles } from './helpers/lessons';
import { mkdirSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const lesson = lessonBlocks('2-1-chon-cot-dat-ten-cot');

it.each([
  ['2-5-null-o-trong', '2-5-null', [2, 1, 1]],
  ['2-6-distinct-bo-dong-trung', '2-6-distinct', [2]],
  ['2-7-ham-chuoi-tieng-viet', '2-7-strings', [1, 1, 1, 1, 1]],
  ['2-8-ham-ngay-tham-nien', '2-8-dates', [2, 1, 1]],
  ['2-9-case-when-ham-if', '2-9-case', [1, 1, 1, 1]],
] as const)('%s groups only copied SELECT columns into one transfer', (slug, id, sizes) => {
  const { query, steps } = lessonBlocks(slug);
  const scenes = storyboard(id, query, steps);
  const select = scenes.find(scene => scene.clause === 'SELECT')!;
  const batches = moveBatches(select);
  expect(batches.map(batch => batch.length)).toEqual(sizes);
  expect(batches.flat()).toEqual(select.moves);
  for (const scene of scenes.filter(scene => scene !== select)) {
    expect(moveBatches(scene)).toEqual(scene.moves.map(move => [move]));
  }
});

it.each([
  ['3-4-inner-join-vlookup', innerJoinStory, [0, 1, 2, 3]],
  ['3-5-left-join', leftJoinStory, [0, 1, 3, 4]],
  ['3-6-ket-nhieu-bang', multiJoinStory, [0, 1, 2, 3, 5]],
] as const)('%s transfers its selected columns together in output order', (slug, build, sourceIndexes) => {
  const data = lessonBlocks(slug);
  const index = data.steps.findIndex(step => step.clause === 'SELECT');
  const story = build(data);
  const scenes = story.scenes.filter(scene => scene.step === index);
  expect(scenes).toHaveLength(1);
  const [scene] = scenes;
  expect(scene.moves).toEqual(sourceIndexes.map((column, i) => ({
    from: ['left', 0, 'all', column], to: ['right', 0, 'all', i],
  })));
  expect(scene.right[0].columns).toEqual(data.steps[index].columns);
  expect(scene.right[0].rows).toEqual(scene.left[0].rows.map(row => sourceIndexes.map(column => row[column])));
  for (const row of scene.right[0].rows) expect(data.steps[index].rows).toContainEqual(row);
  if (slug === '3-6-ket-nhieu-bang') {
    const joined = story.scenes.findLast(item => item.step === index - 1)!;
    expect(joined.right[0].columns).toEqual(scene.left[0].columns);
    expect(joined.right[0].rows).toEqual(scene.left[0].rows);
    const contract = story.scenes.findLast(item => item.step === index - 2)!;
    expect(contract.right[0].columns).toEqual(['MaNV', 'HoTen', 'MaHD', 'LoaiHD']);
    expect(joined.left[0]).toEqual(contract.right[0]);
    expect(joined.right[0].rows[0].slice(0, 4)).toEqual(contract.right[0].rows[0]);
  }
});

it('3.3 transfers both headers and changes the count alias after the transfer', () => {
  const data = lessonBlocks('3-3-having-loc-sau-khi-gop');
  const index = data.steps.findIndex(step => step.clause === 'SELECT');
  const scenes = havingStory(data).scenes.filter(scene => scene.step === index);
  expect(scenes).toHaveLength(2);
  const [transfer, alias] = scenes;
  expect(transfer.moves).toEqual([0, 1].map(column => ({
    from: ['left', 0, 'all', column], to: ['right', 0, 'all', column],
  })));
  expect(transfer.right[0].columns).toEqual(transfer.left[0].columns);
  expect(alias.focus).toBe('AS [SoHoSo]');
  expect(alias.right[0].columns).toEqual(data.steps[index].columns);
  expect(alias.right[0].rows).toEqual(transfer.right[0].rows);
});

it('keeps the nine inputs and prior results visible when drawing each aggregate', () => {
  const lesson = lessonBlocks('3-1-count-sum-avg');
  const inputs = lesson.steps[1].rows.map(([id, , days]) => [id, days]);
  const results = lesson.steps[2];
  const scenes = aggregateStory(lesson).scenes.filter(scene => scene.step === 2);
  for (const scene of scenes) {
    expect(scene.left[0].columns).toEqual(['MaDon', 'CASE cho COUNT', 'SoNgay', 'CASE cho SUM']);
    expect(scene.left[0].rows.map(row => [row[0], row[2]])).toEqual(inputs);
    expect(scene.right[0].rows.map(row => row[0])).toEqual(results.columns);
  }
  const operations = scenes.filter(scene => scene.aggregates?.length);
  expect(operations.map(scene => scene.aggregates![0].keyword)).toEqual(['COUNT(*)', 'SUM', 'AVG', 'MIN', 'MAX', 'COUNT', 'SUM']);
  operations.forEach((scene, index) => {
    const column = [undefined, 2, 2, 2, 2, 1, 3][index];
    expect(scene.aggregates![0].from).toEqual(inputs.map((_, row) =>
      column === undefined ? ['left', 0, row] : ['left', 0, row, column]));
    expect(scene.aggregates![0].to).toEqual(['right', 0, index, 1]);
    expect(scene.right[0].rows.slice(0, index + 1).map(row => row[1])).toEqual(results.rows[0].slice(0, index + 1));
  });
  expect(operations[5].left[0].rows.map(row => row[1])).toEqual(inputs.map(([, days]) => Number(days) >= 2 ? 1 : null));
  expect(operations[6].left[0].rows.map(row => row[3])).toEqual(inputs.map(([, days]) => Number(days) >= 2 ? days : '0.0'));
  const copies = scenes.flatMap(scene => scene.moves ?? []);
  expect(copies).toHaveLength(4);
  for (const { from, to } of copies) expect(Math.abs(Number(to[3]) - Number(from[3]))).toBe(1);
});

it.each([
  { slug: '3-1-count-sum-avg', build: aggregateStory, rejectedIds: ['DP010', 'DP018', 'DP008'] },
  { slug: '3-2-group-by-pivottable', build: groupByStory, rejectedIds: ['NV020'] },
  { slug: '3-3-having-loc-sau-khi-gop', build: havingStory, rejectedIds: ['NV020'] },
])('$slug marks the entire WHERE excerpt, then transfers all passing rows together', ({ slug, build, rejectedIds }) => {
  const scenes = build(lessonBlocks(slug)).scenes.filter(scene => scene.step === 1);
  expect(scenes).toHaveLength(2);
  const [verdict, transfer] = scenes;
  expect(verdict.moves).toBeUndefined();
  const source = verdict.left[0];
  const rejected = (row: unknown[]) => rejectedIds.includes(String(row[0]));
  const passing = source.rows.flatMap((row, i) => rejected(row) ? [] : [['left', 0, i]]);
  expect(source.rows.filter(rejected).map(row => row[0]).sort()).toEqual([...rejectedIds].sort());
  expect(verdict.accepted).toEqual(passing);
  expect(verdict.rejected).toEqual(source.rows.flatMap((row, i) => rejected(row) ? [['left', 0, i]] : []));
  expect(transfer.left).toEqual(verdict.left);
  expect(transfer.moves?.map(move => move.from)).toEqual(passing);
  expect(transfer.moves?.map(move => move.to)).toEqual(passing.map((_, i) => ['right', 0, i]));
  expect(transfer.right[0].columns).toEqual(source.columns);
  expect(transfer.right[0].rows).toEqual(source.rows.filter(row => !rejected(row)));
});

it.each([
  { slug: '3-2-group-by-pivottable', build: groupByStory, shown: ['BGD', 'NS'] },
  { slug: '3-3-having-loc-sau-khi-gop', build: havingStory, shown: ['KD', 'IT'] },
])('$slug draws each COUNT(*) from exactly the active members of that group', ({ slug, build, shown }) => {
  const lesson = lessonBlocks(slug);
  const scenes = build(lesson).scenes;
  const employees = seedRows('NhanVien').filter(row => row.TrangThai === 'Đang làm');
  const counts = scenes.filter(scene => scene.aggregates?.some(op => op.keyword === 'COUNT(*)'));
  expect(counts).toHaveLength(1);
  const [scene] = counts;
  const table = scene.left[0];
  expect(table.mergeColumn).toBe(0);
  expect(table.columns[0]).toBe('MaPB');
  expect(table.title).toBe('Hai nhóm sau GROUP BY');
  const passing = scenes.filter(item => item.step === 1).at(-1)!.right[0];
  const grouping = scenes.find(item => item.step === 2 && item.moves)!;
  expect(grouping.left[0]).toEqual(passing);
  expect(grouping.right[0]).toEqual(table);
  expect(grouping.aggregates).toBeUndefined();
  expect(grouping.moves).toHaveLength(passing.rows.length);
  for (const [i, { from, to }] of grouping.moves!.entries()) {
    expect(from).toEqual(['left', 0, i, 0]);
    expect(to[3]).toBe(1);
    expect(table.rows[Number(to[2])]).toEqual([passing.rows[i][1], passing.rows[i][0]]);
  }
  expect(new Set(grouping.moves!.map(move => move.to[2])).size).toBe(passing.rows.length);
  expect(scene.aggregates).toHaveLength(shown.length);
  expect(scene.reveal).toEqual(scene.right[0].rows.map((_, i) => ['right', 0, i, 1]));
  for (const [index, { from, to, keyword }] of scene.aggregates!.entries()) {
    expect(keyword).toBe('COUNT(*)');
    const group = shown[index];
    expect(from.every(ref => ref[0] === 'left' && ref[1] === 0)).toBe(true);
    expect(to[0]).toBe('right');
    expect(to[3]).toBe(1);
    const rows = [...new Set(from.map(ref => ref[2]))].map(row => table.rows[Number(row)]);
    const ids = rows.map(row => row[table.columns.indexOf('MaNV')]);
    expect(ids.sort()).toEqual(employees.filter(row => row.MaPB === group).map(row => row.MaNV).sort());
    expect(scene.right[to[1]].rows[Number(to[2])]).toEqual([group, ids.length]);
  }
  expect(scenes.at(-1)!.right[0].rows).toEqual(lesson.steps.at(-1)!.rows);
});

it('lessons 3.1–3.6 have a current GIF and a still for every logical step', () => {
  const lessons = readLessonFiles().filter(lesson => /^3-[1-6]-/.test(lesson.slug));
  expect(lessons).toHaveLength(6);
  for (const { slug } of lessons) {
    const { body, query, steps } = lessonBlocks(slug);
    const id = body.match(/<AnimatedFlow\b[^]*?\banimation="(3-[1-6]-[^"\s]+)"/)?.[1];
    expect(id, slug).toBeTruthy();
    const manifest = readAnimation(id!, query, steps);
    const gif = readFileSync(`public/lesson-animations/${id}/animation.gif`);
    expect([manifest.width, manifest.height], slug).toEqual([gif.readUInt16LE(6), gif.readUInt16LE(8)]);
    expect([...new Set(manifest.scenes.map(scene => scene.step))], slug).toEqual(steps.map((_, i) => i));
  }
});

it('lesson 3.1 keeps still pictures of AVG, the NULL-skipping COUNT and the final SUM', () => {
  const { query, steps } = lessonBlocks('3-1-count-sum-avg');
  const stills = readAnimation('3-1-aggregate', query, steps).scenes.filter(scene => scene.step === 2);
  expect(stills.map(scene => scene.alt)).toEqual(['AVG tính', 'COUNT bỏ', 'SUM cộng'].map(text => expect.stringContaining(text)));
});

it('lesson 3.2 does not call the table sorted until the last row has moved', () => {
  const scenes = groupByStory(lessonBlocks('3-2-group-by-pivottable')).scenes.filter(scene => scene.step === 4);
  const moving = scenes.slice(0, -1);
  expect(moving.length).toBeGreaterThan(0);
  expect(moving.map(scene => scene.right[0].title)).toEqual(moving.map(() => 'Đang sắp xếp'));
  expect(scenes.at(-1)!.right[0].title).toBe('Báo cáo đã sắp xếp');
});

it('lesson 3.3 states the boundary on the picture and labels HAVING checks as groups', async () => {
  const lesson = lessonBlocks('3-3-having-loc-sau-khi-gop');
  const having = havingStory(lesson).scenes.filter(scene => scene.step === 3);
  for (const scene of having) expect(scene.note).toContain('10 > 10');
  const container = await experimental_AstroContainer.create();
  const html = await container.renderToString(AnimatedFlow, { props: { query: lesson.query, steps: lesson.steps, animation: '3-3-having' } });
  const section = (label: string) => html.split(`aria-label="${label}"`)[1].split('</section>')[0];
  expect(section('Bước 4: HAVING')).toMatch(/<th scope="col"[^>]*>Nhóm<\/th>/);
  expect(section('Bước 4: HAVING')).toMatch(/<th scope="row"[^>]*>Cả 6 nhóm<\/th>/);
  expect(section('Bước 2: WHERE')).toMatch(/<th scope="col"[^>]*>Hồ sơ<\/th>/);
});

it('all nine animations carry the preceding result into the next step and ship with fresh images', () => {
  const lessons = readLessonFiles().filter(lesson => /^2-[1-9]-/.test(lesson.slug));
  expect(lessons).toHaveLength(9);
  for (const { slug } of lessons) {
    const { body, query, steps } = lessonBlocks(slug);
    const id = body.match(/animation="(2-[1-9]-[^"\s]+)"/)![1];
    const image = readAnimation(id, query, steps);
    const gif = readFileSync(`public/lesson-animations/${id}/animation.gif`);
    expect([image.width, image.height]).toEqual([gif.readUInt16LE(6), gif.readUInt16LE(8)]);
    expect(image.width).toBe(1080);
    expect([...new Set(image.scenes.map(scene => scene.step))]).toEqual(steps.map((_, step) => step));
    if (id === '2-4-order-top') continue; // Its dedicated scene is verified below.
    const scenes = storyboard(id, query, steps);
    for (const [i, scene] of scenes.entries()) {
      if (i === 0) continue;
      const previous = scenes[i - 1];
      const output = previous.right ?? previous.left;
      expect(scene.left).toEqual({ ...output, columns: previous.aliases ?? output.columns });
    }
    const where = scenes.find(scene => scene.clause === 'WHERE');
    if (where) expect(where.moves.filter(move => move.to).length).toBe(where.right!.rows.length);
    const order = scenes.find(scene => scene.clause === 'ORDER BY');
    if (order) {
      expect(order.sortKeys?.length).toBeGreaterThan(0);
      const rows = [...order.left.rows];
      for (const move of order.moves) {
        if (!('row' in move.from) || !move.to || !('row' in move.to)) throw new Error('ORDER BY cần hai vị trí dòng');
        rows.splice(move.to.row, 0, ...rows.splice(move.from.row, 1));
      }
      expect(rows).toEqual(order.right!.rows);
    }
  }
});
it('carries the same lesson 2.4 sample through filter, projection, sort and TOP', () => {
  const { query, steps } = lessonBlocks('2-4-sap-xep-va-top');
  const story = orderTopStory(query, steps);
  expect(story.excludedKey).toBe('NV020');
  expect(story.eligible).toEqual(story.source.filter(row => row.at(-1) === 'Đang làm'));
  expect(story.moves[0].before).toEqual(story.eligible.map(row => row.slice(0, -1)));
  expect(story.moves.at(-1)?.after).toEqual(steps[3].rows.slice(0, 6));
  expect(story.tie).toEqual([['NV044', '2025-08-04'], ['NV040', '2025-08-04']]);
  expect(story.result).toEqual(story.ranked.slice(0, 5));
  expect(story.result.at(-1)?.[0]).toBe('NV044');
  expect(story.ranked[5][0]).toBe('NV040');
});
it('the storyboard rejects unsupported semantics even when query and steps change together', () => {
  expect(selectStory(lesson.query, lesson.steps).names).toEqual(['MaNV', 'HoTen', 'NgayVaoLam']);
  const filteredQuery = lesson.query.replace('FROM NhanVien;', "FROM NhanVien WHERE MaNV = 'NV001';");
  const filtered = structuredClone(lesson.steps);
  filtered[1].sql = filteredQuery;
  expect(() => selectStory(filteredQuery, filtered)).toThrow('Kịch bản bài 2.1 cần cập nhật');
  const moved = structuredClone(lesson.steps);
  moved[0].focus = 'FROM NhanVienKhac';
  moved[0].sql = 'SELECT * FROM NhanVienKhac;';
  const movedQuery = lesson.query.replace('FROM NhanVien;', 'FROM NhanVienKhac;');
  moved[1].sql = movedQuery;
  expect(() => selectStory(movedQuery, moved)).toThrow('Kịch bản bài 2.1 cần cập nhật');
});
it('every referenced image must be hashed and exist', () => {
  const id = `animation-test-${randomUUID()}`;
  const folder = `public/lesson-animations/${id}`;
  mkdirSync(folder);
  const manifest = JSON.parse(readFileSync('public/lesson-animations/2-1-select/manifest.json', 'utf8'));
  try {
    const hash = manifest.files['animation.gif'];
    delete manifest.files['animation.gif'];
    writeFileSync(`${folder}/manifest.json`, JSON.stringify(manifest));
    expect(() => readAnimation(id, lesson.query, lesson.steps)).toThrow('thiếu hash');
    manifest.files['animation.gif'] = hash;
    writeFileSync(`${folder}/manifest.json`, JSON.stringify(manifest));
    expect(() => readAnimation(id, lesson.query, lesson.steps)).toThrow(/ENOENT/);
  } finally {
    unlinkSync(`${folder}/manifest.json`);
    rmdirSync(folder);
  }
});
it('animation assets match the exact lesson data and rendering inputs', () => {
  const asset = readAnimation('2-1-select', lesson.query, lesson.steps);
  expect(asset.scenes.map(s => s.step)).toEqual([0, 1, 1]);
  expect(asset.alt).toContain(`${lesson.steps.at(-1)!.total} hồ sơ`);
  expect(() => readAnimation('2-1-select', lesson.query + ' ', lesson.steps)).toThrow('lỗi thời');
  const changed = structuredClone(lesson.steps);
  changed[1].rows[0][1] = 'Tên khác';
  expect(() => readAnimation('2-1-select', lesson.query, changed)).toThrow('lỗi thời');
});
it('static HTML preserves two logical steps, data and text without JavaScript', async () => {
  const container = await experimental_AstroContainer.create();
  const html = await container.renderToString(AnimatedFlow, {props:{query:lesson.query,steps:lesson.steps,animation:'2-1-select'}});
  expect(html).toMatch(/<summary[^>]*>Xem từng bước<\/summary>/);
  expect(html).toContain('NV033');
  expect(html).toContain('Khúc Văn Hải');
  expect(html).toContain('Ngày vào làm');
  expect(html).not.toContain('rf-drawer');
  const { width, height } = readAnimation('2-1-select', lesson.query, lesson.steps);
  expect(html).toContain(`width="${width}" height="${height}"`);
  expect(html.match(/class="af-step"/g)).toHaveLength(2);
  expect(html).toMatch(/class="af-play" hidden/);
});

it('WHERE animation and the displayed SQL stay in sync', () => {
  const where = lessonBlocks('2-2-where-loc-nhu-autofilter');
  const sql = where.body.match(/<Sql code=\{`([\s\S]*?)`\}\s*\/>\s*[\s\S]*?<AnimatedFlow query=/);
  expect(sql).not.toBeNull();
  expect(runInNewContext('`' + sql![1] + '`')).toBe(where.query);
  const asset = readAnimation('2-2-where', where.query, where.steps);
  expect(asset.scenes.map(s => s.step)).toEqual([0, 1, 2]);
});

it('combined-condition animation matches the displayed query and three lesson steps', () => {
  const lesson = lessonBlocks('2-3-and-or-in-between-like');
  const sql = lesson.body.match(/<Sql code=\{`([\s\S]*?)`\}\s*\/>\s*[\s\S]*?<AnimatedFlow query=/);
  expect(sql).not.toBeNull();
  expect(runInNewContext('`' + sql![1] + '`')).toBe(lesson.query);
  const asset = readAnimation('2-3-conditions', lesson.query, lesson.steps);
  expect(asset.scenes.map(s => s.step)).toEqual([0, 1, 2]);
  expect(asset.alt).toContain('NV003');
  expect(() => readAnimation('2-3-conditions', lesson.query + ' ', lesson.steps)).toThrow('lỗi thời');
});

it('shows the condition totals described by the table caption', async () => {
  const lesson = lessonBlocks('2-3-and-or-in-between-like');
  const container = await experimental_AstroContainer.create();
  const html = await container.renderToString(AnimatedFlow, { props: { query: lesson.query, steps: lesson.steps, animation: '2-3-conditions' } });
  expect(html).toMatch(/<tfoot[^>]*>\s*<tr[^>]*>\s*<th scope="row"[^>]*>Cả 48 dòng<\/th>\s*<td[^>]*>24 đúng<\/td>\s*<td[^>]*>3 đúng<\/td>\s*<td[^>]*>2 giữ<\/td>/);
  expect(html).toContain('NV002');
  expect(html).toContain('Loại');
  expect(html).toContain('Giữ');
});
