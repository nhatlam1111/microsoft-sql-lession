import assert from 'node:assert/strict';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { renderSingleTable } from './render-single-table.mts';

const id = '2-2-where';
const [unit] = loadLessonUnits('2.2', id);
assert(unit?.kind === 'sql', `Không tìm thấy SQL cho ${id}`);
const [source, filtered, result] = unit.steps;

renderSingleTable(unit, {
  scene: 'scripts/animations/where-scene.html',
  dependencies: ['scripts/animations/render-where.mts'],
  stills: [
    { state: 'from', step: 0, file: 'from.png', alt: 'FROM chọn bảng NhanVien. Hình trích bốn hồ sơ và năm cột.' },
    { state: 'collapse', step: 1, file: 'where.png', alt: `WHERE giữ ${filtered.total} trong ${source.total} hồ sơ. NV001 có mã KT bị loại và các dòng đạt dồn lên. NV020 có mã KD và vẫn mang trạng thái Đã nghỉ.` },
    { state: 'alias', step: 2, file: 'select.png', alt: `SELECT lấy bốn cột và đặt tiêu đề tiếng Việt. Kết quả giữ ${result.total} hồ sơ, trong đó có NV020.` },
  ],
  caption: 'Hình trích bốn hồ sơ và năm cột để theo dõi cách lọc theo mã phòng rồi chọn cột kết quả.',
  alt: `FROM chọn NhanVien. WHERE thu NV001 mã KT và dồn các dòng mã KD lên, gồm NV020 đã nghỉ. SELECT giữ bốn cột và đổi tiêu đề ngay trong bảng. Toàn bộ kết quả có ${result.total} hồ sơ.`,
});
