# Review tích hợp độc lập — bản GIF sau sửa

## Kết luận và phạm vi

Không phát hiện lỗi trọng yếu trong phần đã trực tiếp kiểm dưới đây. Đây là review tích hợp chọn mẫu, chưa đủ để xác nhận mọi khung chuyển động của bản cuối; đặc biệt chưa tự xem khung nội suy JOIN của đúng GIF cuối. Cần giữ kiểm đó trong gói nghiệm thu kỹ thuật.

Phiên bản: HEAD `9d81ff1344bb9fd860162c3868d90b813e007f67` và working tree local; ảnh thực tế trong `public/lesson-animations`. Reviewer được giao cấu hình `gpt-6.1-terra`, high, ngữ cảnh mới; công cụ không cung cấp bằng chứng xác minh model thực tế. Không dùng report review cũ.

## Tự kiểm

- Đọc §2.6a, §4.4–4.5 và kịch bản 3.3. Đối chiếu ảnh tĩnh public 3.3: sau WHERE còn 23 mã, nhóm KD có 13 mã và 13 dấu +1, IT có 10 mã và 10 dấu +1; hai số giữ lại khi bốn nhóm còn lại đi vào, tổng sáu nhóm là 45. Ảnh giải thích vì sao IT không qua `> 10`. Các mã trong hai khung đếm khớp các mã tương ứng ở khung sau WHERE và GROUP BY đã xem. Đây là đối chiếu ảnh và source, không phải kiểm SQL live.
- Mẫu public 3.5: ba cặp của NV021 thành ba dòng, sau đó NV048 và NV047 có `NULL` ở MaHD; nhãn phạm vi tại khung cuối là 5/57 dòng. Khung 3.15 được xem cho thấy đối chiếu MaNV và hai kỳ của NV001 với cùng phòng KT. Mẫu 3.8 UNION giữ hai nguồn riêng và chỉ rõ NV005 có ở cả hai nhánh. Chưa kiểm toàn bộ diễn tiến hoặc mọi cặp trong năm GIF JOIN.
- Tự tính SHA-256 mọi tệp được liệt kê trong 36 manifest public: không có tệp thiếu hoặc sai hash; cả 36 khai báo `scripts/animations/animation-palette.css`. Hai stylesheet scene cùng import palette. Kiểm này xác minh hash tệp đầu ra và sự có mặt của phụ thuộc, chưa tự tính lại fingerprint đầu vào.
- Source renderer 2.1–2.3 chọn ảnh theo `state`, `start`/`settled`, không neo bằng mốc cố định. Ảnh từ phép thử thay thời lượng trong `temp/gif-fix/wave-2-mutations` cho thấy 2.1 còn đúng ba cột, 2.2 còn ba dòng KD và 2.3 còn NV003/NV043. Đây là bằng chứng thử nghiệm riêng, không suy ra đã tự chạy lại phép thử. Source font yêu cầu nạp UI/Code theo Latin và Vietnamese và kiểm lỗi; chưa tự chặn WOFF để kiểm đường lỗi.

## Bằng chứng được giao và giới hạn

`temp/gif-fix/integration/test.log` ghi 673 test qua; `check.log` ghi 0 lỗi, 0 cảnh báo, 10 gợi ý; `build.log` ghi 204 trang; `check-dist.log` ghi 286 trang/4.764 liên kết. Đây là kết quả tác giả cung cấp, không phải lệnh reviewer tự chạy. `encoded-final.log` ghi hash của các GIF public được mẫu kiểm; riêng 3.3 và 3.5 tự so sánh file trong `final-stage` với public có cùng hash. Log `recheck-join.log` dùng hash khác bản public cuối cho 3.4, 3.6 và 3.15 nên không dùng log đó làm bằng chứng xem chuyển động bản cuối.

Mã SHA-256 GIF public đã đối chiếu: 3.3 `9f8522ae028b6cf719215a269206614b3093c22b4d888f7427a53187d762328b`; 3.5 `05ed4d14e2ed89208075c86550dd7bcad66f45479a5e5616c2c4776cf44d172e`; 3.8 UNION `37541c05e0c350211ccf81d51836696d1642648218339a6e66603bc8a9a951c9`. Kiểm kê phiên bản đầy đủ tại `docs/verification/2026-12-06-gif-chuong-2-3-inventory.json`.

Không tự chạy SQL/API, build, test hay Chrome; không xác nhận HTML được build, tương tác bàn phím, giảm chuyển động, lỗi tải, khả năng đọc ở màn hình hẹp hoặc dữ liệu live. Không tái review toàn văn bài, YAML, đề và tiền đề từng đề. Những nội dung đó cần bằng chứng tương ứng, không suy từ việc manifest khớp hoặc từ kết luận review này.
