# Kế hoạch hoàn thiện bài 3.17 · Hàm cửa sổ: thống kê

> Dùng `course-author` khi biên soạn và `sql-course-gif` khi dựng minh họa. Thực hiện theo từng đợt và đánh dấu khi có bằng chứng kiểm.

**Mục tiêu.** Người học dùng bốn hàm thống kê cửa sổ để đọc vị trí của một dòng, giải thích trường hợp bằng nhau và chọn cách lấy ngưỡng phân vị phù hợp.

**Cách làm.** Dùng một mẫu bốn dòng lương trong kỳ, có hai mức bằng nhau để lần cả bốn phép tính. Dùng lại nhịp giải thích trong storyboard với dữ liệu đã kiểm của bài. Bài tập chuyển từ tính cả tập sang tính theo từng phòng.

**Công cụ.** Astro MDX, YAML bài tập, SQL Server, bộ dựng AnimatedFlow hiện có, Vitest và Chrome preview.

**Căn cứ.** [Quy trình biên soạn](../../bien-soan.md) · [Quy ước §2.1, §2.6a, §3–5](../../quy-uoc.md) · [Khung bài có câu lệnh và kết quả](../../lesson-template.md#bài-có-câu-lệnh-và-kết-quả) · [Storyboard 3.17](../../../scripts/animations/level-three/3-17-window-statistics.md).

## Kết quả rà Chương 3 trước biên soạn

| Bài | Source trong workspace | Bản dựng local |
|---|---|---|
| 3.1–3.16, 3.18–3.19 | 18 bài `full`, mỗi bài có YAML thực hành và AnimatedFlow | Có đủ 18 trang bài |
| [3.17 · Hàm cửa sổ: thống kê](../../../src/content/lessons/3-17-thong-ke-cua-so.mdx) | `summary`, `noExercises: true`. Có storyboard riêng trên dữ liệu giả định | Trang hiển thị đề cương, chưa có bài tập hay GIF tích hợp |

Kiểm theo `num` và slug MDX để loại các trang chuyển hướng cũ. Ref `origin/main` đang có tại máy (`05e8e6e`) cũng có 18 bài `full` và một đề cương. Năm tệp test danh mục, nội dung, YAML, chuyển hướng, tiến độ và đọc unit chạy được 114/114. Phạm vi kiểm là source và bản dựng local hiện có. [Nghiệm thu GIF gần nhất](../../verification/2026-12-07-gif-chuong-2-3-sau-ra-soat.md).

## Phạm vi và tiền đề

- Giữ định danh `3.17`, slug `3-17-thong-ke-cua-so`, nhóm `A5` và tiền đề 3.13, 3.15. Dùng trang bài và đường thực hành hiện có. Phạm vi biên soạn là 3.17.
- Phải hiểu để làm bài. `CUME_DIST` tính tỷ lệ dòng có mức thực lĩnh nhỏ hơn hoặc bằng dòng đang xét trong cửa sổ sắp tăng dần. `PERCENT_RANK` lấy vị trí từ hạng và số dòng, với mẫu bốn dòng dùng `(hạng − 1)/(số dòng − 1)`. Hai dòng bằng nhau nhận cùng tỷ lệ và cùng vị trí tương đối. Phần đồng hạng nối với [3.13](../../../src/content/lessons/3-13-xep-hang-row-number-rank.mdx#vận-dụng-trên-cùng-tình-huống).
- Phải hiểu để làm bài. `PERCENTILE_CONT` có thể nội suy. `PERCENTILE_DISC` lấy giá trị đầu tiên có tỷ lệ tích lũy lớn hơn hoặc bằng mức yêu cầu. Cả hai dùng `WITHIN GROUP (ORDER BY ...)`. Dùng `OVER ()` cho cả tập đã lọc hoặc `OVER (PARTITION BY nv.MaPB)` cho từng phòng. Một ngưỡng lặp trên từng dòng trong cùng cửa sổ. Phần phân vùng nối trực tiếp với [3.15](../../../src/content/lessons/3-15-tong-hop-voi-over.mdx#cấu-trúc-mới-trong-bài).
- Cần nhận biết. `ORDER BY` cuối sắp bảng để trình bày. Giữ hai dòng bằng nhau trong cùng hạng bằng cách chỉ sắp theo `ThucLinh` trong hàm cửa sổ rồi dùng `MaNV` làm khóa phụ khi trình bày.
- Giải thích hai dòng bằng nhau và hai cách lấy P75 ngay trên trang. Drawer chứa bảng từng bước và chi tiết phép tính. Memo dùng để ôn. Công thức tổng quát và trường hợp ngoài mẫu chỉ đưa vào khi phục vụ mục tiêu hoặc đề đã chọn.
- Database khóa học chỉ đọc. Câu ghi trong bộ kiểm toàn khóa chạy qua runner hoàn tác theo §5. Push/deploy cần người làm khóa học đồng ý.

## Đợt 1 — Chốt truy vấn và bảng đối chiếu

- [x] Dùng tình huống chị Hạnh đối chiếu đúng bốn dòng `BangLuong` của kỳ `2026-09` gồm `NV046`, `NV017`, `NV039` và `NV035`. Ghi rõ phạm vi bốn dòng trong yêu cầu, khi đọc kết quả và trong minh họa. Mức tiền dự kiến theo [kết quả 3.15](../../../src/content/lessons/3-15-tong-hop-voi-over.mdx#đọc-câu-sql-qua-các-bước) lần lượt là 5.830.000, 15.693.000, 15.693.000 và 17.266.000 đồng. Giữ cùng kỳ và cùng thước đo khi nối phần thực hành.
- [x] Chạy câu chính và câu kiểm từng bước qua SQL Server chỉ đọc. Câu chính trả `MaNV, ThucLinh, TyLeTichLuy, ViTriTuongDoi, NguongLienTuc, NguongRoiRac`, sắp kết quả theo `ThucLinh ASC, MaNV ASC`. Thứ tự bên trong phép tính chỉ dùng `ThucLinh ASC` để giữ đồng hạng.
- [x] Đối chiếu bốn dòng theo bảng dưới. Tự lần dòng `NV017` đến hai tỷ lệ và hai ngưỡng. Kiểm `NV039` cho cùng kết quả ở hai tỷ lệ, P75 liên tục nằm giữa dòng thứ ba và thứ tư, P75 rời rạc lấy đúng mức tại dòng thứ ba. Lưu câu chạy, kết quả và phiên bản nguồn trong một hồ sơ lượt ở `docs/verification/`. Nếu số liệu live lệch mẫu, cập nhật đồng bộ truy vấn, giải thích và kết quả dự kiến trước khi dựng.

| MaNV | ThucLinh | TyLeTichLuy | ViTriTuongDoi | NguongLienTuc | NguongRoiRac |
|---|---:|---:|---:|---:|---:|
| NV046 | 5.830.000 | 0,25 | 0 | 16.086.250 | 15.693.000 |
| NV017 | 15.693.000 | 0,75 | 1/3 | 16.086.250 | 15.693.000 |
| NV039 | 15.693.000 | 0,75 | 1/3 | 16.086.250 | 15.693.000 |
| NV035 | 17.266.000 | 1 | 1 | 16.086.250 | 15.693.000 |

Bảng là giá trị kỳ vọng tính từ số liệu của bài 3.15. Khi đối chiếu, đọc `1/3` là giá trị gần đúng của cột trả về và giữ đúng kiểu số khi so kết quả.

## Đợt 2 — Biên soạn bài và thực hành

- [x] Chuyển [MDX 3.17](../../../src/content/lessons/3-17-thong-ke-cua-so.mdx) thành `kind: full`, bỏ `noExercises` và cập nhật mục tiêu, mô tả, thời lượng theo bản viết. Dùng khung truy vấn hiện hành. Giải thích cấu trúc mới từ việc xếp số trong Excel, rồi đặt SQL đầy đủ sát minh họa, tóm tắt cách ra kết quả, hiện `Result` và trả lời chị Hạnh trong phạm vi bốn dòng. Trước bài tập, thêm ba câu tự kiểm về hai dòng bằng nhau, hai ngưỡng khác nhau và vì sao cùng một ngưỡng lặp trên mỗi dòng.
- [x] Tạo `src/content/exercises/3-17-thong-ke-cua-so.yaml` với ba đề `query`, `ordered: true` và `<Exercises />` dưới mục Bài tập. Đề mô tả rõ kỳ, tập nguồn, thứ tự cột, sắp xếp và mức phân vị nếu có. Dùng bảng tiền đề dưới đây để nghiệm thu từng đề.
- [x] Ghi tình huống 3.17 vào mục 7 và bổ sung phạm vi xuất hiện của chị Hạnh trong mục 5 của [hồ sơ công ty](../../ho-so-cong-ty.md). Cập nhật `3.17 A5 full` trong [kỳ vọng danh mục](../../../tests/helpers/expected.ts) và thêm slug vào ca ba bài tập cửa sổ ở [tests/exercises.test.ts](../../../tests/exercises.test.ts). Giữ bài theo khung mới.
- [x] Dùng kiểm nội dung sẵn có để bảo vệ lời giảng và bài tập. Bổ sung ca tập trung vào bảng kết quả 3.17 nếu ca chung chưa bảo vệ được hai dòng bằng nhau, hai ngưỡng P75 và đối chiếu SQL–dữ liệu bước–Result. Chạy `npm test -- tests/content.test.ts tests/exercises.test.ts tests/curriculum-v2.test.ts tests/lesson-redirects.test.ts` và các tệp vừa bổ sung. Chạy `npm --prefix api run build`, `npm --prefix api run check:exercises`, sau đó `npm --prefix api run check:data` cho bộ kiểm toàn khóa có luồng ghi hoàn tác.

| Đề | Kết quả cần cho thực hành | Tiền đề phải tìm được trước đề |
|---|---|---|
| `3-17-1` · Vị trí trong kỳ | Mọi dòng `BangLuong` kỳ `2026-09`. Trả `MaNV, ThucLinh, TyLeTichLuy, ViTriTuongDoi`, xếp `ThucLinh, MaNV` tăng dần. | Cấu trúc mới và ví dụ dòng bằng nhau. Đổi tập đầu vào từ bốn mã sang cả kỳ. |
| `3-17-2` · Hai ngưỡng P75 của kỳ | Mọi dòng kỳ `2026-08`. Trả `MaNV, ThucLinh, NguongLienTuc, NguongRoiRac`, xếp `ThucLinh, MaNV` tăng dần. | Cú pháp `WITHIN GROUP`, `OVER ()`, ý nghĩa của `0.75` và số ngưỡng lặp trên mỗi dòng. |
| `3-17-3` · Hai ngưỡng P75 theo phòng | Kỳ `2026-09`, kết `NhanVien` theo `MaNV`, lấy mã phòng hiện lưu `IT` và `KT`. Trả `MaPB, MaNV, ThucLinh, NguongLienTuc, NguongRoiRac`, xếp `MaPB, ThucLinh, MaNV` tăng dần. | Phần Vận dụng đổi `OVER ()` thành `OVER (PARTITION BY nv.MaPB)` cho cả hai hàm phân vị. Phạm vi kết bảng và lọc phòng đã dùng ở 3.15. |

## Đợt 3 — Dựng minh họa và kiểm bản dựng

- [x] Cập nhật [storyboard](../../../scripts/animations/level-three/3-17-window-statistics.md) theo các mã và giá trị đã kiểm. Giữ hai dòng đồng hạng, lần chúng đến `3/4` và `1/3`, chỉ rõ vị trí nội suy `3,25` và dòng đầu tiên đạt `0,75`. Hiện hai ngưỡng cạnh đủ bốn dòng. Các nhịp tính thuộc cùng bước `SELECT` trong luồng logic. Bản HTML vẫn có lời giảng và bảng kết quả.
- [x] Gắn `AnimatedFlow` với `animation="3-17-window-statistics"` ngay sau SQL và lời dẫn. Dùng `query/steps` làm nguồn cho `scripts/animations/level-three/3-17-window-statistics.mts`. Chạy `checkFlow`, dựng bản xem thử bằng `node scripts/animations/render-level-three.mts 3-17-window-statistics temp/gif-3-17`, sau đó xuất đúng unit vào `public/lesson-animations/3-17-window-statistics/`. Kiểm bìa, ảnh từng bước, manifest, khung giữa chuyển động và số đọc được ở 720 px. Nếu đổi phụ thuộc chung, dựng và kiểm lại các unit phụ thuộc theo manifest.
- [x] Chạy tuần tự `npm test`, `npm run check`, `npm run build`, `npm run check:dist`. Đi từ danh mục đến đúng bài 3.17 và mở ba trang `bai-tap/1` đến `bai-tap/3`. Kiểm nhãn bản tóm tắt đã bỏ, SQL sao chép được, bảng HTML khớp Result, nút phát/dừng/phát lại, bàn phím và giảm chuyển động. Ở 390 px, đọc được bảng HTML và mở được ảnh gốc. Ghi riêng kiểm source, SQL/API, ảnh, HTML và UI.

## Đợt 4 — Review và bàn giao

- [x] Giao gói review cho một reviewer Codex `gpt-6.1-terra`, `reasoning_effort: "high"`, `fork_turns: "none"`. Giao đúng MDX/YAML, nguồn và phần tiền đề từng đề, quyết định đã chốt, diff hoặc phiên bản nguồn/build và đường dẫn report mới. Reviewer lần từng đề và câu tự kiểm trước khi xem answer, tập trung vào đồng hạng, hai P75, phạm vi bốn dòng và phép tính theo phòng.
- [x] Áp dụng review tích hợp riêng nếu lượt thực hiện tác động đến tiền đề nhiều bài, tiến độ, component/bộ dựng dùng chung hoặc runner theo §4.5. Kiểm đường bài cũ và tiến độ theo định danh hiện có; giữ nguyên các report gốc.
- [x] Xử lý từng finding trong hồ sơ lượt, kiểm lại đoạn sửa cùng kết quả và đề phụ thuộc. Chốt khi bài 3.17 là bài đầy đủ, ba đề chạy đúng trên runner, minh họa khớp SQL và kết quả, các kiểm theo tác động có bằng chứng và finding trọng yếu đã được xử lý. Ghi giới hạn còn lại cùng phiên bản nguồn và link report.

## Bàn giao

Đã hoàn thành các đợt trên bản dựng local. Chương 3 có đủ 19 bài đầy đủ. Hồ sơ ghi kết quả kiểm từng lớp, hai điểm đã sửa sau review và giới hạn kiểm ở màn hình hẹp. [Hồ sơ nghiệm thu](../../verification/2026-12-07-bai-3-17-thong-ke-cua-so.md).
