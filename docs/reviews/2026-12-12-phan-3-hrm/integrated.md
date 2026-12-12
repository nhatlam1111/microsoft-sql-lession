# Review tích hợp phần 3 — source và kiểm giả lập

Phạm vi: base `9650fdc`, HEAD `24cd334`. Review độc lập xuyên bài và đường thực hành, không thay review từng bài. Cấu hình reviewer được giao GPT-6.1 Terra/high trong ngữ cảnh mới; công cụ không xác nhận model thực tế. Không đọc seed/secret hoặc report cũ; không chạy SQL, API thật, browser hay sửa sản phẩm.

## Finding

**Thiếu tiền đề / sai phạm vi phát hiện thiếu lịch sử — 3.16, ảnh hưởng cách kiểm trước 3.21.** [Bài 3.16](../../../src/content/lessons/3-16-hieu-luc-ngay-chot.mdx) nói ba mã đã được chốt và yêu cầu báo mã thiếu lịch sử; dòng 59 lại tạo `NhanSu` từ `SELECT DISTINCT MaNV FROM QuaTrinh`. Nếu một mã trong danh sách thử không có bất kỳ dòng quá trình công tác nào, mã đó biến mất trước các LEFT JOIN: không có dòng `SoPhong = 0` để báo thiếu. Bài tập 3 chỉ thử lịch sử có tồn tại nhưng chưa phủ ngày chốt; nó không kiểm nguồn vắng hoàn toàn. Bài 3.21 dòng 36 bảo đếm khớp như 3.16 trước khi áp dụng cho tập khác. Đề nghị tạo danh sách mã cần kiểm độc lập với cả hai nguồn lịch sử, hoặc giới hạn rõ ví dụ và chỉ cách lấy danh sách độc lập khi mở rộng; thử thêm mã hoàn toàn không có dòng phòng. Đây là suy luận trực tiếp từ cấu trúc nguồn, chưa chạy SQL.

## Các điểm đã tự kiểm

- Tiến độ: đọc chuỗi chuyển v1–v5 qua các đời, v6 chỉ chuyển v7, v7 giữ nguyên. Test `progress.test.ts` bao gồm từng v1–v5 với 2.8/2.9, v5 có 3.17 bị bỏ, v6 gồm hai bài câu con và chỉ một bài done, cùng xuất/nhập v7. Hai bài câu con cùng done mới done, cờ OR, seenAt sớm nhất, doneAt muộn nhất. Kiểm này không bao trùm mọi tổ hợp dữ liệu cũ.
- Route: tự duyệt đồ thị 101 route được `lessonRedirectRoutes('')` tạo bằng Node; không có chu trình. PIVOT cũ 4.4 và 3.16 cùng đi trực tiếp đến slug 3.15 hiện hành; slug 3.15 được tái sử dụng không bị chuyển tiếp lại. Đề FIRST/LAST cũ số 2 không có redirect sang đề mới; ID mới `hrm-3-13-2` khác `3-14-2`. Hai bài 3.16/3.17 cũ không ánh xạ tiến độ sang bài mới; các ID `hrm-3-16-*` và `hrm-3-17-*` khác ID cũ. Source lưu nháp theo ID, nên không tự nhận nháp cũ. Chưa thử thao tác trình duyệt.
- Runner: source client thêm `course-v2:`, resolver bỏ prefix chung rồi tra đúng ID; guard giới hạn hơn 4.000 ký tự, phần giả lập/test hiện có kiểm ID HRM phần 2 qua cả run và grade và kiểm từ chối chuỗi quá giới hạn. `hrm-intermediate.test.ts` kiểm guard cho đáp án 3.16/3.17. Chưa tự kiểm request giả riêng cho từng ID phần 3 hoặc biên chính xác 4.000/4.001; không coi đây là bằng chứng API thật.
- 3.17: source tách JOIN theo mã và thứ tự khóa khỏi WHERE lọc ngày đảo; bước WHERE xuất hiện sau JOIN. Lần tay các cặp: [1,5]–[5,8] giao ngày 5; [1,5]–[6,8] liền; [1,5]–[7,8] hở ngày 6; [1,5]–[4,NULL] giao; [8,7] bị loại và có chỉ dẫn lọc riêng. Bài nói rõ hai đầu bao gồm, cuối NULL là mở. Đây là kiểm logic nguồn, không phải chạy SQL.
- 3.21: lần lịch sử Q01–Q04: NV001 ở KD ngày 31/08, KT ngày 01/09 và 02/09; NV002 và NV003 ở KD cả ba mốc. Do đó ba người vẫn đủ nhưng phân phòng lần lượt KD/KT = 3/0, 2/1, 2/1; truy vấn dùng phòng hiện tại có thể sai mốc đầu. Bài ghi giả định đã kiểm đúng một giai đoạn và nhắc đếm trước khi mở rộng; ca ngày 30/08 làm ví dụ khác với đề 31/08. Chưa kiểm trạng thái thật của NhanVien trong database.
- 3.20: `PhepNgay` DISTINCT theo mã/ngày trước đếm, lịch giới hạn trong kỳ, LEFT JOIN công theo cả mã và ngày, nếu trùng thì để công mong đợi NULL; UNION các mã của ba nguồn và LEFT JOIN giữ mã chỉ có ở một nguồn. Không có phép thì cộng 0, thiếu công hoặc lương để NULL. Lần logic nguồn, không xác nhận số liệu live và khóa dữ liệu thật.
- GIF: `tests/hrm-animations.test.ts` tự chạy thành công: phần 3 giữ 24, đổi offset 1, thêm 4, bỏ 3 cũ; phần 2 giữ 12 và thêm 3, không đổi hoặc mất so với snapshot. Đây là kiểm fingerprint và chủ tài nguyên, chưa xem từng khung GIF/HTML/UI.

