import type { Lesson } from './story-types.mts';
import { hrmStages } from './hrm-stages.mts';

export default (lesson: Lesson) => hrmStages(lesson, "Đối chiếu từng mã từ chấm công và phép sang bảng lương.", ["Cộng công với phép năm đã duyệt theo từng mã.","Bảng đã gom cho NV013 có 19 công mong đợi và 20 công trên lương.","Lấy 20 trừ 19 để ghi nhận chênh một ngày ở NV013."], [1,1,1]);
