import { afterEach, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ExerciseWorkspace from '../src/components/islands/ExerciseWorkspace';
import { saveDraft } from '../src/lib/exercise-storage';
import type { PublicExercise } from '../src/lib/exercise-types';

const exercise: PublicExercise = {
  id: '2-1-1', lesson: '2-1-chon-cot-dat-ten-cot', n: 1, title: 'Danh mục',
  summary: 'Xem danh mục', prompt: 'Lấy mọi dòng.', columns: ['MaCD', 'TenCD'],
  ordered: false, kind: 'query',
};
const render = (current = exercise) => renderToStaticMarkup(createElement(ExerciseWorkspace, {
  exercise: current, apiBase: '', nums: ['2.1', '2.8', '2.9', '2.11', '2.12'],
}));
const inputOf = (html: string) => html.match(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/)!;
afterEach(() => vi.unstubAllGlobals());

it('keeps the fresh-editor instruction outside executable SQL', () => {
  const input = inputOf(render());
  expect(input[2]).toBe('');
  expect(input[1]).toMatch(/placeholder="[^"]+"/);
  expect(input[1]).toContain('aria-label="Câu lệnh SQL"');
});

it.each([
  ['', ''],
  ['SELECT * FROM ChucDanh;', 'SELECT * FROM ChucDanh;'],
  ['-- Ghi chú riêng\nSELECT MaNV\nFROM NhanVien;', '-- Ghi chú riêng\nSELECT MaNV\nFROM NhanVien;'],
  ['-- Viết câu lệnh của bạn ở đây\n', '-- Viết câu lệnh của bạn ở đây\n'],
])('restores the saved draft unchanged: %j', (saved, expected) => {
  vi.stubGlobal('localStorage', { getItem: (key: string) => key === 'sqlserver-course:draft:2-1-1' ? saved : null });
  expect(inputOf(render())[2]).toBe(expected);
});

it('still opens a blank editor when browser storage is unavailable', () => {
  vi.stubGlobal('localStorage', { getItem() { throw new Error('Storage blocked'); } });
  expect(inputOf(render())[2]).toBe('');
});

it.each([
  ['2-8-1', '2-11-moc-thoi-gian-hr', 'hrm-2-8-1', '2-8-chuyen-kieu-du-lieu'],
  ['2-9-1', '2-12-case-when-ham-if', 'hrm-2-9-1', '2-9-tinh-toan-ty-le'],
])('restores draft %s on its moved lesson and keeps the new exercise draft separate', (id, lesson, newId, newLesson) => {
  const saved = new Map([[`sqlserver-course:draft:v2:${id}`, 'SELECT 1;']]);
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
  });
  const moved = { ...exercise, id, lesson };
  const added = { ...exercise, id: newId, lesson: newLesson };
  expect(inputOf(render(moved))[2]).toBe('SELECT 1;');
  expect(inputOf(render(added))[2]).toBe('');
  saveDraft(added.id, 'SELECT 2;');
  expect(saved.get(`sqlserver-course:draft:v2:${newId}`)).toBe('SELECT 2;');
  expect(inputOf(render(added))[2]).toBe('SELECT 2;');
  expect(inputOf(render(moved))[2]).toBe('SELECT 1;');
});
