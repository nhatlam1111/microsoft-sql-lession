import assert from 'node:assert/strict';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { renderSingleTable } from './render-single-table.mts';

const id = '2-3-conditions';
const [unit] = loadLessonUnits('2.3', id);
assert(unit?.kind === 'sql', `Không tìm thấy SQL cho ${id}`);
const [from, where, select] = unit.steps;

renderSingleTable(unit, {
  scene: 'scripts/animations/conditions-scene.html',
  dependencies: ['scripts/animations/render-conditions.mts'],
  stills: [
    { state: 'from', step: 0, file: 'from.png', alt: 'FROM chọn NhanVien. Hình trích bốn hồ sơ và năm cột.' },
    { state: 'collapse', step: 1, file: 'where.png', alt: `WHERE giữ ${where.total} trong ${from.total} hồ sơ. NV002 sai khoảng ngày, NV030 sai mã phòng. NV003 và NV043 dồn lên trong bảng.` },
    { state: 'alias', step: 2, file: 'select.png', alt: `SELECT lấy bốn cột từ ${select.total} hồ sơ. AS đặt các tiêu đề Mã nhân viên, Họ tên, Mã phòng và Ngày vào làm.` },
  ],
  caption: 'Minh họa xử lý logic với bốn hồ sơ trích từ NhanVien. Hình tách hai phép kiểm trong WHERE để dễ theo dõi. Số đếm ở cuối WHERE tính trên cả bảng.',
  alt: `FROM chọn NhanVien. WHERE thu NV002 sai khoảng ngày và NV030 sai mã phòng để NV003 và NV043 dồn lên. SELECT giữ bốn cột và đổi tiêu đề ngay trong bảng cho ${select.total} hồ sơ.`,
});
