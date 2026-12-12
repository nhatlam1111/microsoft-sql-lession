# Chỉnh câu chữ chương 2 và 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chỉnh cách diễn đạt trong 28 bài SQL Server để người chỉ biết Excel cơ bản đọc dễ hơn, giữ nguyên nội dung và ý của từng bài.

**Architecture:** Biên tập từng bài MDX theo đoạn, đối chiếu với câu trước, câu sau và phần áp dụng cùng ý. Kiểm bản sửa từ diff đến HTML do Astro xuất.

**Tech Stack:** MDX, Astro, Vitest và các lệnh kiểm sẵn có của repo.

**Spec:** Yêu cầu của người làm khóa học “điều chỉnh lại câu chữ trong các bài học chương 2, 3 (giữ nguyên nội dung và ý trong bài)”. Áp dụng mục “Sửa chữ, không đổi nghĩa” trong [quy trình biên soạn](../../bien-soan.md) và mục 1, 2.2, 4.4 trong [quy ước](../../quy-uoc.md).

## Global Constraints

- Rà toàn bộ 9 bài chương 2 và 19 bài chương 3. Sửa các câu có thể viết rõ hơn. Giữ những đoạn đã rõ và tự nhiên.
- Lời văn có thể sửa gồm lời giảng, hội thoại tình huống, ghi nhớ, lời dẫn thực hành, câu tự kiểm và phần giải thích trong các khối mở rộng viết bằng MDX. Giữ nguyên câu hỏi cần giải, tiền đề và ý của đáp án.
- Bỏ câu dẫn rỗng, lời nhấn và ý lặp trong cùng đoạn. Dùng hành động cụ thể của người học hoặc mô tả thao tác SQL để giải thích. Giữ các vế chỉ điều kiện, thứ tự, phạm vi và nguyên nhân, kể cả khi chúng chứa từ phủ định. Giữ chức năng ôn tập của Ghi nhớ và câu tự kiểm.
- Giữ nguyên tên, số bài, frontmatter, URL, tiêu đề mục, liên kết, thứ tự các mục và vị trí kiến thức giữa phần hiện và phần mở rộng. Giữ tên bảng/cột, từ khóa SQL, công thức Excel và dẫn chứng bằng định dạng code theo quy ước.
- Giữ nguyên câu SQL, dữ liệu mẫu, nhãn cột và giá trị kết quả, cấu hình các khối MDX, mọi khối `AnimatedFlow` gắn ảnh dựng sẵn, tài nguyên ảnh/GIF, YAML bài tập, đáp án và bài luyện Arcade. Dữ liệu `query` và `steps` của `AnimatedFlow` tham gia kiểm fingerprint của ảnh.
- Dùng bộ kiểm hiện có. Trường hợp test kiểm một cụm từ cụ thể, đọc assertion và giữ cụm đó nếu có thể đạt mục tiêu biên tập bằng cách sửa câu xung quanh. Ghi riêng lỗi kiến thức phát hiện trong lúc rà để người làm khóa học quyết định phạm vi xử lý.

## Review Focus

1. Bài 2.3 và 2.8 dễ mất phạm vi áp dụng khi rút câu về ngoặc `AND`/`OR` và cách tính đủ năm. Kiểm bằng ví dụ và điều kiện gốc ở nhiệm vụ 1.
2. Bài 3.1 và 3.3 dễ đánh đồng đếm dòng với đếm giá trị, hoặc lọc dòng với lọc nhóm. Kiểm từng trường hợp trong lời giảng và phần tự kiểm ở nhiệm vụ 2.
3. Bài 3.5–3.9 dễ đổi đơn vị của một dòng khi diễn đạt lại phần kết bảng, gộp danh sách hoặc kiểm tồn tại. Kiểm số dòng và điều kiện giữ dòng ở nhiệm vụ 2.
4. Bài 3.13–3.19 dễ mất điều kiện đồng hạng, phạm vi cửa sổ, mốc kỳ hoặc đơn vị đếm. Kiểm các điều kiện trong lời giảng so với ví dụ gốc ở nhiệm vụ 3.
5. MDX có thể đổi dấu nháy trong `<summary>` hoặc để lộ backtick trong `Memo` dù build thành công. Kiểm HTML khớp source ở nhiệm vụ 4.

---

Các tên file MDX dưới đây đều tính từ `src/content/lessons/`. Kế hoạch này ghi luôn phạm vi, quyết định và bằng chứng của lượt sửa. Mốc trước biên tập là `0fb11af`. `npm test` tại mốc này đạt 705/705 test trong 74 file.

### Nhiệm vụ 1. Chương 2

