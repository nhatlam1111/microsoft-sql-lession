import type { Lesson } from './story-types.mts';
import { hrmStages } from './hrm-stages.mts';

export default (lesson: Lesson) => hrmStages(lesson, "NV001 đổi phòng, NV002 nhận lương mới. Chỉ điền giá trị khi đếm đúng một giai đoạn.", ["Hai dòng NV001 thuộc hai giai đoạn khác nhau.","Tại ngày chốt, mỗi nguồn của NV001 khớp một dòng.","Điền phòng KT và mức lương của NV001."], [1,0,0]);
