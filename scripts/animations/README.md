# Dựng ảnh động luồng SQL

## Prompt giao việc

Dùng chung cho Sol và Terra. Điền phần trong ngoặc vuông, chọn một bài mẫu gần nhất với thao tác cần minh họa.

~~~text
Dùng course-author. [Thêm/Sửa] GIF bài [số bài, slug hoặc đường dẫn MDX].
Mẫu: [2.1 để theo dõi cột / 2.2 để theo dõi dòng / đường dẫn mẫu khác].
Cần nhìn thấy: [dòng/cột/nhóm nào, đi từ đâu đến đâu hoặc đổi ra sao, vì điều kiện nào].
Phạm vi sửa: [chỉ GIF / GIF và chèn vào bài].
Giữ nguyên SQL, dữ liệu bước, bài tập và component chung trừ phần được giao.

Đọc query/steps của bài, nguồn dựng mẫu và các mục quy ước mà docs/bien-soan.md chỉ cho ảnh động. Dùng lại renderer/theme/font/sprite/encoder phù hợp. Trước khi dựng, kiểm Python đã chọn import được Pillow và Chrome dùng được.

Lần một dòng/cột/nhóm từ nguồn tới kết quả. Chốt một dòng kịch bản: trước → đang biến đổi → sau, kèm số tổng, phần trích và cảnh giữ để đọc. Vẽ SQL, chữ và dữ liệu bằng mã từ query/steps. Với thao tác chuyển dữ liệu, khung giữa phải thấy phần dữ liệu đang di chuyển hoặc biến đổi; đích chỉ hiện phần đó khi thao tác hoàn tất. Đổi nhãn bước hoặc bật/tắt cả bảng chưa đạt.

Dựng GIF, ảnh bìa, ảnh tĩnh và manifest bằng lệnh của bài. Giải mã GIF đã xuất, ghép một ảnh gồm khung trước/giữa/sau cho các thao tác đã sửa. Kiểm hình ở 720 px và chế độ màn hẹp theo quy ước. Nếu có lỗi, sửa phần liên quan rồi kiểm lại.

Dùng lại bằng chứng khớp phiên bản và chỉ chạy kiểm, review theo tác động. Khi cần review bài, giao đề đã ẩn answer trước; mở đáp án sau khi reviewer ghi cách làm. Ghi ngắn kết quả, lệnh dựng và điều chưa kiểm vào hồ sơ bài.
~~~

Ví dụ điền dòng «Cần nhìn thấy» cho bài 2.2.

> NV001 mã KT bị loại. NV002, NV003, NV020 mã KD lần lượt trượt sang phải. SELECT thu cột GioiTinh và giữ nguyên các dòng.

## Dựng lại GIF bài 2.1–2.9

Cần Node 24+, Chrome, Python có Pillow và các dependency của repo. Chạy lệnh từ thư mục gốc.

| Bài | Lệnh |
|---|---|
| 2.1 | `npm run render:select-gif` |
| 2.2 | `npm run render:where-gif` |
| 2.3 | `npm run render:conditions-gif` |
| 2.4 | `npm run render:order-top-gif` |
| 2.5 | `npm run render:null-gif` |
| 2.6 | `npm run render:distinct-gif` |
| 2.7 | `npm run render:strings-gif` |
| 2.8 | `npm run render:dates-gif` |
| 2.9 | `npm run render:case-gif` |

`PYTHON` chọn executable Python. `CHROME_CHANNEL` mặc định là `chrome`. Bộ dựng đọc `query` và `steps` trong MDX, đối chiếu SQL hiển thị và gọi `checkFlow`. Khi SQL hoặc mẫu dữ liệu đổi, kiểm lại `select-scene.html` cho bài 2.1, `where-scene.html` cho bài 2.2, `conditions-scene.html` cho bài 2.3, `order-top-story.mts` và `order-top-scene.html` cho bài 2.4. Các bài 2.5–2.9 dùng `storyboard.mts`.