## Tiền đề xuyên bài và đề trong phạm vi tích hợp

| Đề/nhóm | Tiền đề tìm được | Nhận xét |
|---|---|---|
| 3.16.1–3 | 2.11 mốc thời gian; 3.11 CTE; 3.16 đếm độc lập, giữ 0 và chỉ lấy giá trị khi một dòng | Đề 3 thử 0 vì ngày trước lịch sử; giới hạn danh sách thiếu nguồn ở finding trên. |
| 3.17.1–3 | 3.7 self join; 3.16 hiệu lực; 3.17 giao, liền, hở, ngày đảo và cuối mở | SQL trong bài đủ cách phân loại, phép lọc riêng và các cột hai đầu; nguồn giả lập của đề có cùng hình dạng. |
| 3.18 | 2.9 phép chia thập phân, NULLIF và ROUND; 3.1 COUNT(CASE); 3.11 CTE | 3.18 nêu ngày nghỉ là ngày đầu không làm, phạm vi một đợt và hai mốc; 42 + 1 − 0 = 43 theo số ghi trong bài. Chưa xác minh số live. |
| 3.20.1–3 | 3.6 kiểm nhân dòng; 3.20 đếm riêng, loại trùng phép và kiểm giao công/phép | Quy tắc thiếu nguồn và phép trùng hiện trong phần giảng; cần SQL thật để xác nhận dữ liệu. |
| 3.21.1 và tự kiểm | 3.16 hiệu lực, 3.18 ngày vào/nghỉ, bảng ba mốc và mẫu phiếu ngay trong 3.21 | Đề cung cấp CTE và yêu cầu chỉ chấm SQL mốc đầu; hai mốc sau và phiếu là tự kiểm. Giới hạn kiểm đủ danh sách như finding. |

Không nhận bảng trên là review tiền đề từng đề của các bài cũ 3.10–3.15, 3.19 hoặc toàn bộ từng drawer. Những phần đó cần report riêng.

## Kiểm đã chạy và giới hạn

- `npm test -- tests/hrm-moves.test.ts tests/progress.test.ts tests/progress-storage.test.ts tests/progress-store.test.ts tests/lesson-redirects.test.ts tests/hrm-animations.test.ts tests/hrm-intermediate.test.ts tests/hrm-reconciliation.test.ts`: 8 file, 66 test đạt.
- `npm test -- tests/curriculum-v2.test.ts tests/hrm-exercise-identity.test.ts tests/sql-guard.test.ts tests/api-core.test.ts tests/exercise-workspace.test.ts`: 5 file, 40 test đạt; API core dùng dependency giả.
- Node dựng và dò route: 101 route, 0 vòng; đây không phải kiểm server/browser.
- Không tự kiểm build, HTML, UI, SQL live, API live, GIF bằng mắt, hay toàn bộ bài tập. Các test source/fake không thay những bằng chứng đó; cần chạy lại phần liên quan nếu source/phụ thuộc đổi sau HEAD được review.
