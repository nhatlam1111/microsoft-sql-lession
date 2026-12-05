# Xử lý review tích hợp Arcade Trung cấp đợt 1

- Report gốc: [2026-12-03-arcade-trung-cap-tich-hop-review.md](2026-12-03-arcade-trung-cap-tich-hop-review.md), giữ nguyên.
- Reviewer: agent ngữ cảnh mới, cấu hình Claude Sonnet, effort high, phạm vi `b069e1c..7fc7b49`. Lượt đầu dừng vì hết hạn mức; cùng agent được gửi tiếp sau khi hạn mức hồi lại, không tạo reviewer thay thế. Không xác minh được model thực tế ngoài cấu hình.
- Bản sửa: commit "Apply the integration review of Arcade Trung cấp batch 1"; sau đó nhánh được rebase lên `origin/main` `3ed9c52` (đã có PR #14 và #16).

| # | Phát hiện | Xử lý | Căn cứ và kiểm |
|---|---|---|---|
| Important 1 | Kết quả chạy, nộp, mở test của mã cũ về muộn vẫn ghi vào trang của mã mới | Làm theo | `createLatest()` trong `src/lib/access-code.ts`; `ArcadeWorkspace` gọi `reset()` khi đổi mã và bỏ phản hồi `STALE`. Test "drops a reply that comes back after the code changed" hỏng trước, đạt sau. Kiểm tay: làm chậm `arcade/run` 6 giây, đổi sang mã học viên khi đang chạy; sau 9 giây trang vẫn "Chưa chạy", không kẹt nút, bài báo chưa mở |
| Minor 1 | Lần nộp cuối của mã mới có thể ghi đè câu đang gõ | Làm theo | Khi đổi mã, tính lại `hadDraft` từ bản nháp đã lưu. Kiểm tay: câu đang gõ còn nguyên sau khi đổi mã |
| Minor 2 | Trình duyệt chặn lưu thì mã mất, trang hỏi lại | Làm theo | `storeAccessCode` trả về có lưu được không và giữ mã trong bộ nhớ của trang; `readAccessCode` dùng mã đó; menu Tiến độ báo "Trình duyệt đang chặn lưu dữ liệu, nên mã chỉ dùng được đến khi tải lại trang." Test hỏng trước, đạt sau; kiểm tay bằng cách cho `setItem` ném lỗi |
| Minor 3 | Xóa mã khi mở hộp từ Đổi mã làm mất focus | Làm theo | `ArcadeHome` chuyển focus vào ô nhập mã vừa hiện. Kiểm tay: focus ở `ac-code-input` |
| Minor 4 | Kéo chọn chữ từ ô nhập ra nền làm hộp đóng | Làm theo | Chỉ đóng khi cú nhấn bắt đầu trên nền. Kiểm tay: kéo không đóng, bấm thẳng vào nền vẫn đóng |
| Minor 5 | Ruling Task 5 trong ledger lỗi thời | Làm theo | Sửa dòng ledger theo code cuối |
| Minor 6 | `check-dist` bỏ qua giá trị số chỉ có trong hidden test | Làm theo | Số từ bốn ký tự được tính; test hỏng trước, đạt sau; `npm run check:dist` trên toàn bộ build không báo nhầm |
| Minor 7 | Chú thích trong `ProgressMenu.tsx` nói sai | Làm theo | Sửa chú thích |

## Khuyến nghị và mục "Declined to judge"

- **Thứ tự deploy API trước, site sau:** cả hai workflow chạy khi push vào `main`, không chủ động xếp thứ tự được. Trong vài phút API cũ chưa có bài 3-1, trang 3-1 mới sẽ báo `unknown-exercise`; ghi vào phần phát hành để người làm khóa học biết, không đổi workflow trong phạm vi này.
- **Kiểm lại ở 390 px sau PR #15:** PR #15 chưa merge; giữ bước này ở Task 10 của plan.
- **Từ khóa của bài sau trong cùng cấp:** thêm test "uses no keyword a later lesson of its level teaches" cho 3-1 đến 3-4.
- Các mục reviewer không xét (nội dung từng đề, kết quả trên database, build ở `7fc7b49`, bề rộng, cấu hình Function App, giới hạn tần suất) đã có bằng chứng riêng hoặc ngoài phạm vi; build, `check:dist` và `check:arcade` được chạy lại sau rebase.

## Kiểm lại sau khi sửa (nhánh đã rebase)

`npm test` 671/671; `npm --prefix api run typecheck` sạch; `npm run check` 0 lỗi; `npm run build`; `npm run check:dist` OK (292 trang); `npm --prefix api run check:arcade -- 3-1` 6/6 đạt.