**File:** `2-1-chon-cot-dat-ten-cot.mdx`, `2-2-where-loc-nhu-autofilter.mdx`, `2-3-and-or-in-between-like.mdx`, `2-4-sap-xep-va-top.mdx`, `2-5-null-o-trong.mdx`, `2-6-distinct-bo-dong-trung.mdx`, `2-7-ham-chuoi-tieng-viet.mdx`, `2-8-ham-ngay-tham-nien.mdx`, `2-9-case-when-ham-if.mdx`.

- [x] Đọc mỗi bài cùng mục Bài tập. Sửa phần lời văn theo phạm vi trên, ưu tiên câu chỉ người học cần đọc cột nào, lọc dòng nào hoặc kiểm giá trị nào.
- [x] Đối chiếu diff với bản gốc. Kiểm nhóm điều kiện và ngoặc ở 2.3, thứ tự và đồng hạng ở 2.4, `NULL` ở 2.5, mốc đủ năm ở 2.8 và thứ tự xét nhánh ở 2.9. Mỗi ví dụ phải giữ các dòng được chọn, cách suy ra kết quả và tiền đề đã giảng.
- [x] Chạy `npm test -- tests/content.test.ts tests/content-level-2.test.ts tests/content-2-3.test.ts tests/content-2-4.test.ts tests/content-2-5.test.ts tests/content-2-6.test.ts tests/content-2-7.test.ts tests/content-2-8.test.ts tests/content-2-9.test.ts tests/chapter-two-variant-animations.test.ts`. Các bộ kiểm phải đạt.

### Nhiệm vụ 2. Bài 3.1 đến 3.9

**File:** `3-1-count-sum-avg.mdx`, `3-2-group-by-pivottable.mdx`, `3-3-having-loc-sau-khi-gop.mdx`, `3-4-inner-join-vlookup.mdx`, `3-5-left-join.mdx`, `3-6-ket-nhieu-bang.mdx`, `3-7-self-join-quan-ly.mdx`, `3-8-union-gop-danh-sach.mdx`, `3-9-subquery.mdx`.

- [x] Biên tập lời giảng và tự kiểm. Dùng nhất quán cách gọi dòng, nhóm và bảng theo vai trò trong từng ví dụ. Giữ liên hệ với thao tác Excel đang dùng trong bài.
- [x] Đối chiếu diff với bản gốc. Kiểm `COUNT(*)` và `COUNT(cột)` với `NULL`, lọc dòng và lọc nhóm, dòng giữ sau `LEFT JOIN`, số cặp sinh ra khi kết bảng, dòng trùng khi gộp và số dòng hồ sơ sau `EXISTS`. Kết quả và lời giải của các câu tự kiểm phải giữ cùng nghĩa.
- [x] Chạy `npm test -- tests/content.test.ts tests/content-3-1.test.ts tests/content-3-2.test.ts tests/content-3-3.test.ts tests/content-joins.test.ts tests/content-3-tail.test.ts tests/animated-flow.test.ts`. Các bộ kiểm phải đạt.

### Nhiệm vụ 3. Bài 3.10 đến 3.19

**File:** `3-10-subquery-trong-select.mdx`, `3-11-subquery-trong-from.mdx`, `3-12-cte-tung-buoc.mdx`, `3-13-xep-hang-row-number-rank.mdx`, `3-14-truy-xuat-dong.mdx`, `3-15-tong-hop-voi-over.mdx`, `3-16-luy-ke-so-thang-truoc.mdx`, `3-17-thong-ke-cua-so.mdx`, `3-18-pivot-xoay-bang.mdx`, `3-19-soi-chat-luong-du-lieu.mdx`.

- [x] Biên tập lời giảng và tự kiểm. Nêu trực tiếp dữ liệu mà mỗi bước sử dụng và giá trị đi vào kết quả. Giữ các bước suy luận khi một câu dài cần tách ra.
- [x] Đối chiếu diff với bản gốc. Kiểm kết quả một ô và bảng trung gian ở 3.10–3.12, thứ tự và trường hợp bằng nhau ở 3.13–3.14, phạm vi cửa sổ ở 3.15–3.17, phạm vi đơn đang lưu ở 3.16 và 3.18, ba đơn vị đếm ở 3.19. Giữ từng điều kiện ảnh hưởng tới đáp án, kể cả khi chỉ xuất hiện trong một vế ngắn.
- [x] Chạy `npm test -- tests/content.test.ts tests/content-subquery-positions.test.ts tests/content-3-tail.test.ts tests/content-4-4.test.ts tests/content-4-6.test.ts tests/content-flow-checks.test.ts tests/animation-level-three-unit.test.ts`. Các bộ kiểm phải đạt. Hai file test có tên `content-4-*` còn chứa các kiểm tra hiện hành cho 3.18 và 3.19.

