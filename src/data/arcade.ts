/** The game rules and chapters of SQL Arcade (spec 2026-11-03-sql-arcade-mvp-design, sections 6 and 8.1). */

export type Difficulty = 'de' | 'vua' | 'kho';

export type LevelId = 'co-ban' | 'trung-cap';

export interface ArcadeLevel { id: LevelId; name: string }

/** Each level opens on its own: its first challenge is always open (spec 2026-12-03-arcade-trung-cap-design, 5.1). */
export const ARCADE_LEVELS: ArcadeLevel[] = [
  { id: 'co-ban', name: 'Cơ bản' },
  { id: 'trung-cap', name: 'Trung cấp' },
];

export interface ArcadeChapter { id: string; level: LevelId; title: string; lesson: string; size: number }

export const ARCADE_RULES = {
  startCoins: 20,
  openCost: 10,
  reward: { de: 10, vua: 20, kho: 30 } as Record<Difficulty, number>,
  testTimeoutMs: 5000,
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { de: 'Dễ', vua: 'Vừa', kho: 'Khó' };

export const ARCADE_CHAPTERS: ArcadeChapter[] = [
  { id: '2-1', level: 'co-ban', title: 'Chọn cột', lesson: '2-1-chon-cot-dat-ten-cot', size: 3 },
  { id: '2-2', level: 'co-ban', title: 'Lọc dòng', lesson: '2-2-where-loc-nhu-autofilter', size: 3 },
  { id: '2-3', level: 'co-ban', title: 'Nhiều điều kiện', lesson: '2-3-and-or-in-between-like', size: 5 },
  { id: '2-4', level: 'co-ban', title: 'Sắp xếp và lấy đầu danh sách', lesson: '2-4-sap-xep-va-top', size: 4 },
  { id: '2-5', level: 'co-ban', title: 'Ô trống', lesson: '2-5-null-o-trong', size: 4 },
  { id: '2-6', level: 'co-ban', title: 'Bỏ dòng trùng', lesson: '2-6-distinct-bo-dong-trung', size: 3 },
  { id: '2-7', level: 'co-ban', title: 'Xử lý chuỗi', lesson: '2-7-ham-chuoi-tieng-viet', size: 4 },
  { id: '2-8', level: 'co-ban', title: 'Chuyển kiểu dữ liệu', lesson: '2-8-chuyen-kieu-du-lieu', size: 3 },
  { id: '2-9', level: 'co-ban', title: 'Tính toán và tỷ lệ', lesson: '2-9-tinh-toan-ty-le', size: 3 },
  { id: '2-10', level: 'co-ban', title: 'Hàm ngày tháng', lesson: '2-10-ham-ngay', size: 4 },
  { id: '2-11', level: 'co-ban', title: 'Mốc thời gian HR', lesson: '2-11-moc-thoi-gian-hr', size: 3 },
  { id: '2-12', level: 'co-ban', title: 'Chia nhóm theo điều kiện', lesson: '2-12-case-when-ham-if', size: 4 },
  { id: '3-1', level: 'trung-cap', title: 'Hàm tổng hợp', lesson: '3-1-count-sum-avg', size: 6 },
];
