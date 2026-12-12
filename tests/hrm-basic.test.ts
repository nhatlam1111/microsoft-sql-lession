import { describe, expect, it } from 'vitest';
import { hrmLesson } from './helpers/hrm-content';

describe('truy vấn HRM một bảng', () => {
  it('teaches conversion and safe division before KPIs', () => {
    expect(hrmLesson('2.8').body).toContain('TRY_CONVERT');
    expect(hrmLesson('2.9').body).toMatch(/ROUND[\s\S]*NULLIF/i);
    expect(hrmLesson('2.12').file.exercises[3]?.id).toBe('hrm-2-12-4');
  });
});
