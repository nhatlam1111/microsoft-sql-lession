# Review tích hợp renderer GIF — 03/12/2026

Phạm vi: base `c1c3e042` và working copy tại lúc kiểm; `scene.html`, `story-types.mts`, `render-level-three.mts`, test liên quan, ảnh 3.1–3.3 và fingerprint/phạm vi 3.4–3.6. Reviewer được cấu hình gpt-6.1-terra/high, ngữ cảnh mới; không có bằng chứng độc lập xác minh model thực tế.

## Finding

- **Ảnh 3.3, cảnh đếm nhóm trích từng đoạn** (`scripts/animations/level-three/3-3-having.mts:15-16,30`; GIF khung 15 và 20): bảng ghi “Đã đếm 9 hồ sơ” nhưng tại khung 20 chỉ thấy 7 thành viên KD (các số đếm 7–9 và bốn dòng còn trống); không nêu đang thấy 7 trên tổng 13, còn 6 ở ngoài hình. Nhóm IT cũng chỉ thấy 5 trong 10. Người học không tự đối chiếu được tổng nhóm với phần đang nhìn, dễ hiểu nhầm con số đang đếm là số dòng hiển thị. Mục 2.6a yêu cầu ghi rõ số thành viên đang thấy và số còn lại khi trích nhóm. Đề xuất bổ sung phạm vi trích cho mỗi nhóm trong các cảnh đếm; giữ nhãn số đã đếm để phân biệt tiến độ với quy mô nhóm.

## Phần giữ được

- Các khung thực GIF 3.1 ở 720 px cho thấy khung bao chín dòng hoặc chín giá trị, đường nét đậm có nhãn COUNT(*), SUM, AVG, MIN, MAX; COUNT biểu thức phân biệt 1 với NULL và giữ các kết quả đã tính. Mũi tên hoàn thành đi tới hàng kết quả tương ứng; đây là kiểm hình, không xác nhận số liệu live.
- Khung thực 3.2 và 3.3 ở 720 px: cảnh tổng hợp bao các thành viên nhóm đang xét; ô khóa gộp giúp thấy các dòng cùng nhóm. Kiểm theo ảnh trích mỗi 5 khung, không phải toàn bộ từng khung.
- `drawAggregate` đặt khung từ `from`, nối tới hàng chứa ô `to`; test source kiểm tham chiếu nhóm và kết quả. Test có phụ thuộc seed nên reviewer không chạy theo giới hạn được giao.
- Diff manifest 3.4–3.6 chỉ đổi fingerprint, hash ảnh không đổi; source chung nằm trong danh sách phụ thuộc. Điều này phù hợp khả năng ảnh đầu ra không đổi, nhưng chỉ từ diff/hash không chứng minh đã dựng lại ảnh sau đổi source. Không kết luận ảnh bị lỗi hoặc đã được kiểm mới.

## Bằng chứng và giới hạn

Đã đọc source/diff và trích khung thực GIF bằng Pillow, thu về 720 × 480; không kiểm SQL/API live, HTML build, tương tác UI, màn hình hẹp, hay mọi khung hình. Không kiểm từng đề bài, theo phạm vi tích hợp; không có bảng tiền đề đề bài vì không được giao review đề. Không chạy test vì test import seed. Hash SHA-256 ảnh: 3.1 `ef04a2e710859b0d585c1bd8b327d900111db1f84ff26e96d89446e612d8d6b8`; 3.2 `fb4e25102caa1dbb2bedd44dd5f244030ea4986e962554a594a940e3952b5a72`; 3.3 `52c5584cd83bac5cc1adf98e7af66aefbfa49874e4546ad3a4015bb640e9b8ae`. Hash `scene.html`: `b581cfa402ab35631ddf86b5f7fcc07629c2ba43b3091b42c7105152ccc8deba`. Kết luận cần kiểm lại khi các ảnh hoặc nguồn liên quan đổi.

## Bổ sung: tự làm đề và câu tự kiểm trước khi đối chiếu

