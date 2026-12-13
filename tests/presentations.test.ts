import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  presentationSchema, presentationNavEntries, presentationsForLesson, presentationsForLevel,
  sortPresentations, validatePresentations, type PresentationEntry,
} from '../src/lib/presentations';
import { presentationOutline } from '../src/lib/presentation-outline';
import { presentationUrl, presenterUrl } from '../src/lib/paths';
import { createSearchItems, searchItems, searchLessons } from '../src/lib/search';
import { AREAS, LEVELS } from '../src/data/curriculum';
import SidebarNav from '../src/components/islands/SidebarNav';
import { readCatalog } from './helpers/lessons';
import { readAppendices } from './helpers/appendices';
import { readPresentations } from './helpers/presentations';

const main = readCatalog();
const deck: PresentationEntry = {
  slug: 'lam-quen', title: 'Làm quen SQL Server', summary: 'Ôn lại phần Làm quen trong một buổi.',
  sourceLessons: ['1.1', '1.2', '1.3', '1.4', '1.5'], keywords: ['slide', 'ôn tập'], minutes: 55,
};

describe('presentation metadata stays outside course progress', () => {
  it('accepts deck metadata and rejects numbered-lesson metadata', () => {
    const { slug: _slug, ...data } = deck;
    expect(presentationSchema.safeParse(data).success).toBe(true);
    for (const extra of [{ num: '1.1' }, { level: 1 }, { sourceLessons: [] }, { sourceLessons: ['PL.1'] }, { minutes: 0 }, { keywords: [] }]) {
      expect(presentationSchema.safeParse({ ...data, ...extra }).success, JSON.stringify(extra)).toBe(false);
    }
  });

  it('checks source lesson targets, unique slugs and unique source references', () => {
    expect(validatePresentations([deck], main.map(entry => entry.num))).toEqual([]);
    expect(validatePresentations([
      { ...deck, sourceLessons: ['1.1', '1.1', '6.9'] }, deck,
      { ...deck, slug: '../bad' },
    ], main.map(entry => entry.num))).toEqual(expect.arrayContaining([
      'lam-quen: duplicate source lesson 1.1', 'lam-quen: unknown source lesson 6.9',
      'duplicate presentation slug lam-quen', 'invalid presentation slug ../bad',
    ]));
  });

  it('derives links from sources and leaves the numbered learning path intact', () => {
    const entries = [{ ...deck, slug: 'z-last' }, deck];
    expect(sortPresentations(entries).map(entry => entry.slug)).toEqual(['lam-quen', 'z-last']);
    expect(entries[0].slug).toBe('z-last');
    expect(presentationsForLesson(entries, '1.3')).toHaveLength(2);
    expect(presentationsForLesson(entries, '2.1')).toEqual([]);
    expect(presentationsForLevel(entries, 1)).toHaveLength(2);
    expect(presentationsForLevel(entries, 2)).toEqual([]);
    expect(presentationNavEntries([deck])).toEqual([{ slug: deck.slug, title: deck.title, sourceLessons: deck.sourceLessons }]);
    expect(main).toHaveLength(57);
    expect(LEVELS).toHaveLength(5);
  });

  it('creates deployment-safe audience and presenter links', () => {
    expect(presentationUrl('lam-quen')).toBe('/microsoft-sql-lession/bai-giang/lam-quen/');
    expect(presenterUrl('lam-quen')).toBe('/microsoft-sql-lession/bai-giang/lam-quen/nguoi-giang/');
    expect(presentationUrl('lam-quen', '/')).toBe('/bai-giang/lam-quen/');
    expect(presenterUrl('lam-quen', '/preview/')).toBe('/preview/bai-giang/lam-quen/nguoi-giang/');
  });

  it('adds a slide link under its source level without an extra status or progress count', () => {
    const html = renderToStaticMarkup(createElement(SidebarNav, {
      catalog: main, levels: LEVELS, currentNum: '1.1', presentations: presentationNavEntries([deck]),
    }));
    expect(html).toContain(`href="${presentationUrl(deck.slug)}" aria-label="Slide tổng hợp: ${deck.title}"`);
    const link = html.match(/<li><a href="[^"]*bai-giang\/lam-quen\/[\s\S]*?<\/li>/)?.[0];
    expect(link).toBeDefined();
    expect(link).not.toContain('st ');
    expect(html).toContain('0/5');
    expect(html).not.toContain('0/6');
  });
});

