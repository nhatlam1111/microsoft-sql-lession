# Bằng chứng đợt 1: Arcade Trung cấp, key admin, hộp mã truy cập

- Spec: [2026-12-03-arcade-trung-cap-design.md](../superpowers/specs/2026-12-03-arcade-trung-cap-design.md); plan: [2026-12-03-arcade-trung-cap.md](../superpowers/plans/2026-12-03-arcade-trung-cap.md).
- Nhánh `feat/arcade-trung-cap`, ban đầu tách từ `origin/main` `b069e1c`, ngày 05/12/2026 rebase lên `origin/main` `3ed9c52` (đã có PR #14, #16). Bảng dưới ghi bản đã kiểm ở từng dòng; lượt kiểm cuối chạy trên nhánh đã rebase, gồm bản sửa theo review tích hợp ([report](../reviews/2026-12-03-arcade-trung-cap-tich-hop-review.md), [xử lý](../reviews/2026-12-03-arcade-trung-cap-tich-hop-disposition.md)).
- Review chương 3-1: [report](../reviews/2026-12-03-arcade-chuong-3-1-review.md), [xử lý](../reviews/2026-12-03-arcade-chuong-3-1-disposition.md).

| Nội dung đã kiểm | Lệnh hoặc cách kiểm và kết quả | Phiên bản | Giới hạn; khi nào cần kiểm lại |
|---|---|---|---|
| Test tự động | `npm test`: 671/671 đạt | nhánh đã rebase, `e30b8bd` | Đổi code, YAML hoặc test |
| Kiểu API | `npm --prefix api run typecheck`: không lỗi | `e30b8bd` | Đổi `api/` hoặc `src/lib` dùng chung |
| Kiểu site | `npm run check`: 0 lỗi, 0 cảnh báo (trước rebase còn 3 lỗi có sẵn ở `scripts/animations/render-order-top.mts`, PR #14 đã sửa) | `e30b8bd` | Đổi code site |
| Build và rò rỉ | `npm run build` (292 trang); `npm run check:dist`: OK, không có đáp án, `catches` hay dữ liệu chỉ có ở hidden test trong `dist/`; từ bản sửa review, số từ bốn ký tự cũng được kiểm | `e30b8bd` | Đổi YAML, trang Arcade hoặc `scripts/check-dist.mjs` |
| 6 bài chương 3-1 trên database thật | `npm --prefix api run check:arcade -- 3-1`: 6/6 đạt (đáp án khớp `expected`, mỗi `catches` qua hết unit test và trượt đúng hidden test, kết quả không phụ thuộc thứ tự chèn). Tác giả tính tay mọi `expected` | YAML tại `e30b8bd` (không đổi từ `53dacf8`) | Chạy trong transaction hoàn tác trên schema `dbo` của database `arcade`; đổi YAML thì chạy lại |
| HTML trang bài | `chon-hai-cot`: `Cơ bản · Bài 1/50`; `bao-cao-tong-hop`: `Bài 50/50`; `tam-ung-thang-9`: `Trung cấp · Chương 1 · Bài 1/6`; `bao-hiem-con-hieu-luc`: `Bài 6/6` | build `53dacf8` | Đổi `challengePlaces` hoặc `[id].astro` |
| API ở máy, bảng 5.2 của spec | `api/src/dev-server.ts` qua `arcade-tc-api`, mã học viên và mã admin sinh ngẫu nhiên lúc chạy, chỉ trong biến môi trường của tiến trình: `/arcade/me` trả `admin` đúng cho từng mã; mã học viên mở được bài đầu Trung cấp; `POST /arcade/run` bài 2 Trung cấp bằng mã học viên ra `403 locked`; mã admin đọc bài 2 thấy `unlocked: true`, `opened` gồm 4 hidden test, phản hồi không có `answer` hay `catches` | `32ca2d3` trở đi | Gọi trực tiếp bằng `curl` tới `localhost:7071` |
| Giao diện, site ở máy cổng 4323 | Menu Tiến độ có "Mã truy cập…"; hộp mở với focus ở ô nhập, "Chưa có mã", nút Xóa tắt; lưu mã học viên thì trang tải lại hai khối Cơ bản 0/50, Trung cấp 0/6; nút Đổi mã mở cùng hộp; lưu mã admin thì có nhãn "Chế độ admin", 56/56 bài mở; trang bài 2 Trung cấp ở chế độ admin có 4 test "(đã mở)", không có nút Mở test, Chạy thử ra kết quả 6 test; đổi sang mã học viên khi kết quả đang hiện thì kết quả biến mất, test về "(khóa)", bài báo chưa mở và nút Chạy tắt; Xóa mã đưa trang về ô nhập mã; mã sai bị báo "Mã truy cập không đúng" và bị xóa | `7601469` (sau hai bản sửa focus) | Browser pane của Claude desktop, Chromium. Phím F5 gửi qua công cụ không chạy câu lệnh; nút Chạy thử chạy đúng. Chưa thử trình đọc màn hình |
| Bàn phím | Escape đóng hộp; Tab chạy vòng trong hộp (5 phần tử); focus về nút Tiến độ khi mở từ menu, về Đổi mã khi mở từ trang | `7601469` | Hai bản sửa focus không có test tự động (không có jsdom) |
| Bề rộng | 1440 px: mỗi cấp một bản đồ, tiêu đề cấp, nút Làm tiếp. 390 px: phần nội dung rộng đúng 390 px; thanh trên cùng tràn tới 938 px nên trang cuộn ngang và hộp mã được canh giữa theo 938 px | `7601469` | Thanh trên tràn là lỗi có sẵn trên `main`, PR #15 sửa; sau khi rebase lên #15 phải kiểm lại hộp và menu ở 390 px |

| Bản sửa theo review tích hợp | Kiểm tay trên site ở máy: làm chậm `arcade/run` 6 giây rồi đổi mã khi đang chạy, kết quả muộn bị bỏ qua, nút không kẹt, câu đang gõ còn; cho `setItem` ném lỗi rồi lưu mã, menu báo "Trình duyệt đang chặn lưu dữ liệu…" và trang dùng mã trong bộ nhớ; Xóa mã từ Đổi mã đưa focus vào ô nhập mã; kéo chọn chữ ra nền không đóng hộp, bấm thẳng vào nền vẫn đóng | `e30b8bd` | Ba bản sửa giao diện không có test tự động (không có jsdom) |

## Ghi chú

- Lượt thử ở máy tạo một hồ sơ học viên trong schema `arcade` cho mỗi mã dùng một lần (lưu dạng băm SHA-256), qua API như mọi mã khác.
- Cổng 4321 đang có server Astro của phiên khác ở thư mục chính, nên site của nhánh chạy ở 4323; API ở máy đọc `DEV_SITE_ORIGIN` để cho phép nguồn đó.
- `.env` được chép từ thư mục chính sang worktree mà không mở nội dung; `git check-ignore` xác nhận file bị bỏ qua.
