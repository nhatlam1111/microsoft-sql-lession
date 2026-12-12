import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { hrmUnits, compareHrmAssets } from '../scripts/animations/hrm-units.mts';

let folder: string;

const flow = (id: string, player = 'AnimatedFlow') => `
<Sql code={\`SELECT MaNV FROM NhanVien;\`} />

<${player}${player === 'AnimatedFlow' ? ` animation="${id}"` : ''} query={\`SELECT MaNV FROM NhanVien;\`}
  steps={[{clause: 'FROM', focus: 'FROM NhanVien', title: 'Đọc hồ sơ', meaning: 'Lấy hồ sơ.',
    detail: 'Một mã trong mẫu.', columns: ['MaNV'], rows: [['NV001']], total: 1,
    sql: 'SELECT MaNV FROM NhanVien;'},
    {clause: 'SELECT', focus: 'SELECT MaNV', title: 'Chọn mã', meaning: 'Đưa mã ra kết quả.',
    detail: 'Một mã trong mẫu.', columns: ['MaNV'], rows: [['NV001']], total: 1,
    sql: 'SELECT MaNV FROM NhanVien;'}]} />
`;

function lesson(number: number, content: string, suffix = 'bai') {
  writeFileSync(join(folder, `2-${number}-${suffix}.mdx`), `---\nnum: '2.${number}'\n---\n${content}`);
}

beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'lesson-unit-')); });
afterEach(() => { rmSync(folder, { recursive: true, force: true }); });
it('resolves old GIF IDs by their new owners', () => {
  lesson(11, flow('2-8-dates'))
  lesson(12, flow('2-9-case'))
  const units = hrmUnits(folder)
  expect(units.get('2-8-dates')?.num).toBe('2.11')
  expect(units.get('2-9-case')?.num).toBe('2.12')
})

it('rejects duplicate GIF owners', () => {
  lesson(11, flow('2-8-dates'))
  lesson(12, flow('2-8-dates'))
  expect(() => hrmUnits(folder)).toThrow(/trùng/i)
})

it('keeps all twelve original basic illustrations', () => {
  const a = compareHrmAssets(2);
  expect(a.kept).toHaveLength(12);
  expect(a.added).toEqual(['2-10-month', '2-8-convert', '2-9-ratio']);
  expect([...a.changed, ...a.removed]).toEqual([]);
}, 20000);

it('tracks four new intermediate GIFs and the revised aggregate and offset GIFs', () => {
  const a = compareHrmAssets(3);
  expect(a.kept).toHaveLength(23);
  expect(a.changed).toEqual(['3-1-aggregate', '3-14-window-offsets']);
  expect(a.added).toEqual(['3-16-effective','3-17-overlap','3-18-headcount','3-20-reconcile']);
  expect(a.removed).toEqual(['3-16-monthly-input','3-16-running-total','3-17-window-statistics']);
}, 20000);