Bài 2.1 dựng từ `select-scene.html` ở 1080 × 532. Ba cột sáng lên và trượt cùng lúc vào vị trí theo danh sách `SELECT`. Khi các cột đã tới, `AS` đổi tiêu đề tại đích và hiện chồng tên cũ với bí danh lúc chuyển. GIF giữ danh sách gửi Kế toán để đọc trước khi lặp. Lệnh dựng lấy bìa và ảnh tĩnh từ các khung đã mã hóa trong GIF.

Bài 2.2 dựng từ `where-scene.html` ở 1080 × 540. `WHERE` đánh dấu ô `MaPB` rồi chuyển từng dòng đạt sang bảng bên phải. `SELECT` chuyển bốn cột từ các dòng đã lọc cùng lúc và `AS` đổi tiêu đề khi các cột đã tới đích. Bìa và ba ảnh tĩnh lấy từ GIF đã mã hóa.

Bài 2.3 dựng từ `conditions-scene.html` ở 1080 × 580. Với mỗi hồ sơ, `WHERE` cho thấy kết quả kiểm mã phòng và ngày rồi ghép bằng `AND`. Dòng đạt mới chuyển sang phải. `SELECT` chuyển bốn cột cùng lúc rồi đổi tiêu đề tại đích. Bìa và ba ảnh tĩnh lấy từ GIF đã mã hóa.

Bài 2.4 dùng khung 1080 × 680. Mẫu gồm sáu hồ sơ đầu sau `ORDER BY` và một hồ sơ đã nghỉ. `WHERE` xét từng ô `TrangThai` rồi chuyển từng dòng đạt. `SELECT` chuyển bốn cột theo tên nguồn trong cùng một nhịp, sau đó `AS` đổi tiêu đề tại đích. `ORDER BY` dịch nguyên dòng theo chiều dọc. Bảng bên phải minh họa giả định trùng ngày giữa `NV040` và `NV044`. Cảnh cuối dùng ngày trong dữ liệu bài, kẻ vạch sau `NV044` và chuyển cả khối năm dòng trên vạch.

Các bài 2.5–2.9 dùng khung 1080 × 720, cùng bố cục với các bài 2.2–2.4. Đặt SQL trên toàn chiều ngang và tô hồng mệnh đề đang xét. Dòng chú thích nằm ngay trên hai bảng. Bảng trái hiển thị đầu vào, bảng phải hiển thị kết quả. Viền cyan đánh dấu dữ liệu tham gia. Chỉ hiện giá trị đích khi chuyển động hoàn thành. `AS` đổi tên tại đích. `ORDER BY` làm nổi các cột khóa, ghi chiều xếp và đổi vị trí nguyên dòng.

Trong `SELECT`, các cột sao chép trực tiếp trượt cùng lúc. Bài 2.5 và 2.8 tiếp tục minh họa phép tính theo từng ô sau nhịp chuyển cột. Bài 2.6 giữ cặp `MaPB`, `MaCD` trên mỗi dòng để cảnh `DISTINCT` so cả cặp.

`render-flow.mts` dựng khung bằng Chrome với font Be Vietnam Pro và JetBrains Mono, rồi xuất GIF với `sheet_to_gif.py`. `select.css` giữ kiểu trình bày của các bài dùng bộ dựng này. Ảnh bìa và ảnh tĩnh được lấy từ GIF đã mã hóa. Ảnh bìa, ảnh tĩnh và manifest nằm cùng GIF tại `public/lesson-animations/<mã>`. Manifest khóa dữ liệu bước, phụ thuộc dựng và hash ảnh xuất. Bài 2.1 có thêm ảnh tĩnh đổi bí danh trong cùng bước `SELECT`.

## Dựng lại GIF bài 3.1–3.6

Các bài dùng cùng màu và font với bài 2.2–2.9. SQL ở trên hai vùng dữ liệu. Các vùng có thể chứa nhiều bảng để nhìn thấy cả hai phía của một phép kết. Đường nối cho biết ô nào góp vào cùng một nhóm hoặc khớp với khóa nào. Dữ liệu được đưa vào đích sau khi chuyển xong.

Chạy `node scripts/animations/render-level-three.mts <mã>` từ gốc repo.

