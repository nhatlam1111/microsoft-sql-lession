import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { readLevelThreeUnit } from '../scripts/animations/level-three/lesson.mts';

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
  writeFileSync(join(folder, `3-${number}-${suffix}.mdx`), `---\nnum: '3.${number}'\n---\n${content}`);
}

beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'lesson-unit-')); });
afterEach(() => { rmSync(folder, { recursive: true, force: true }); });

it.each([7, 10, 19])('finds the exact lesson number 3.%s from a unit ID', number => {
  lesson(1, flow('3-1-nhan-vien'));
  const id = `3-${number}-nhan-vien`;
  lesson(number, flow(id));
  expect(readLevelThreeUnit(id, folder)).toMatchObject({ id, num: `3.${number}`, kind: 'sql' });
});

it('selects the requested unit when its lesson has several players', () => {
  lesson(5, flow('3-5-nhan-vien') + flow('3-5-quan-ly'));
  expect(readLevelThreeUnit('3-5-quan-ly', folder).id).toBe('3-5-quan-ly');
});

it('does not invent an asset ID for a RunFlow in the lesson', () => {
  lesson(5, flow('', 'RunFlow'));
  expect(() => readLevelThreeUnit('3-5-khong-co', folder)).toThrow(/không tìm thấy luồng SQL/i);
});

it('does not pick an arbitrary MDX when two filenames share the lesson number', () => {
  lesson(5, flow('3-5-nhan-vien'));
  lesson(5, flow('3-5-nhan-vien'), 'ban-sao');
  expect(() => readLevelThreeUnit('3-5-nhan-vien', folder)).toThrow(/đúng một bài/i);
});
