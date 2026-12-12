import type { Lesson } from './story-types.mts';
import { hrmStages } from './hrm-stages.mts';

export default (lesson: Lesson) => hrmStages(lesson, "Chốt số người theo bốn mốc đếm rồi tính tỷ lệ nghỉ.", ["Tháng 9 có 42 đầu kỳ, một vào làm, không có người nghỉ, 43 cuối kỳ.","Lấy 0 lượt nghỉ chia bình quân 42 và 43, tỷ lệ bằng 0%."], [0,0]);
