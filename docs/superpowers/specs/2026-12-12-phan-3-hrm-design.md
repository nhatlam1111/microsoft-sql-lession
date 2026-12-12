# Phần 3 • SQL cho BA/PM dự án HRM

Bản đề xuất ngày 12/12/2026, chờ duyệt trước khi lập kế hoạch. Mốc khảo sát `dc579c9`. Người học biết Excel cơ bản và đã học phần 1–2. Sau phần 3, họ tự kiểm tra yêu cầu, đối soát số liệu, giải thích chênh lệch và bàn giao bằng chứng cho đội dự án.

## Phương án

Người làm khóa học chọn C về cách dạy. Đi theo cú pháp suốt phần 3 giúp tra cứu nhanh nhưng ít cơ hội tự chọn cách giải. Đi thẳng vào tình huống HR đòi hỏi người mới phối hợp nhiều kỹ thuật ngay từ đầu. Phương án kết hợp giữ thứ tự tiền đề rồi giảm dần gợi ý cú pháp trong các bài nghiệp vụ.

Về dữ liệu, người làm khóa học chọn B. Giữ nguyên toàn bộ giới hạn khả năng luyện chuyển phòng và thay đổi lương. Mô phỏng đầy đủ HRM đòi thêm phân hệ ngoài mục tiêu. Chỉ mở rộng dữ liệu phục vụ bài tập cụ thể. Loại bỏ hẳn hai bài cũ về khung cửa sổ và thống kê cửa sổ, kể cả đề đi kèm. Các quyết định chi tiết dưới đây là đề xuất.

## Lộ trình đề xuất

Giữ 21 bài bằng cách ghép hai cách đọc câu con trong SELECT và FROM. Tách OVER và PIVOT vì một cách giữ từng dòng, một cách đổi hình dạng báo cáo. Chỉ sửa bài cũ khi cần cho đầu ra, tiền đề hoặc liên kết.

| Bài | Người học làm được |
|---|---|
| 3.1–3.3 | Đếm người và dòng, tổng hợp theo phòng, lọc nhóm. Kiểm cách đếm người duy nhất. |
| 3.4–3.8 | Kết danh mục, tìm người thiếu hợp đồng, phát hiện nhân dòng trước khi cộng tiền, tra quản lý trực tiếp và gộp danh sách. |
| 3.9–3.11 | Lọc bằng EXISTS và NOT EXISTS, đọc câu con trong SELECT và FROM, sau đó tự viết CTE để kiểm từng bước. |
| 3.12–3.15 | Chọn hợp đồng mới nhất bằng ROW_NUMBER, so kỳ bằng LAG và đọc LEAD, đặt tổng phòng cạnh chi tiết bằng OVER, xoay báo cáo bằng PIVOT. Dạy trường hợp thiếu kỳ ngay ở bài so kỳ. |
| 3.16 | Xác định nhân viên, phòng và mức lương cơ bản có hiệu lực tại ngày chốt. Phân biệt bản ghi mới nhất, tương lai, hết hạn và chưa có ngày kết thúc. |
| 3.17 | Tìm hai khoảng giao nhau, tiếp nối hoặc gián đoạn. Dùng cặp hợp đồng và đơn nghỉ, loại tự ghép và cặp đảo. Xác minh quy tắc trước khi kết luận lỗi. |
| 3.18 | Tính số người đầu và cuối tháng, tuyển mới, nghỉ việc và tỷ lệ nghỉ việc. Chốt phạm vi và mẫu số. Giảng phép chia thập phân, NULLIF và làm tròn ngay trước khi dùng nếu phần 2 chưa dạy. |
| 3.19 | Giữ bài hiện tại về trùng CCCD, thiếu email và ngày hợp đồng sai. Phân biệt số nhóm, hồ sơ và người. |
| 3.20 | Đối soát công, phép năm đã duyệt và lương tháng 9 theo từng mã. Tổng hợp riêng mỗi nguồn, tìm cả dòng thiếu và số công lệch. |
| 3.21 | UAT báo cáo nhân sự theo phòng tại ngày chốt. Đọc truy vấn dùng phòng hiện tại, tái hiện sai lệch với người chuyển phòng, sửa SELECT, kiểm lại và viết kết luận cho developer. |

## Dữ liệu thực hành

