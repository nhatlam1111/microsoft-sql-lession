import type { Lesson } from './story-types.mts';
import { hrmStages } from './hrm-stages.mts';

export default (lesson: Lesson) => hrmStages(lesson, "So hai khoảng của cùng người. Ngày 05/09 có mặt ở cả H01 và H02.", ["H01 kết thúc ngày 05/09. H02 bắt đầu đúng ngày đó.","Giữ một cặp H01 và H02 của NV001.","Hai khoảng cùng chứa ngày 05/09 nên gắn nhãn giao nhau."], [0,0,0]);
