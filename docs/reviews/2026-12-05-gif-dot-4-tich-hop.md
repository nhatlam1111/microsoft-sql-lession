# Review tích hợp GIF đợt 4 · 3.1–3.3 và ảnh hưởng 3.4–3.6

## Kết luận

- **Spec:** Trong phạm vi source, manifest và các khung 720 được giao, không thấy sai lệch có căn cứ với các yêu cầu của brief. Các cảnh chính đã thể hiện phép tổng hợp, gộp và lọc nhóm như yêu cầu. Đây không phải xác nhận toàn bộ GIF đã được xem liên tục.
- **Chất lượng tích hợp:** Không có finding cần sửa dựa trên phần đã tự kiểm. Chưa đủ căn cứ kết luận toàn bộ kiểm phát hành đạt: chưa tự chạy test/build/typecheck, chưa kiểm HTML đã build, UI, SQL live, màn hình 390 px hoặc toàn bộ frame GIF. Lỗi typecheck được tác giả báo ở script kiểm đợt 3 đang được xử lý; không suy ra hiện đã hết lỗi.

## Phần tự kiểm độc lập

- Đối chiếu brief, source ba story, `group-scenes.mts`, `in-place-table.mjs`, `scene.html`, `render-level-three.mts`, `story-types.mts`, manifest và các ảnh tổng hợp khung 720 đã giao với diff từ base `9d81ff1`. Ảnh được cung cấp sẵn; không tự giải mã lại GIF, nên không khẳng định bộ ảnh bao trùm mọi frame hay tự chứng minh ảnh tổng hợp xuất từ GIF hiện tại.
- **3.1:** Chín dòng đầu vào nhìn được; 2.0 và 1.0 dẫn tới CASE cho COUNT lần lượt 1 và NULL, CASE cho SUM lần lượt 2.0 và 0.0. Các khung thể hiện đủ các giá trị CASE, loại bốn NULL, và khung nối phép tính với ô kết quả. Tự cộng chín giá trị được 16.0; năm đơn đạt và tổng ngày đạt 12.0; bảy chỉ tiêu hiển thị. AVG 16/9 làm tròn 1.78. Kết quả dọc được caption mô tả là cách trình bày một dòng bảy cột.
- **3.2:** Hai nhóm BGD, NS đủ 2 và 5 hồ sơ; gộp dọc khóa, giữ dòng chi tiết, thêm dòng COUNT và thu dòng chi tiết; bốn nhóm khác vào bảng trước ORDER BY. Nhãn chuyển từ trích 2/6 sang đủ 6/6; cảnh trung gian có các dòng mới đang vào. Các số 2+5+7+13+10+8 = 45.
- **3.3:** NV020 rời bảng trước khi nhóm. KD 13 và IT 10 gồm 23 dòng chi tiết; mỗi thành viên được đánh dấu +1, dòng đếm được chèn, sau đó thu chi tiết. Bốn nhóm còn lại được thêm cùng đổi phạm vi; HAVING giữ KD (13 > 10) và loại IT (10 > 10 sai). Sáu số 13+10+7+2+8+5 = 45. Tính đúng theo dữ liệu minh họa không chứng minh mã nhân viên hay số liệu khớp database live.
- **Phụ thuộc bộ dựng:** Ba manifest 3.1–3.3 có `group-scenes.mts`, `in-place-table.mjs`, source unit, `scene.html`, renderer, token, font và các nguồn dùng chung được khai báo. `scene.html` chỉ nạp `in-place-table.mjs` khi có layout; các unit 3.4–3.6 không dùng layout này nên việc thiếu hai nguồn đó trong manifest của chúng không tự thân là thiếu phụ thuộc. Source chung `scene.html` và renderer đều nằm trong manifest 3.4–3.6. Chưa thực hiện thử nghiệm sửa giả lập để kiểm cơ chế báo stale.
- **Ảnh xuất:** Tự tính SHA-256 từng ảnh được manifest liệt kê: 3.1 7/7, 3.2 10/10, 3.3 11/11 khớp manifest. Tự so từng ảnh trong baseline `temp/gif-dot-3/3-4-3-6-before-dot-4.json` với file hiện tại: 3.4 8/8, 3.5 7/7, 3.6 7/7 khớp. Đây là so sánh byte với baseline được giao, không chứng minh độc lập quá trình dựng lại hoặc kiểm UI. Fingerprint manifest 3.4–3.6 đã đổi so với baseline, như dự kiến khi nguồn chung đổi.

## Bằng chứng tác giả và giới hạn

Tác giả báo 651/651 test, build, check:dist và Pillow đã chạy; reviewer không chạy lại và không có bằng chứng phiên bản/log đủ để tự xác nhận các kết quả đó. Tác giả báo typecheck lỗi ở script kiểm đợt 3, một lượt khác đang sửa; cần kiểm lại trên phiên bản cuối cùng và ghi bằng chứng phù hợp. Không đánh đồng nhận xét này với lỗi nội dung ba GIF.

Không mở browser, không chạy SQL/API, không xem report cũ hoặc seed, không sửa sản phẩm/test/Git. Không review lại từng bài MDX/YAML hay bảng tiền đề từng đề vì gói này giao review tích hợp bộ dựng, MDX/YAML không đổi; không dùng ảnh để nhận đã kiểm HTML, điều khiển, bàn phím, giảm chuyển động, tải lỗi hoặc trải nghiệm 390 px. Khi source, dữ liệu, token, font hay renderer đổi, cần kiểm lại theo tác động và khóa phiên bản/phụ thuộc tương ứng.

Reviewer được giao cấu hình gpt-6.1-terra/high với ngữ cảnh mới; công cụ trong lượt không cung cấp bằng chứng xác minh model thực tế.