Đề xuất mở rộng bằng hai bảng lịch sử dạng CTE có dữ liệu mẫu đi kèm câu truy vấn, dùng lại cùng một bộ dữ kiện trong các bài. Học viên nhận sẵn phần khai báo chạy được trong SSMS và runner rồi viết phần truy vấn. Không yêu cầu nhập lại dữ liệu. Dùng SELECT và UNION ALL đã học, kiểu ngày rõ ràng. Xác minh khả năng chạy và chấm trước khi chọn cách cấp đoạn SQL mẫu. Không đổi database chung, script tạo database, checksum hay kết quả cũ. Nếu cần lưu bảng thật phải xin quyết định riêng trước khi ghi.

- Quá trình công tác gồm mã giai đoạn, mã nhân viên, mã phòng, từ ngày và đến ngày. Lịch sử lương gồm mã giai đoạn, mã nhân viên, mức cơ bản, từ ngày và đến ngày. Chọn một nhóm nhỏ có mã hợp lệ, một người chuyển phòng, một người đổi lương khác ngày chuyển phòng và một người giữ nguyên để đối chứng. Phòng hiện tại phải khớp hồ sơ. Chỉ kết luận lịch sử cho nhóm có đủ dữ liệu.
- Tạo tình huống bổ sung riêng cho hợp đồng và phép, mỗi loại có cặp trùng và cặp hợp lệ. Có trường hợp liền ngày, cách ngày và giao đúng một ngày. Ghi rõ đây là tình huống giả lập, không cộng vào số liệu công ty. Thêm mẫu công ngày biên nếu cần thử điều kiện UAT, giữ nguyên dữ liệu tháng 9 cho đối soát.
- Theo quy ước ví dụ, khoảng hiệu lực gồm cả hai đầu, kết thúc NULL là còn mở. Loại và báo riêng ngày đảo. Tại ngày chốt phải kiểm số bản ghi khớp trước khi chọn một dòng. Nếu khớp nhiều dòng, giữ bằng chứng để rà soát.
- Bài 3.18 dùng toàn bộ hồ sơ gốc, ngày nghỉ việc giả định là ngày đầu không còn làm. Đầu kỳ lấy cuối ngày trước kỳ, cuối kỳ lấy cuối ngày cuối tháng. Tỷ lệ mẫu bằng số nghỉ trong kỳ chia trung bình hai mốc, nhân 100. Mẫu số 0 trả NULL. Nêu rõ giả định mỗi hồ sơ một đợt làm việc. Kiểm đầu kỳ cộng mới trừ nghỉ bằng cuối kỳ.
- Bài 3.20 dùng dữ liệu gốc và luật đơn giản hóa ở mục 4 hồ sơ công ty. Kiểm ngày phép thuộc kỳ, tránh đếm đôi và xác minh hai trường hợp NV013, NV032 ghi dư một ngày theo mục 6. Giữ kết quả này trong bằng chứng kiểm, không tiết lộ trong đề.

## Tiêu chí kiểm và giới hạn

- Với 3.21, kiểm trước, đúng và sau ngày chuyển phòng, cùng một người không chuyển. Tổng người có thể đúng trong khi số từng phòng sai. Bàn giao gồm ngày chốt, luật, mã mẫu, kết quả mong đợi và thực tế, truy vấn tái hiện và điểm chưa xác minh. Chấm SQL bằng cơ chế hiện có, dùng mẫu tự kiểm cho diễn giải.
- Đối chiếu từng đề với kiến thức đã giảng. Cập nhật hồ sơ công ty, phân biệt dữ liệu gốc với ví dụ. Người biên soạn chọn mã, ngày và số dòng cụ thể sau khi đối chiếu nguồn. Không suy ra lịch sử toàn công ty từ phòng hiện tại.
- Rà mục lục, tiền đề, liên kết trong bài, slug, YAML, ID đề, tài nguyên, test và lịch sử đổi bài ở src/data/lesson-moves.mjs. Giữ tiến độ theo nội dung tương đương, không chuyển điểm hai bài bị bỏ sang bài mới trùng số. Kiểm đường dẫn cũ và tránh vòng chuyển hướng. Không đổi tiến độ Arcade.
- Theo docs/bien-soan.md và docs/quy-uoc.md mục 4–5, kiểm source, build, HTML, UI, SQL và dữ liệu riêng, review độc lập bài bị tác động và review tích hợp. Kiểm hồi quy các bài giữ lại. Chưa có bằng chứng chạy SQL hoặc build ở bước thiết kế. Ngoài phạm vi là sửa phần 2, triển khai phân hệ HRM thật, thay công thức lương thật, push và deploy.
