import type { Lesson } from './story-types.mts';
import { hrmStages } from './hrm-stages.mts';

export default (lesson: Lesson) => ({ ...hrmStages(lesson, "So hai khoảng của cùng người. Ngày 05/09 có mặt ở cả H01 và H02.", ["H01 kết thúc ngày 05/09. H02 bắt đầu đúng ngày đó.","Ghép một cặp H01 và H02 của NV001, giữ cả cặp sai ngày ở bước kết.","Loại cặp H09–H10 vì ngày kết thúc H09 đứng trước ngày bắt đầu.","Hai khoảng cùng chứa ngày 05/09 nên gắn nhãn giao nhau."], [0,0,0,0]), height: 700 });
