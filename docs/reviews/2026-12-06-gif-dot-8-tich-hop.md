# Review tích hợp GIF đợt 8 — 3.13–3.14

## Cách tự giải trước khi đọc bài và đáp án

- 4-2-1: Lọc trạng thái, chia theo loại, đánh số theo số ngày giảm và mã tăng; cuối cùng sắp loại và số thứ tự. Mã là khóa phá hòa cho các dòng cùng số ngày.
- 4-2-2: Lọc loại phép năm, tính hai hạng trên số ngày giảm trong toàn bộ tập; giữ các dòng bằng nhau cùng hạng, chỉ dùng mã để sắp đầu ra. Hai dòng hạng 1 khiến hạng kế tiếp lần lượt là 3 và 2.
- 4-2-3: Đánh số trong từng loại ở CTE trước khi lọc số thứ tự <= 3; lấy theo đúng thứ tự đầu ra. Giới hạn theo hạng không bảo đảm tối đa ba dòng nếu có đồng hạng.
- 3-14-1: Giới hạn hai kỳ trước, chia theo nhân viên, nhìn dòng trước theo kỳ, để NULL khi không có dòng trước. Cần kiểm tra tính duy nhất của kỳ trong mỗi nhân viên để bảo đảm thứ tự.
- 3-14-2: Chia theo nhân viên và sắp ngày bắt đầu, mã hợp đồng để phá hòa; FIRST_VALUE và LAST_VALUE cần xét khung, đặc biệt mở khung LAST_VALUE tới cuối nhóm.
- 3-14-3: Tính LEAD trên cả hai kỳ trong CTE theo từng nhân viên rồi mới lọc dòng tháng 8 ở ngoài. Dòng không có dòng tiếp theo trả NULL; dòng tiếp theo là dòng theo thứ tự, không tự bảo đảm đúng tháng 9 nếu phạm vi thay đổi.
- Tự kiểm: PARTITION ngăn trộn nhân viên; mã hợp đồng phá hòa ngày trùng. Chưa biết dữ liệu cụ thể của NV041/NV001, cần đối chiếu bằng chứng trước khi trả lời các giá trị.

## Nhận xét cần xử lý

- **3.13, lời dẫn ngay sau SQL chính:** “Sơ đồ bắt đầu từ đầu ra của CTE đã đánh số” không khớp GIF `3-13-row-number`: hình đầu là bảng `HopDong` chưa có `SoThuTu`, sau đó mới chia nhóm, sắp và đánh số. Trong khi bảng HTML bước `FROM` thực sự bắt đầu ở đầu ra CTE đã đánh số. Người mới có thể tưởng các thao tác trong GIF xảy ra sau khi CTE đã hoàn thành. Đề nghị nói rõ hình minh họa cả quá trình CTE, còn bảng từng bước bắt đầu từ đầu ra CTE rồi theo câu ngoài. Đây là lỗi lời dẫn, không phải sai kết quả SQL.

## Tiền đề từng đề và câu tự kiểm

| Đề/câu | Tiền đề trong phần luôn hiện | Đánh giá |
|---|---|---|
| 4-2-1 | 3.13 giải thích lọc trước cửa sổ, PARTITION, ROW_NUMBER, khóa phá hòa, ORDER BY ngoài; đoạn bài tập đổi sang LoaiNghi và MaDon | Đủ để chuyển sang đơn chờ duyệt; cú pháp Unicode và lọc trạng thái dựa trên bài trước. |
| 4-2-2 | 3.13 giải thích RANK/DENSE_RANK, bỏ PARTITION để tính chung, chỉ dùng ngày cho đồng hạng, mã cho trình bày | Đủ; thay ngày bằng SoNgay theo đoạn bài tập. |
| 4-2-3 | Ví dụ CTE + lọc ngoài, đoạn lấy tối đa hai dòng, giải thích MaDon | Đủ để đổi ngưỡng thành ba, không nhầm giữ hạng với giới hạn số dòng. |
| 3-14-1 | 3.14 giải thích LAG, phân nhóm, thứ tự kỳ, NULL tại biên; nói khóa MaNV/KyLuong xác định dòng | Đủ để thay cột ngày công bằng thực lĩnh. |
| 3-14-2 | Giải thích khung bao nhóm, FIRST/LAST; 3.13 giải thích ngày và mã hợp đồng phá hòa; 3.14 nhắc chọn mã hợp đồng | Đủ; cần áp dụng riêng từng nhân viên và giữ cả dòng. |
| 3-14-3 | Ví dụ CTE giữ hai kỳ, LEAD và lọc ngoài; bản thân đề mở rộng từ ba mã sang mọi mã | Đủ; không suy rằng LEAD tự phát hiện tháng lịch tiếp theo khi bỏ phạm vi hai kỳ. |
| Tự kiểm 3.13: phân nhóm/phá hòa; hai kiểu hạng; số dòng | Các đoạn cấu trúc và ví dụ hai cặp đồng hạng; giải thích giới hạn bằng ROW_NUMBER | Đủ, có giải thích vì sao. |
| Tự kiểm 3.14: NV041, giá trị cuối NV001, vị trí lọc | Giải thích đầy đủ hai biên khung, giá trị của từng mã và CTE | Đủ, câu trả lời khớp ví dụ. |

