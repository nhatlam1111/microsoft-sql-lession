# Review độc lập bài 3.3 sau sửa GIF

Phạm vi: HEAD `9d81ff1` cùng thay đổi local chưa commit; bài 3.3, YAML, nguồn dựng và dữ liệu bước dùng chung. Reviewer được giao cấu hình `gpt-6.1-terra`, effort `high`, ngữ cảnh mới; công cụ không cung cấp bằng chứng xác nhận model thực tế. Kết luận dưới đây gắn với bộ xuất `temp/gif-fix/integration/out/3-3-having`, GIF SHA-256 `211c54b48b36ff61496fa736bbb60ade5248725aa003e676a9c1bb0775189924` và các khung 720 px tại `temp/gif-fix/having/after`.

## Finding

1. **P2 — Mất mã KD trong các khung dừng khi tiếp tục đếm và mở rộng nhóm.** `it-count-settled.png` tại 34,85 s, `other-groups-before.png` tại 37,85 s và `six-groups.png` tại 41,75 s đều để trống ô `MaPB` trên dòng có `COUNT(*) = 13`. Mã KD có ở cảnh trước, hiện lại tại `other-groups-enter.png` và ở cảnh HAVING. Người học không thể theo mã phòng liên tục khi bảng cho biết đã đếm KD và khi bốn nhóm khác nhập vào; đây là thông tin chính để hiểu vì sao nhóm 13 được giữ. Giữ khóa KD hiện ổn định cùng số 13 trong cả cảnh đếm IT, cảnh hai nhóm và bảng sáu nhóm; kiểm lại các khung dừng trong GIF đã mã hóa, không chỉ dữ liệu nguồn.

2. **P2 — Chồng dòng khi gom nhóm.** `group-reorder-mid.png` tại 12,35 s: nhiều dòng KD đang di chuyển chồng lên nhau và lên các dòng IT; mã hồ sơ và trạng thái bị che ở 720 px. Tôi đọc được bảng dừng `group-both.png`, nhưng không lần được nguyên dòng trong lúc di chuyển theo yêu cầu minh họa GROUP BY và mục tiêu đọc dữ liệu khi chuyển động của đợt 1. Điều chỉnh đường đi hoặc chia nhịp, rồi kiểm các khung nội suy của cả hai nhóm cùng khung trước/sau.

## Phần giữ được

- Bài giảng giải thích `WHERE` chọn hồ sơ trước khi nhóm, `HAVING` so số đếm nhóm, sự khác nhau giữa `> 10` và `>= 10`, cùng vai trò bí danh trong thứ tự logic. SQL chính sát AnimatedFlow, sau đó có giải thích vì sao KD còn lại, kết quả và câu trả lời nghiệp vụ. Phạm vi số liệu hiện tại được nói rõ.
- `from.png` trích 24 hồ sơ gồm NV020; khung WHERE loại NV020. Các khung đếm riêng `kd-count-settled.png` và `it-count-settled.png` cho thấy lần lượt 13 và 10 thành viên, mỗi thành viên góp 1; sáu số nhóm cộng thành 45. `having-verdict.png` đánh dấu KD đạt, IT đúng 10 không đạt; `final.png` trả `KD | 13`. Chữ, mã đầu/cuối và số trong hai khung đếm có thể đọc ở 720 px.
- Source khai báo 23 dòng tại bước WHERE, dùng lại trong cảnh và bảng thành viên; `checkFlow` kiểm độ dài, khóa trùng, đối chiếu mẫu chung và số thành viên theo nhóm. Test tập trung có ca trùng, thiếu và sai phòng; đây là nhận xét source, không phải kết quả chạy test của reviewer.

## Tiền đề từng đề và tự kiểm

| Đề | Cách xác định trước khi đối chiếu đáp án; tiền đề đã thấy |
|---|---|
| 3.3.1 | Chọn trạng thái, nhóm phòng, giữ số đếm lớn hơn 5 đồng thời không quá 10, rồi sắp theo đề. Bài 3.3 giải thích hai cận, `AND` trong HAVING; câu chính dạy đếm, alias và sắp. |
| 3.3.2 | Chọn đơn đã duyệt và khoảng ngày bắt đầu, nhóm loại nghỉ, đếm đơn và cộng ngày, lọc theo tổng rồi sắp. Bài 3.1 có phạm vi ngày và `COUNT(*)`/`SUM(SoNgay)`; 3.3 phần vận dụng chỉ rõ ngưỡng áp vào tổng, điều kiện trạng thái/ngày ở WHERE. Đề nói rõ cộng nguyên số ngày trên đơn. |
| 3.3.3 | Chọn hồ sơ đang làm, nhóm theo cặp phòng–chức danh, giữ cặp có ít nhất 3, sắp theo hai khóa. Bài 3.3 vận dụng nhóm cặp và giải thích HAVING xét mỗi cặp; 3.2 là tiền đề GROUP BY nhiều cột. |

Ba câu tự kiểm có lời giải trong phần giảng luôn hiện: phân biệt hai lần lọc, trường hợp IT đúng ngưỡng và thứ tự xử lý alias. Đáp án YAML phù hợp cách làm trên khi đối chiếu sau đó; không chạy bộ chấm.

## Bằng chứng và giới hạn

- **Source:** đọc toàn bài, các khối/drawer được khai báo, YAML, phần nguồn liên quan của bài tiền đề, `run-flow.ts`, `AnimatedFlow.astro`, kịch bản và test tập trung. Chưa tự chạy test hoặc build.
- **Ảnh:** xem mẫu các khung giải mã nêu trên và các khung giữa WHERE, gom nhóm, đếm, HAVING; mốc theo `timeline.txt` của tác giả. Không khẳng định mọi khung GIF đều đã được xem. Đây là bộ xuất staging được giao; chưa chứng minh bộ public/HTML build tương ứng.
- **SQL:** không tự truy cập SQL/API. Log tác giả `sql-3.3.log` ghi 6 truy vấn, 7 đối chiếu, 0 lỗi; `supplement-result.json` ghi đối chiếu đủ 23 dòng khớp. Các log này là bằng chứng tác giả, không thay thế việc tự chạy SQL của reviewer hoặc chứng minh phiên bản dữ liệu khi thiếu liên kết phiên bản đầy đủ.
- **HTML/UI:** chưa đọc HTML build khớp và không dùng browser theo phạm vi giao; chưa kiểm tương tác, bàn phím, giảm chuyển động, lỗi tải, màn hình 390 px hay ảnh tĩnh thực tế trên trang. Cần kiểm lại sau khi sửa và xuất/build lại.