describe('Phần 2 · SQL cơ bản', () => {
  const entries = readPresentations();
  const basic = entries.find(entry => entry.slug === 'co-ban')!;
  const lessons = Array.from({ length: 12 }, (_, index) => `2.${index + 1}`);
  const source = readFileSync('src/content/presentations/co-ban.mdx', 'utf8');
  const blocks = source.split('<Slide ').slice(1);

  it('links one summary after lesson 2.12 without counting it as a lesson', () => {
    expect(basic.sourceLessons).toEqual(lessons);
    expect(entries.indexOf(basic)).toBeGreaterThan(entries.findIndex(entry => entry.slug === 'lam-quen'));
    const html = renderToStaticMarkup(createElement(SidebarNav, {
      catalog: main, levels: LEVELS, currentNum: '2.5', presentations: presentationNavEntries(entries),
    }));
    const link = `href="${presentationUrl(basic.slug)}" aria-label="Slide tổng hợp: ${basic.title}"`;
    expect(html.split(link)).toHaveLength(2);
    expect(html).toContain('0/12');
    expect(html).toContain('>2.12</span>');
    expect(html.indexOf(link)).toBeGreaterThan(html.indexOf('>2.12</span>'));
    expect(html).not.toContain(presentationUrl('lam-quen'));
    const items = createSearchItems(main, readAppendices(), AREAS, entries);
    expect(searchItems(items, 'slide co ban').some(item => item.href === presentationUrl(basic.slug))).toBe(true);
  });

  it('pairs each explanation with practice in the course order', () => {
    const slides = presentationOutline(source, basic.sourceLessons);
    expect(slides.map(slide => slide.source)).toEqual(lessons.flatMap(num => [num, num]));
    expect(slides.reduce((total, slide) => total + slide.minutes, 0)).toBe(basic.minutes);
    for (let i = 0; i < blocks.length; i += 2) {
      expect(blocks[i]).toContain('<SqlFlow ');
      expect(blocks[i + 1]).toContain('<Practice ');
      expect(blocks[i + 1]).toContain('<QueryFigure ');
    }
    expect(blocks[8]).toContain('example="missing"');
  });

  it('teaches function syntax on function lessons and keeps the query rail elsewhere', () => {
    const functionLessons = ['2.5', '2.7', '2.8', '2.9', '2.10', '2.11', '2.12'];
    lessons.forEach((num, i) => {
      const structure = blocks[i * 2];
      if (functionLessons.includes(num)) {
        expect(structure, num).toContain('syntax={');
        expect(structure, num).not.toContain(' sql={');
      } else expect(structure, num).toContain(' sql={');
    });
  });

  it('keeps structure slides from giving away the next answer', () => {
    const forbidden: Record<string, string[]> = {
      '2.5': ['NV044', 'NV008'], '2.7': ['NV011'], '2.8': ['31/02/2026', 'Ba dấu cách'],
      '2.9': ['NV004', 'NV005'], '2.10': ['HD20'], '2.11': ['HD2025-014', '10 ngày'], '2.12': ['NV003', 'NV045'],
    };
    for (const [num, tokens] of Object.entries(forbidden)) {
      const structure = blocks[lessons.indexOf(num) * 2];
      for (const token of tokens) expect(structure, `${num} ${token}`).not.toContain(token);
    }
  });

  it('shows SQL in all 17 practice variants and keeps ids and aliases', () => {
    const practice = blocks.filter((_, i) => i % 2 === 1);
    const figures = practice.flatMap(block => block.split('<QueryFigure ').slice(1));
    const statics = practice.flatMap(block => block.split('<div data-slide-alias').slice(1));
    expect(figures).toHaveLength(15);
    expect(statics).toHaveLength(2);
    for (const part of statics) expect(part.split('projection-question')[0]).toContain('<SqlCode ');
    expect([...source.matchAll(/<Slide id="([^"]+)"/g)].map(m => m[1])).toEqual([
      'cau-truc-1', 'chon-cot', 'cau-truc-2', 'loc-phong', 'cau-truc-3', 'ghep-dieu-kien', 'cau-truc-4', 'moi-nhat',
      'cau-truc-5', 'gia-tri-thieu', 'cau-truc-6', 'cap-ma', 'cau-truc-7', 'nhan', 'cau-truc-8', 'doc-ngay',
      'cau-truc-9', 'ty-le', 'cau-truc-10', 'loc-thang', 'cau-truc-11', 'het-han', 'cau-truc-12', 'tham-nien']);
    expect([...source.matchAll(/(?:alias="|<span id="|data-slide-alias id=")([a-z-]+)"/g)].map(m => m[1]).sort())
      .toEqual(['co-ban', 'dong-hang', 'giu-null', 'kiem-tra', 'loai-phong', 'tim-ten']);
  });

  it('does not copy presenter notes between the two slides of a lesson', () => {
    const note = (block: string, label: string) => block.match(new RegExp(`\\*\\*${label}:\\*\\* (.+)`))?.[1];
    for (let i = 0; i < blocks.length; i += 2)
      for (const label of ['Hay hiểu nhầm', 'Giải thích'])
        expect(note(blocks[i], label), `${lessons[i / 2]} ${label}`).not.toBe(note(blocks[i + 1], label));
  });

  it('shows each lesson query on the practice slide, only re-wrapped', () => {
    const flat = (text: string) => text.replace(/\\[tn]/g, ' ').replace(/\s+/g, ' ').trim();
    const lessonText = flat(readdirSync('src/content/lessons').filter(file => /^2-\d+-/.test(file))
      .map(file => readFileSync(`src/content/lessons/${file}`, 'utf8')).join('\n'));
    const queries = [...source.matchAll(/query=\{`([\s\S]*?)`\}/g)].map(match => flat(match[1]));
    expect(queries).toHaveLength(15);
    for (const query of queries) expect(lessonText.includes(query), query).toBe(true);
  });

  it('states the WITH TIES assumption on the question', () => {
    const ties = source.split('alias="dong-hang"')[1].split('</QueryFigure>')[0];
    expect(ties).toMatch(/assumption="[^"]*04\/08\/2025[^"]*05\/05\/2025/);
  });
});

describe('presentation search', () => {
  it('finds the actual deck by its taught keywords with an explicit Slide type', () => {
    const entries = readPresentations();
    expect(entries.map(entry => entry.slug)).toContain('lam-quen');
    const items = createSearchItems(main, readAppendices(), AREAS, entries);
    const result = searchItems(items, 'slide lam quen').find(entry => entry.section === 'presentation');
    expect(result?.slug).toBe('lam-quen');
    expect(result?.num).toBe('');
    expect(result?.href).toBe(presentationUrl('lam-quen'));
    expect(result?.level).toBeUndefined();
    expect(validatePresentations(entries, main.map(entry => entry.num))).toEqual([]);
  });

  it('uses type plus slug for identity and preserves exact lesson-number ranking', () => {
    const sameSlug = { ...deck, slug: main[0].slug };
    const items = createSearchItems(main, readAppendices(), AREAS, [sameSlug]);
    expect(new Set(items.map(entry => entry.key)).size).toBe(items.length);
    expect(items.filter(entry => entry.slug === sameSlug.slug).map(entry => entry.key)).toEqual([
      `lesson:${sameSlug.slug}`, `presentation:${sameSlug.slug}`,
    ]);
    expect(searchItems(items, '1.1')[0].section).toBe('lesson');
    expect(searchItems(items, '3.5')[0].num).toBe('3.5');
    expect(searchItems(items, 'vlookup').filter(entry => entry.section === 'lesson').map(entry => entry.num))
      .toEqual(searchLessons(main, 'vlookup', AREAS).map(entry => entry.num));
  });
});

it('points the date slide to the date-functions lesson after renumbering', () => {
  const source = readFileSync('src/content/presentations/lam-quen.mdx', 'utf8');
  expect(source).toContain('Bài 2.10 giải thích các hàm ngày tháng');
  expect(source).not.toMatch(/ngày giờ đi sâu ở 2\.8/);
});