### Nhiệm vụ 4. Kiểm bản sửa

**Đầu vào:** Diff của ba nhóm bài, các test nội dung và thư mục `dist` sau build.

- [x] Chạy `git diff --check 0fb11af`, `git diff --name-only 0fb11af` và `git status --short`. Diff phải sạch lỗi khoảng trắng. Danh sách thay đổi của lượt này chỉ gồm kế hoạch, MDX trong danh sách trên và report gốc nếu phát sinh review theo mục 4.5.
- [x] Chạy lần lượt `npm test`, `npm run check`, `npm run build`, `npm run check:dist`. Yêu cầu không có test hay lỗi mới và `check:dist: OK`. Nếu có lỗi, xác định lỗi thuộc bản nền hay diff trước khi bàn giao.
- [x] Kiểm `dist/bai/<slug>/index.html` cho mọi bài có diff. Đối chiếu các đoạn đã sửa, code nội dòng, nhãn trong `Memo`, câu tự kiểm và liên kết gần đoạn sửa. Xác nhận không lộ backtick trong chuỗi component và code SQL trong `<summary>` vẫn dùng đúng dấu nháy.
- [x] Áp dụng mục 4.5 với bài được xác định có thay đổi đáng kể. Giao review riêng từng bài theo gói của repo, dùng `gpt-6.1-terra`, `reasoning_effort: high`, `fork_turns: none` và giữ report gốc. Áp dụng bước review cuối của cách thực hiện đã chọn theo quy ước của repo.
- [x] Ghi số bài đã đọc, số bài có sửa, kết quả các lệnh và phiên bản hoặc hash của bản đã kiểm vào hồ sơ này. Phân biệt kiểm diff, HTML, tương tác UI và SQL live khi báo kết quả. Quyền push/deploy theo mục 5 của quy ước.

## Kết quả thực hiện

Đã rà và biên tập 28/28 bài trên nhánh `codex/chinh-cau-chu-chuong-2-3`. Biên tập trực tiếp trong một checkout đã gắn vào phiên, rồi giao reviewer độc lập xem toàn bộ diff. Dùng các test hiện hành vì lượt này chỉ sửa lời văn.

| Phạm vi | Bằng chứng | Kết quả |
|---|---|---|
| Chương 2 | Bộ lệnh nhiệm vụ 1 | 109/109 test |
| Bài 3.1–3.9 | Bộ lệnh nhiệm vụ 2 | 171/171 test |
| Bài 3.10–3.19 | Bộ lệnh nhiệm vụ 3 | 140/140 test |
| Kiểm toàn repo | `npm test`, `npm run check`, `npm run build`, `npm run check:dist` | 705/705 test. Astro check 0 lỗi và 0 cảnh báo. Build 215 trang. `check:dist` đạt với 297 trang và 4965 liên kết. |
| Source | `git diff --check 0fb11af` và đối chiếu cấu trúc MDX của cả 28 bài | Frontmatter, tiêu đề mục, liên kết, mã và dữ liệu ví dụ khớp mốc nền. Các khối ảnh động, YAML và tài nguyên nằm ngoài diff. |
| HTML tĩnh | Đối chiếu nội dung `dist/bai/<slug>/index.html` từ cùng bản build | Khớp 130 đoạn đã sửa, 112 dòng Ghi nhớ và 122 đoạn mã trong câu tự kiểm. Trình dựng hiển thị dấu ba chấm ở ví dụ `nv.MaNV IN (...)` của bài 3.9 dưới dạng dấu chấm lửng, còn mã MDX ở đó giữ nguyên. |

Mốc source `0fb11af` cộng với diff MDX có SHA-256 `13a87b9cc36ed97141154002ff207751edc23f936708d32723e1885c466b6f2f`. Hash tính bằng `git diff --no-color --no-ext-diff --unified=5 0fb11af -- src/content/lessons` trên đầu ra byte.

Reviewer nhận source diff và HTML tĩnh, cấu hình `gpt-6.1-terra`, `high`, `fork_turns: none`. Reviewer không xác nhận lỗi đổi nghĩa trong diff. Nhãn SQL trong Ghi nhớ của 3.18 mà reviewer để ngỏ đã được đối chiếu trên HTML cùng 111 dòng Ghi nhớ còn lại. [Report gốc](../../reviews/2026-12-12-chinh-cau-chu-chuong-2-3-review.md)

Bằng chứng của lượt này giới hạn ở source, test và HTML tĩnh. Tương tác UI, SQL live và toàn bộ tiền đề của từng đề độc lập với diff nằm ngoài phạm vi xác minh. Không phát sinh thay đổi về nội dung giảng, tiền đề liên bài hoặc công cụ chung cần vòng review tích hợp theo mục 4.5.
