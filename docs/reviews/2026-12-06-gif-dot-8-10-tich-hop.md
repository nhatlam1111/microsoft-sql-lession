# Review tích hợp GIF đợt 8–10 · 06/12/2026

## Kết luận

Trong phạm vi review tích hợp được giao, chưa thấy lỗi trọng yếu cần chặn. Chấp nhận nội dung và bằng chứng theo giới hạn bên dưới; không coi kết luận này là xác nhận đã tự chạy SQL, xem ảnh động hay thử giao diện. Các mục 10a–10c trong plan hiện còn ô chưa đánh dấu; trạng thái đó không thay cho bằng chứng kỹ thuật hoặc quyền push/deploy.

## Quan sát trực tiếp từ source và diff

- Diff snapshot sau đợt 1–7 chứa 14 manifest tương ứng 3+2+1+2+3+3 unit của 3.13–3.16, 3.18–3.19; các nguồn, MDX và test có liên quan. Không thấy diff manifest/nguồn của unit cũ trong snapshot; phạm vi kiểm này không tự chứng minh từng hash ảnh nhị phân ngoài snapshot. 3.18 có ba entrypoint riêng; input dùng `sourceStory`, CASE và PIVOT dùng `matrixStory` và scene xoay riêng. Đây là nguồn dùng chung trong ba unit 3.18, không phải thay renderer chung của các unit cũ. CSS `LessonLayout` được cung cấp bằng diff riêng, thêm `min-width: 1024px` dưới 1024px; ảnh hưởng đến mọi bài dùng layout, không chỉ 14 player.
- 3.17 vẫn là đề cương `kind: summary`, không có player; storyboard ghi rõ dãy giả định và điều kiện chờ SQL/dữ liệu/kết quả của bài. Với 10, 20, 20, 40: ba trên bốn dòng ≤ 20 nên hai dòng 20 có CUME_DIST 3/4; hạng 2 cho PERCENT_RANK (2−1)/(4−1)=1/3. Vị trí liên tục 3,25 nội suy từ 20 đến 40 được 25; ngưỡng rời rạc đầu tiên có tỷ lệ tích lũy ≥ 0,75 là 20. Không nhầm hai ngưỡng hoặc coi mẫu là kết quả lương thật.
- 3.19 nêu rõ một nhóm CCCD gồm hai hồ sơ, hai hồ sơ thiếu email và một hợp đồng sai thứ tự ngày; không cộng chúng thành số người. Bước đầu che CCCD và email theo chú thích; hai bước cuối CCCD cùng Result hiển thị đầy đủ giá trị mẫu, và lời dẫn nói rõ điều đó. Không diễn giải việc che hình là che toàn bộ bài. Các giá trị email thiếu minh họa là NULL; chuỗi rỗng/khoảng trắng là nhánh điều kiện, không giả vờ có trong mẫu.
- Chưa làm lại từng đề: đây là review tích hợp sau các vòng riêng; không mở đáp án và không khẳng định đã kiểm tiền đề từng đề trong lượt này.

## Bằng chứng được giao, không phải phép thử của reviewer

- Hồ sơ 8, 9, 10a, 10b ghi tách SQL chỉ đọc, ảnh giải mã, HTML và UI. Theo hồ sơ, 3.18 kiểm ma trận ba tháng với 12 và hai NULL, và thử dừng một trong ba player khi hai player còn lại phát. 3.19 kiểm 48 hồ sơ → 47 nhóm → 1 nhóm, 55 hợp đồng → 1, và điều khiển độc lập ba player. Những nhận định SQL và tương tác này dựa vào hồ sơ, không do reviewer tự chạy.
- `final-test.log` ghi 72 tệp/665 test đạt; `final-check.log` kết luận 0 lỗi, 0 cảnh báo và 10 gợi ý; build ghi 204 trang và `final-dist.log` 286 trang/4.764 liên kết. Inventory ghi 28 đường vào từ trang chủ, 36 GIF, 187 tệp asset cũ không đổi; log ảnh giải mã và fingerprint là bằng chứng do tác giả cung cấp. Tôi không tái chạy hoặc đối chiếu độc lập mọi hash/khung.
- `final-native-390.log` và script đi kèm ghi bản compiled, không tiêm CSS, mở chi tiết bằng Enter, cuộn đến ô khóa và mở ảnh gốc 1080px trên trang nguyên vẹn. Hai lần giả lập chạm 390 cho 3.18/3.19 có CSS viewport 1024, figure 424px; lần 3.16 là viewport CSS 390, figure 424px. Log desktop ghi figure 424/680/720px ở 1024/1280/1440px. Các số này hỗ trợ sửa lỗi figure rộng 0 trong các trường hợp đã thử, không chứng minh giao diện responsive hoặc mọi nội dung trên mọi thiết bị. Cuộn ngang và cảnh báo thiết kế cho máy tính là giới hạn của bố cục hiện tại.

## Giới hạn

Không chạy browser, SQL hay API; không xem vòng GIF hoặc kiểm lại toàn bộ 28 đường bằng tay. Không xác minh độc lập danh sách đầy đủ fingerprint trước/sau từ bản nhị phân, cũng không đọc report reviewer cũ. Cần kiểm lại bằng chứng tương ứng nếu MDX, nguồn dựng, phụ thuộc, layout hay dữ liệu thay đổi. Cấu hình reviewer được giao là gpt-6.1-terra/high, ngữ cảnh mới; công cụ không cung cấp bằng chứng xác minh model thực tế.
