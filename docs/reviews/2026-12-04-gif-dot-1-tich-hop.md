# Review tích hợp GIF đợt 1 — 2.1, 2.2, 2.3

## Kết luận trong phạm vi được giao

Chưa thấy lỗi có căn cứ trong renderer, chuyển cảnh và tài nguyên đã kiểm. Đây không phải kết luận nghiệm thu UI hay SQL live; các kiểm đó được tách dưới đây. Review tập trung tích hợp bộ dựng và ba unit, không thay review độc lập toàn bài, bài tập và tiền đề từng đề.

## Những gì đã tự kiểm

- **Source và dữ liệu bước:** đối chiếu `single-table-scene.mjs`, CSS, ba scene, ba script dựng và `check-single-table-scene.mts` với query/steps ba bài. `prepare` kiểm thứ tự mệnh đề, query, cột nguồn, bốn dòng mẫu, kết quả lọc/chọn và bảng kiểm điều kiện; mỗi manifest khai cả JS/CSS dùng chung. Với 2.1, dữ liệu FROM dùng `SELECT *` đủ 12 cột, ảnh ghi rõ trích 4/12 cột; bốn mã và giá trị còn nguyên khi thu `GioiTinh`, rồi đổi ba tiêu đề. Đây là SELECT ba cột của câu chính, không phải cảnh chạy SELECT * ở đầu ra.
- **Lần các điều kiện:** 2.2 cho NV001/KT trượt, NV002, NV003 và NV020/KD đạt; NV020 vẫn `Đã nghỉ`, trích 4/48 thành 3/14. 2.3: NV002 đúng phòng nhưng ngoài khoảng ngày, NV030 sai phòng nhưng đúng ngày; NV003 và NV043 đạt cả hai. Những giá trị này khớp query và steps trong MDX; tổng toàn bảng là số trong steps, chưa tự đối chiếu database.
- **Ảnh đã giải mã:** xem ba bảng khung 720 px được giao trong `temp/gif-dot-1/`. Ở những mốc được cung cấp, hàng bị loại mờ/thu, các hàng đạt dồn trong cùng bảng, sau đó cột ngoài SELECT thu lại và bí danh hiện khi cột đã ổn định. Ở 2.2, trạng thái sau WHERE và đầu SELECT giữ cùng ba mã và năm cột; ở 2.3 giữ NV003/NV043 cùng năm cột. Các chữ, ngày, dấu tiếng Việt ở các khung này đọc được. Chỉ xem các mốc trong bảng khung, không tự xem trọn vòng chạy hay mọi khung.
- **Tài nguyên:** đọc từng GIF bằng Pillow, đối chiếu SHA-256 mọi file với manifest: cả ba bộ khớp. Tự so pixel ảnh tĩnh với khung GIF tại mốc do script khai: tất cả khớp; poster trùng file `from.png`. GIF lần lượt 19/29/30 khung, 7350/12050/14850 ms. Kiểm này không chứng minh fingerprint nguồn hợp lệ hoặc tái lập renderer.
- **Lệnh dựng:** `package.json` và `scripts/animations/README.md` ghi đúng ba lệnh `npm run render:select-gif`, `npm run render:where-gif`, `npm run render:conditions-gif`; README nêu phải dựng lại cả ba khi đổi nguồn chung. Không tự chạy lệnh dựng vì chỉ được ghi report.
- **HTML đã build:** chỉ xác nhận ba file `dist/bai/.../index.html` có tham chiếu GIF tương ứng; chưa kiểm đầy đủ nội dung HTML, bảng từng bước hay hành vi trang.

## Bằng chứng tác giả và giới hạn

Gói giao cho biết tác giả đã chạy 650 tests, astro check, build, check:dist và kiểm hình học Chrome, đồng thời build khớp hash hiện tại. Tôi không chạy lại các phép đó, không tự kiểm log hay xác nhận toàn bộ phụ thuộc, nên ghi đây là thông tin được giao chứ không nhận là kiểm độc lập. Không mở browser, không chạy SQL/API. Vì vậy chưa xác minh UI 390 px, bàn phím, Dừng/Phát lại, tắt JavaScript, giảm chuyển động, lỗi tải ảnh, hay SQL live. Chưa tự kiểm fingerprint tính lại hoặc thử sửa nguồn để xác nhận build báo tài nguyên lỗi thời. Những kiểm này vẫn cần bằng chứng phù hợp trước khi nghiệm thu; không dùng trạng thái Ready thay thế.

Phiên bản: base `9d81ff1` cộng diff làm việc được giao, gồm ba file mới chưa track. SHA-256 lúc kiểm: `single-table-scene.mjs` `739da62bebd6d31fca2567bd3d08f53c4ab2870329f1602d78ec06cc69684de0`; CSS `8675e940b0278b9442bff9ed5d00710465ed31b28304827e8b4d165556958450`; file kiểm hình học `fe73799abb8da1456d5d40c891a323ec00d0ff1098fa4cc51ef522eaf1abe7eb`. Manifest 2.1 `7f925070c9c988e70d7180a3024b978fea435caa4213c6f371c463224f23c849`, 2.2 `711f0711b953da241e776cac77b815353fcf1ce5174809a73f37047ee9b80c3b`, 2.3 `38e655d9a8ffc20c3bca40988395e0dccf7b80e283c87c6a770fa1a20740ef10`. Hash hiện tại không chứng minh riêng lần chạy trước đã dùng các file này. Cấu hình reviewer được giao Terra/high trong ngữ cảnh mới; không có bằng chứng độc lập về model thực tế trong phiên.