Đọc `temp/gif-123-questions.txt` trước, tự xác định cách làm; sau đó mới đối chiếu YAML 3.1 và Ghi nhớ/câu tự kiểm ba bài. Không chạy SQL, không chép đáp án SQL. Bảng dưới ghi tiền đề cần thiết, không khẳng định đã kiểm toàn bộ lời giảng hoặc các bài trước.

| Đề/câu | Cách suy ra và tiền đề cần tìm | Đối chiếu trong phạm vi đã đọc |
|---|---|---|
| 3.1-1 | Lọc chung trạng thái, phân biệt đếm dòng và đếm email khác NULL. | Khớp Ghi nhớ và YAML. |
| 3.1-2 | Lọc trạng thái và khoảng ngày, đếm cùng bốn hàm trên cùng phạm vi. | Khớp Ghi nhớ và YAML; cú pháp điều kiện ngày là tiền đề bài trước, chưa kiểm lại ở lượt này. |
| 3.1-3 | Lọc khoảng ngày, giữ kết quả nguyên của các hàm, không nhóm. | Khớp Ghi nhớ và YAML. |
| 3.1-4 | Đếm có điều kiện riêng theo trạng thái, đếm tất cả riêng; đếm điều kiện rỗng ra 0. | Khớp Ghi nhớ và YAML. |
| 3.1-5 | Lọc hai kỳ chung; đếm mọi dòng và dùng CASE cho phần đóng góp vào tổng. | Khớp Ghi nhớ và YAML; cú pháp IN là tiền đề bài trước, chưa kiểm lại. |
| 3.1-6 | Lọc ba phòng, tách email NULL và khác NULL; chuỗi rỗng khác NULL. | Khớp YAML; quy tắc NULL và CASE có trong Ghi nhớ, còn tiền đề cú pháp IS NULL/IN và chuỗi rỗng chưa kiểm lại. |
| 3.1 tự kiểm 1–4 | Số lượng bằng nhau nếu các giá trị SoNgay đều khác NULL; ví dụ ba giá trị cho số dòng 3, số giá trị 2, trung bình 1; SUM phạm vi rỗng trả NULL; ELSE 0 làm COUNT đếm thêm dòng không đạt. | Quy tắc khớp Ghi nhớ và phần trả lời; số 9 và 5/9 hiện trên GIF. Chưa kiểm schema live. |
| 3.2 tự kiểm 1–3 | Một trạng thái duy nhất không tách thêm nhóm; không có dòng thì không có nhóm; thêm mã nhân viên cho một nhóm theo cặp phòng/mã, và một hồ sơ mỗi nhóm nếu mã là duy nhất. | Khớp Ghi nhớ về tổ hợp nhóm và phần trả lời; tính duy nhất của MaNV là tiền đề cụ thể, chưa đối chiếu nguồn giảng/schema ở lượt này. |
| 3.3 tự kiểm 1–3 | WHERE xét dòng, HAVING xét nhóm; đổi biên giữ thêm IT có 10 theo GIF; HAVING trước SELECT còn ORDER BY sau SELECT về logic nên dùng alias được ở ORDER BY. | Khớp Ghi nhớ và phần trả lời; số nhóm dựa trên ảnh, chưa kiểm live. |

Chưa thấy mâu thuẫn giữa cách làm và các nguồn vừa đối chiếu. Do không đọc phần giảng/bài tiền đề, không thể kết luận mọi tiền đề đã được dạy đủ hoặc đánh giá toàn bộ chất lượng đề.

## Kiểm lại finding ảnh 3.3

Đã xem lại trực tiếp khung 15 và 20 của GIF mới ở 720 × 480. Khung 15 ghi KD hiện 6/13, còn 7 ở lượt sau; IT hiện 5/10, còn 5 ở lượt sau. Khung 20 ghi KD hiện 7/13, còn 6 ở lượt trước; IT hiện 5/10, còn 5 ở lượt trước. Số đã đếm được ghi riêng trên tiêu đề. **Finding gốc đã được xử lý trong hai khung kiểm lại**; không suy rộng thành kiểm toàn bộ khung hoặc SQL live. SHA-256 GIF mới: `0a0f0a6a7f00c7f81848f11da8363c27a41b9f94b3d498adc9770ea131a471f3`.