| Bài | Mã | Phần cần kiểm khi sửa |
|---|---|---|
| 3.1 | `3-1-aggregate` | Chín đơn, bảy chỉ tiêu, hai nhánh `CASE` |
| 3.2 | `3-2-group-by` | Hồ sơ chung mã phòng tạo một nhóm, mỗi nhóm ra một dòng |
| 3.3 | `3-3-having` | Loại hồ sơ trước khi nhóm, loại cả nhóm sau khi đếm |
| 3.4 | `3-4-inner-join` | Mã phòng khớp dẫn tới tên phòng trong đúng dòng danh mục |
| 3.5 | `3-5-left-join` | Ba hợp đồng tạo ba cặp, hồ sơ thiếu cặp sinh `NULL` ở `MaHD` |
| 3.6 | `3-6-multi-join` | Mã nhân viên, ngày hợp đồng và kỳ lương cùng quyết định dòng cuối |

Kịch bản của từng bài nằm trong `scripts/animations/level-three`. Các cảnh mang chỉ số bước logic trong MDX. `move` chuyển một hàng, cột hoặc ô. `links` nối dữ liệu nguồn và `reveal` hiện kết quả khi phép nối hoàn tất. `reorder` đổi vị trí một hàng. `mergeColumn` gộp ô khóa của các dòng liền kề cùng giá trị. `parallelTables` đặt hai nhóm độc lập cạnh nhau và ẩn mũi tên giữa hai bảng. Lệnh dựng lấy bìa, ảnh cuối từng bước và ảnh của cảnh khai `still` từ GIF đã mã hóa, rồi ghi hash vào manifest. Với một thay đổi trong bộ dựng chung, chạy lại cả sáu lệnh để cập nhật fingerprint.

Với `WHERE`, dùng `batchWhere` để tô các dòng đạt và gạch các dòng trượt, rồi chuyển toàn bộ dòng đạt cùng lúc. Kết quả mang cùng các cột với bảng nguồn. Với phép tổng hợp, mỗi phần tử trong `aggregates` ghi các dòng hoặc các ô nguồn ở `from`, ô nhận kết quả ở `to` và tên hàm ở `keyword`. Các nhóm dùng chung một cảnh để những đường nối và kết quả hiện đồng thời. Bài 3.2 dùng hai khung cho BGD và NS. Bài 3.3 tăng chiều cao khung để chứa đủ thành viên KD và IT trong cùng bảng. Nguồn dựng và ảnh kiểm theo mục 2.6a của quy ước.

Bài 3.3–3.6 dùng `moves` với hàng `'all'` để chuyển nguyên các cột được chọn đồng thời. Bài 3.3 đổi bí danh `SoHoSo` sau nhịp chuyển. Bài 3.6 chuyển đủ năm cột của dòng `NV021` trong hình và để `KyLuong` ở nguồn.

## Kiểm sau khi dựng

- Giải mã GIF đã xuất. Xem trước, giữa và sau khi chuyển ở 720 px, đối chiếu ô ở đích, thứ tự dòng và trạng thái của ảnh tĩnh. Ở 390 px, kiểm bố cục và lối mở ảnh gốc hoặc bảng HTML để đọc số liệu.
- Build và kiểm link, kích thước ảnh, dữ liệu bước và điều khiển của giao diện. Chạy Astro preview ở port 4322 rồi dùng các script `check-*-browser.mts` và `check-lessons-2-6-2-9.mts`. Đặt `LESSON_PREVIEW_URL` khi cần.
- Bằng chứng SQL live lưu riêng. Khi đổi SQL hoặc số liệu, bundle script `verify-*-sql.mts` qua esbuild như ví dụ dưới đây. Dùng cấu hình hiện có, đọc dữ liệu và giữ credential khỏi log.

~~~sh
api/node_modules/.bin/esbuild scripts/animations/verify-select-sql.mts --bundle --platform=node --format=esm --packages=external --outfile=api/dist/verify-select-animation.mjs
node api/dist/verify-select-animation.mjs
~~~
