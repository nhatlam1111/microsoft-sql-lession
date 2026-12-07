import assert from 'node:assert/strict';
import { loadLessonUnits } from '../../.agents/skills/sql-course-gif/scripts/lesson-units.mts';
import { renderSingleTable } from './render-single-table.mts';
import { selectStory } from './select-story.ts';

const id = '2-1-select';
const [unit] = loadLessonUnits('2.1', id);
assert(unit?.kind === 'sql', `Không tìm thấy SQL cho ${id}`);
const { result } = selectStory(unit.query, unit.steps);

renderSingleTable(unit, {
  scene: 'scripts/animations/select-scene.html',
  dependencies: ['scripts/animations/render-select.mts', 'scripts/animations/select-story.ts'],
  stills: [
    { state: 'from', step: 0, file: 'from.png', alt: 'FROM chọn NhanVien làm nguồn. Hình trích bốn hồ sơ và bốn cột.' },
    { state: 'project', step: 1, file: 'select.png', alt: `Cột GioiTinh đã thu lại. MaNV, HoTen và NgayVaoLam còn theo thứ tự viết trong SELECT. Kết quả có ${result.total} hồ sơ.` },
    { state: 'alias', step: 1, file: 'aliases.png', alt: 'AS đặt ba tiêu đề tiếng Việt ngay trong bảng. Mã, họ tên và ngày vào làm của từng hồ sơ giữ nguyên.' },
  ],
  caption: 'Hình trích bốn hồ sơ để theo dõi ba cột từ NhanVien đến danh sách gửi Kế toán.',
  alt: `FROM chọn bảng NhanVien. SELECT thu GioiTinh, giữ ba cột được chọn rồi đổi tiêu đề bằng AS. Kết quả có ${result.total} hồ sơ.`,
});