## Phần giữ được và đối chiếu đặc tả

- Nguồn ba unit 3.13 giữ phân vùng theo MaNV, thứ tự NgayBatDau giảm rồi MaHD giảm để phân định. Ví dụ đồng hạng đúng: RANK `1,1,3,3`; DENSE_RANK `1,1,2,2`; NTILE(3) `1,1,2,3`. Hai hạng chỉ dùng ngày, không đưa mã phá hòa vào khóa đồng hạng; số thứ tự và NTILE có mã để xác định vị trí. Mốc ngày là phạm vi chọn, không phải kết luận hiệu lực hợp đồng.
- Hai unit 3.14 giữ năm dòng qua phép tính; MaNV/KyLuong nhận diện dòng. NV001 tháng 8 đọc LEAD là 19, khung toàn nhóm có đầu 21 cuối 19; NV041 chỉ có một dòng nên LAG/LEAD NULL và hai biên là 10. Unit CTE giữ 19 trên dòng tháng 8 của NV001 sau khi loại dòng tháng 9. Đây là các bước logic minh họa, không khẳng định thứ tự thực thi vật lý.
- Đã xem năm contact sheet được giao, gồm các khung đầu, giữa và cuối: có chuyển động chia nhóm/đánh số, đồng hạng, di chuyển giá trị và lọc tại chỗ; giữ dòng được chọn, không thấy giá trị chuyển sang nhân viên khác tại các khung đã xem. Nguồn cho thấy mỗi câu được ghép một ID riêng: ba ID trong 3.13, hai ID trong 3.14. Đánh giá này không thay thử phát lại cả vòng hoặc kiểm tương tác ở từng kích thước.
- Phần giải thích chính xuất hiện trước SQL, nêu vì sao chia nhóm, phá hòa, chọn khung và đặt bộ lọc sau phép tính. Các bài tập nêu đủ chỉ dẫn chuyển từ hợp đồng/ngày công sang đơn nghỉ/thực lĩnh. Không phát hiện lỗi số học hoặc thiếu tiền đề bắt buộc khác trong phạm vi đã đối chiếu.

## Bằng chứng và giới hạn

- **Tự kiểm source/ảnh:** đã đọc brief, diff được giao, hai bài, năm story; xem năm contact sheet `temp/gif-dot-8/*-sheet.png`. Không tự chạy SQL/API, build, test hay browser; không đọc seed/secret hoặc review cũ. Reviewer được giao ngữ cảnh mới với cấu hình yêu cầu gpt-6.1-terra/high; không có bằng chứng độc lập xác nhận model thực tế.
- **Bằng chứng tác giả/nhóm:** `temp/gif-dot-8/tests.log` ghi 157 test đạt; `check-dist.log` ghi 286 trang/4605 link; brief giao build 204 trang. `temp/gif-batches-8-10-integration/8-typecheck.log` ghi 0 errors, 0 warnings và 9 hints. `browser-13-14.json` ghi đủ năm ID, số bước, still và hash HTML/GIF; tác giả báo đã kiểm Chrome. JSON một mình không mô tả từng thao tác bàn phím, JS tắt, giảm chuyển động, lỗi ảnh hoặc kết quả độc lập của từng nút; cần report tác giả bền vững để đối chiếu các phép kiểm đó. `temp/gif-dot-8/browser.log` là lần lỗi connection refused, không phải bằng chứng UI đạt.
- **SQL:** file kết quả SELECT do nhóm giao `temp/gif-batches-8-10-integration/sql-13-14.json` chứa kết quả câu 3.14, bao gồm NV001 và NV041, phù hợp các dòng được nêu; tôi không chạy truy vấn mới. Bằng chứng đã có cần gắn phiên bản source/dữ liệu/phụ thuộc và xác nhận khả năng tái dùng theo §4.4; hash ghi sau không chứng minh truy vấn cũ chạy trên bản hiện tại.
- **Chưa xác minh:** tại thời điểm đọc, `scripts/animations/level-three/window-scenes.md` chưa tồn tại; tác giả đang bổ sung. Chưa đối chiếu được phiếu cảnh này. Chưa tự kiểm HTML build, điều khiển độc lập, 720/390 px, bàn phím, tắt JS, giảm chuyển động, lỗi tải, poster/still so toàn bộ GIF hoặc toàn vòng ảnh giải mã. Log tác giả và contact sheet không thay các kiểm này. Kết luận chỉ giới hạn source và các khung đã xem; không suy ra trạng thái phát hành hay quyền push.
