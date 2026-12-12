import { expect, it } from 'vitest';
import { hrmLesson } from './helpers/hrm-content';

it('hands off evidence per employee', () => {
  expect(hrmLesson('3.20').file.exercises.at(-1)?.columns)
    .toEqual(['MaNV','CongMongDoi','NgayCongThucTe','ChenhLech']);
  expect(hrmLesson('3.21').file.exercises.at(-1)?.columns).toEqual(['MaNV','MaPB']);
});
