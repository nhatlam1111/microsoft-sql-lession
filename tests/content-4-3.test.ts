import { it, expect } from 'vitest';
import { lessonBlocks } from './helpers/lesson-blocks';
import { hrmLesson } from './helpers/hrm-content';

it('compares adjacent available rows without inferring a calendar month', () => {
  const lesson = lessonBlocks('3-13-truy-xuat-dong');
  expect(lesson.body).toContain('tháng 10 đọc tháng 8');
  expect(lesson.results[0].rows).toContainEqual(['NV041','2026-08',10,null,null]);
  expect(hrmLesson('3.13').file.exercises.map(e => e.id)).toEqual(['3-14-1','hrm-3-13-2','3-14-3']);
});
