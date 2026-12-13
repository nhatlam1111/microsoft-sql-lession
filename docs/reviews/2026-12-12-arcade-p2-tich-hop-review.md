# Review tích hợp: sắp lại Luyện SQL cấp Cơ bản theo 12 bài phần 2 và dạng đề tìm lỗi

Ngày: 2026-12-12. Reviewer độc lập, ngữ cảnh mới, theo `docs/quy-uoc.md` §4.5.
Worktree `E:/Projects/SQL-Lession-wt/arcade-phan-2`, nhánh `claude/arcade-phan-2`, nền `origin/main` 9650fdc, thay đổi chưa commit.

## 1. Phạm vi và cách làm

Review bốn nhóm thay đổi được giao, không review lại nội dung từng đề:

1. Trường `faultySql`: `src/lib/arcade-types.ts`, `src/lib/arcade-schema.ts`, `api/src/arcade-check.ts`, `src/pages/luyen-sql/[id].astro`, `src/components/islands/ArcadeWorkspace.tsx`.
2. Bố cục chương: `src/data/arcade.ts` và `src/content/arcade/2-*/`.
3. Bốn file test: `tests/arcade-check.test.ts`, `arcade-schema.test.ts`, `arcade-play.test.ts`, `arcade-content.test.ts`.
4. Tài liệu: `docs/quy-uoc.md` §2.8 và `README.md`.

Cách làm:

- Đọc diff so với 9650fdc và đọc nguyên văn các file lõi mà diff đụng tới: `src/lib/arcade-play.ts`, `src/lib/arcade-view.ts`, `api/src/arcade.ts`, `api/src/arcade-store.ts`, `api/src/arcade-data.ts`, `api/src/runner.ts`, `api/build.mjs`, `src/lib/sql-guard.ts`, `src/lib/exercise-storage.ts`, `scripts/check-dist.mjs`, `database/arcade-setup.sql`, `src/components/islands/ArcadeHome.tsx`, `src/pages/luyen-sql/index.astro`.
- Dùng vài script Node chỉ đọc (đặt ở scratchpad, chạy với `yaml` của repo, không ghi vào repo) để so 62 file YAML hiện tại với bản ở 9650fdc: số đề, độ khó, `answer`, dữ liệu test, bảng, từ khóa theo chương, giá trị hidden xuất hiện trong `faultySql`, kiểu cột, `GETDATE`, chuỗi tiếng Việt thiếu `N` trong `faultySql`.
- Chạy đúng bốn file test được phép.
- Không chạy SQL, `check:arcade`, API, build hay browser; không đọc `.env`, seed, secret; không đọc file trong `E:/Projects/SQL Lession`; bỏ qua `docs/reviews/2026-12-12-arcade-phan-2.md`.

## 2. Kết luận ngắn

Không thấy lỗi chặn (không lộ dữ liệu hidden, không khóa học viên, không có đường nào làm nháp bị ghi đè). Bố cục chương, số đề, bảng quy ước và README khớp code và nội dung thật. Có ba điểm đáng quyết định trước khi merge:

- **Rủi ro 1:** hai id cũ (`het-han-trong-30-ngay`, `bao-cao-tong-hop`) bị dùng lại cho bài hoàn toàn khác bảng khác, và bảy id khác đổi thành đề tìm lỗi. Học viên đã xong bản cũ thấy "Đã xong" cho bài chưa làm, và hidden test đã trả coin mở của bản cũ mở sẵn cho bản mới. Quy ước §2.8 chỉ cho phép giữ `id` khi bài học đổi số.
- **Rủi ro 2:** `checkFaulty` coi mọi lỗi hạ tầng của runner (`unavailable`, `rate`, `quota`) là "lỗi lộ ra ở unit test", nên `check:arcade` có thể báo đạt sai.
- **Thiếu kiểm:** không test nào chặn `faultySql` dùng từ khóa chưa dạy, thiếu `N`, dùng ngày hiện tại hay chứa dữ liệu hidden; kể cả bản thân cấp Cơ bản chưa có kiểm từ khóa theo chương. Hiện nội dung đạt cả bốn mục (xem §5), nên đây là lỗ hổng về bảo vệ lâu dài, không phải lỗi đang có.

Trạng thái đề nghị: Ready sau khi chủ khóa học quyết định Rủi ro 1; hai điểm còn lại sửa nhỏ, có thể gộp cùng lượt. Ready không thay cho `check:arcade` và `check:dist` (bằng chứng của tác giả).

## 3. Trả lời bốn câu hỏi

### 3.1 Tiến độ học viên

Căn cứ code:

- Tiến độ là danh sách `ChallengeId` trong `arcade.Completion` (`api/src/arcade-store.ts:65`, `database/arcade-setup.sql`), khóa theo id, không theo chương. Đổi chương của một id không làm mất tiến độ; URL `/luyen-sql/<id>/` cũng không chứa chương (`[id].astro` dùng `params: { id }`).
- Mở khóa: `isUnlocked(ids, completed, id)` mở bài đầu cấp, bài đã xong, và bài ngay sau bài đã xong theo thứ tự hiện tại (`src/lib/arcade-play.ts:13-17`). `ids` chỉ gồm đề còn tồn tại (`levelPlayOrder`, `arcade-play.ts:20-26`), nên id đã xóa không đứng trong chuỗi và không chặn ai.
- **Đề chèn giữa chuỗi:** bài đầu tiên chưa xong của mỗi học viên luôn có bài trước đã xong (hoặc là bài đầu cấp), nên luôn mở; không ai bị kẹt. Bài chưa xong đứng sau một đề mới chưa xong sẽ khóa cho đến khi làm đề mới; bài đã xong vẫn mở. Ví dụ học viên đã xong toàn bộ bản cũ: `sua-danh-sach-goi` (cuối 2-1) mở vì bài trước đã xong; `doc-ngay-nghi-phep` (2-8) mở vì `tim-khong-dau` đã xong; `sua-doc-ngay-cham-cong`, `tra-lai-ngay-sai`, rồi cả 2-9 khóa nối tiếp cho tới khi làm; còn `so-ngay-giua-hai-moc` (đầu 2-10, đã xong) vẫn mở. Đây là hành vi đã có và được chú thích ở `arcade-play.ts:12` ("A completed challenge stays open even if one before it was added later"), nên đúng thiết kế.
- **Đề bị xóa mà đã xong:** `arcade.Completion`, `OpenedTest`, `Submission` giữ nguyên dòng cũ. `handleMe` vẫn trả id đã xóa trong `completed` (`api/src/arcade.ts`, `handleMe`), nhưng `chapterView` chỉ đếm id có trong danh sách đề (`src/lib/arcade-view.ts:27-33`, `done` đếm theo `items`), nên thanh "N/M bài" và "Chương x" không tính đề đã xóa. Coin đã nhận giữ nguyên, không thu hồi; `openedIn` lọc theo id đề nên `OpenedTest` mồ côi vô hại. Không có bảng xếp hạng và không có trang admin liệt kê tiến độ trong code (tìm `leaderboard`, `Completion` chỉ ra `arcade-store.ts` và `arcade-setup.sql`); "admin" chỉ là mã trong `ARCADE_ADMIN_CODES` mở mọi bài. Trang đề đã xóa không còn trong bản build (đường dẫn cũ ra 404); tìm toàn repo (trừ hồ sơ review, log và `api/dist` bị ignore) không còn nơi nào link tới 18 id đã xóa.
- **Số đề xong sau khi sắp lại:** học viên đã xong mọi bài cũ sẽ thấy Cơ bản 32/43 (trừ 11 đề mới), Trung cấp vẫn 6/6. Không sai, nhưng là điều người làm khóa học nên biết khi báo học viên đầu tiên.

Phát hiện liên quan: Rủi ro 1 ở §4.

### 3.2 `faultySql`

- **Lộ dữ liệu hidden:** không có đường nào trong code.
  - Trang build: `publicChallenge` bỏ `answer`, lọc `tests` chỉ còn unit test và chỉ giữ `id` của hidden (`arcade-play.ts:49-55`). `faultySql` đi cùng `...rest` nên có trong props của island và trang, đó là chủ ý vì phải hiện cho học viên.
  - `arcade.json` của API là bản đầy đủ (đáp án, `catches`, hidden) vì `api/build.mjs:20-23` gộp nguyên YAML, như trước thay đổi này; không handler nào trả đối tượng đề, chỉ trả `ChallengeState`, `TestResult`, `PublicTest`. `faultySql` không thêm đường ra mới.
  - Nội dung: tôi so giá trị chỉ có ở hidden test (không có ở unit test) với 12 `faultySql`. Chỉ có `20`, `5`, `0` và chuỗi rỗng, đều đã có trong chính đề bài, nên không phải rò rỉ. `check:dist` quét cùng loại nhưng chỉ với giá trị từ 4 ký tự trở lên (`scripts/check-dist.mjs:116-123`); giá trị ngắn hơn chỉ dựa vào mắt người review. Không có `faultySql` nào trùng `answer` hoặc `catches` (so sánh sau khi gộp khoảng trắng, bỏ `;` cuối, không phân biệt hoa thường).
- **Ghi đè nháp:** không. `useState(() => loadArcadeDraft(id) ?? challenge.faultySql ?? '')` (`ArcadeWorkspace.tsx:30`) chỉ dùng câu lỗi khi không có nháp.
- **Có bị lưu thành nháp ngay khi mở trang:** không. `saveArcadeDraft` chỉ được gọi trong `change` (`ArcadeWorkspace.tsx:80`), tức khi học viên gõ.
- **Xóa hết rồi tải lại:** `change('')` lưu chuỗi rỗng; `getItem` trả `""` và `"" ?? …` giữ `""` (toán tử `??` chỉ thay `null`/`undefined`), nên khung vẫn trống, câu lỗi không tự về lại. Đó là hành vi hợp lý (tôn trọng nháp), nhưng trang chỉ có khối câu lệnh `copy={false}` nên học viên phải bôi đen chép tay. Xem Biên tập B2.
- **Đè bởi bài nộp cũ:** khi không có nháp cục bộ mà server có `lastSql`, `setSql(r.lastSql)` thay câu lỗi (`ArcadeWorkspace.tsx:75`). Đúng ý (học viên thấy bài mình đã nộp), nhưng quy ước §2.8 dòng 132 chỉ nói "khi học viên chưa có nháp". Xem Biên tập B3.
- **`guardArcade` và chạy unit test:**
  - `guardArcade` là cùng hàm bài nộp thật dùng (`api/src/arcade.ts:71`). Điểm khác nhỏ: bài nộp thật chạy `normalizeSql(text)` (đổi CRLF), còn `checkAnswer`, `checkCatches` và `checkFaulty` chạy chuỗi gốc; `checkFaulty` giữ đúng quy ước cũ này và YAML đã chuẩn hóa xuống dòng, nên không phát sinh khác biệt.
  - `checkFaulty` (`arcade-check.ts:56-63`) chạy qua `runOn`, tức `run(sql, undefined, buildSetup(...))`, cùng đường với `runTests` thật, và dùng `compareResults` với `c.ordered` như `verdictOf`. Chỉ xét unit test: đúng, vì học viên chỉ thấy unit test.
  - Khác bài nộp thật: `runTests` coi `errorKind` khác `timeout` là lỗi dịch vụ và dừng cả lượt (`api/src/arcade.ts:100-102`), coi nhiều tập kết quả (`multi`) và hơn `GRADED_ROWS` dòng (`too-big`) là lỗi dịch vụ, còn `checkFaulty` coi tất cả là "câu lỗi hỏng ở unit test" (`passes` = `!failureOf(o) && …`, `failureOf = errorKind ?? error`). Xem Rủi ro 2.
- **Kiểu kiểm nên có mà chưa có:** xem Thiếu kiểm T1 đến T4.

### 3.3 Test mới

- **Bảo vệ đúng ý nghĩa, không khóa cứng câu chữ.** `arcade-content.test.ts:32-48` kiểm: số file mỗi chương bằng `size`; mọi chương Cơ bản có 2–5 đề, đúng một đề Dễ, đề `order: 1` là Dễ, đúng một đề có `faultySql`; Trung cấp vẫn 1/2/3. Test mới `gives every Phần 2 lesson its own Cơ bản chapter` (`:85-89`) so danh sách bài học `2-*` đã sắp với `lesson` của chương Cơ bản, nên chương lệch bài học (như `2-8` trỏ bài `2-11` trước đây) sẽ đỏ. Test `arcade-check` (`:107-118`) phủ đúng ba nhánh: câu lỗi trượt, câu lỗi báo lỗi, câu lỗi qua hết unit test (mô phỏng hidden-only bằng `TOP 1`) và bộ chặn từ chối. `arcade-schema` phủ câu lỗi trùng đáp án và `faultySql: ''`.
- **Có test cũ bị nới không:** không. Diff chỉ gồm bốn file test, không có `skip`, `todo`, hay hạ ngưỡng. Hai thay đổi là thay đổi hợp đồng có chủ ý và đã khớp quy ước: (a) bỏ phép kiểm tổng phân bố Cơ bản `{20, 20, 10}` và thay bằng quy tắc theo từng chương; (b) cập nhật danh sách `size` và `id` chương trong `arcade-play.test.ts:60-62`. Nên ghi ở hồ sơ lượt rằng tổng hiện còn 12 Dễ, 20 Vừa, 11 Khó (tôi đếm từ YAML), không còn kiểm tổng.
- **Điểm yếu:** (a) bộ kiểm tra khớp chương với bài học chỉ dựa vào thứ tự tương ứng giữa hai danh sách chứ không kiểm trực tiếp `lesson.startsWith(id + '-')`; xem Thiếu kiểm T5. (b) Số `size` được khai ở hai nơi (`src/data/arcade.ts` và danh sách cứng ở `arcade-play.test.ts:60`); là thiết kế cũ, chỉ thêm chi phí sửa hai chỗ. (c) Ưu tiên giữ test này vì nó là chốt "design đã duyệt".

### 3.4 Quy ước §2.8 và README

Khớp:

- Số đề: README "43 bài theo 12 bài 2.1–2.12" khớp tổng `size` (3+3+5+4+4+3+4+3+3+4+3+4 = 43) và số file; tác giả báo `check:arcade` ra 49 (43 + 6).
- Cột "Bài (Dễ/Vừa/Khó)" của 12 hàng bảng chương khớp từng chương: tôi đếm `difficulty` từ YAML, không lệch hàng nào.
- Kiểu cột chỉ có `varchar`, `nvarchar`, `date`, `decimal` trên mọi đề.
- Từ khóa trong `answer` và `faultySql` của đề 2-x không vượt chương: xem §5. Từ khóa mới của bảng (`<>`, `NOT IN` ở 2-3, `WITH TIES` ở 2-4, `LTRIM`, `RTRIM` ở 2-7, `TRY_CONVERT`, `NULLIF`, `CONVERT` mã `103` ở 2-8, `ROUND` ở 2-9, `EOMONTH` có tham số tháng ở 2-10) đều có trong bài học tương ứng (`grep` trong `src/content/lessons/2-*.mdx`). Riêng `>` thuần: bài 2-11 chỉ nhắc ở dòng 181 trong một đoạn mô tả, khớp ô "2-11: `>`" nhưng mỏng.
- Không có chỗ nào khác trong repo còn nói "50 bài", "20 bài Dễ", hay chương `2-8` là "Xử lý ngày".

Không khớp hoặc mâu thuẫn:

- Mâu thuẫn với Trung cấp 3-1: xem Biên tập B1 (ROUND).
- Dòng 127 (giữ `id` khi đổi số bài) khác với việc làm thực tế: xem Rủi ro 1.

## 4. Phát hiện

### Sai có căn cứ

Không có.

### Rủi ro

**R1. Dùng lại `id` cho bài khác hoàn toàn, tiến độ cũ gắn nhầm sang bài mới.** Mức: trung bình, cần chủ khóa học quyết định.
- Vị trí: `docs/quy-uoc.md:127`; `src/content/arcade/2-11/het-han-trong-30-ngay.yaml`, `src/content/arcade/2-12/bao-cao-tong-hop.yaml`; bảy đề tìm lỗi giữ id cũ: `thuc-chi-tu-muc`, `ngoac-doi-ket-qua`, `hai-cap-sap-xep`, `danh-muc-co-loc`, `ma-giua-trong-chuoi`, `du-ba-nam`, `hang-nha-cung-cap`.
- Bằng chứng (so với 9650fdc): `het-han-trong-30-ngay` đổi từ bảng `HopDong` sang `GiayPhepLD`, đổi cột kết quả, đáp án, dữ liệu mọi test; `bao-cao-tong-hop` đổi từ `HopDong` sang `ChungChi`, cũng đổi cột và đáp án. Bảy đề kia giữ bảng và cột nhưng đổi tên đề và lời đề thành "Sửa …"; `ngoac-doi-ket-qua` còn đổi đáp án (thêm điều kiện năm 2025), đổi bảng khai và thêm một hidden test; `du-ba-nam` đổi dữ liệu test và thêm một hidden test; `thuc-chi-tu-muc`, `hai-cap-sap-xep`, `danh-muc-co-loc`, `ma-giua-trong-chuoi` đổi dữ liệu test (`hai-cap-sap-xep` và `danh-muc-co-loc` thêm một hidden test). Ngoài ra `cuoi-thang-luong` đổi đáp án (`EOMONTH(NgayVaoLam, 1)`).
- Tác động:
  1. Học viên đã xong bản cũ vẫn có `Completion` cho id đó, nên đề mới hiện "Đã xong", không trả coin, và `isUnlocked` mở bài kế sau mà họ chưa làm bài mới.
  2. `OpenedTest(ChallengeId, TestId)` gắn theo id số: ai từng trả 10 coin mở hidden test 4 của bản cũ sẽ thấy hidden test 4 của bản mới không mất coin (`openedIn`, `arcade.ts`, đọc theo `challenge.id`).
  3. `lastSql` và `lastFailed` cũ hiển thị cho bài khác.
  4. Học viên có nháp cũ trong `localStorage` cho bảy đề đã đổi sang tìm lỗi sẽ thấy nháp cũ thay vì câu lỗi.
  Hiện chỉ một học viên đầu tiên, nhưng quy ước nói hồ sơ có thể chia sẻ; và đây là chính lý do mục 2.8 dòng 127 đặt ra.
- Đề xuất: chọn một trong hai và ghi vào quy ước. (a) Đề thay nội dung (đổi bảng, đáp án hoặc dữ liệu test) thì cấp `id` mới, xóa id cũ; đã áp dụng với các đề thực sự thay bài thì giữ tiến độ cũ bằng việc không dùng lại id. (b) Nếu chủ khóa học chấp nhận "xong" được thừa hưởng cho bài sửa lại cùng ý, thêm một dòng vào dòng 127: "giữ id khi cùng ý và cùng đáp án; đổi bảng hoặc đáp án thì đổi id". Hai id đổi hẳn bảng (`het-han-trong-30-ngay`, `bao-cao-tong-hop`) nên đổi id trong cả hai phương án.

**R2. `checkFaulty` nhận lỗi hạ tầng như lỗi của câu lệnh.** Mức: thấp đến trung bình.
- Vị trí: `api/src/arcade-check.ts:20-22` và `:56-63`.
- Bằng chứng: `failureOf` trả `errorKind ?? error`; `passes` là `!failureOf(o) && …`. Với `catches`, runner hỏng làm câu "trượt unit test" nên báo lỗi (an toàn). Với câu lỗi, `if (!passes(…)) return []` coi cùng sự cố là "câu lỗi lộ lỗi" và trả "đạt". `runner.ts` gán `errorKind: 'unavailable'` khi dữ liệu test không nạp được hoặc DB lỗi tạm (dòng 58-71, 88), `rate` khi khóa 1222. Hiện mỗi lượt chạy cũng chạy `checkAnswer` trên cùng dữ liệu trước, nên sự cố kéo dài sẽ bị bắt ở đó; sự cố thoáng qua đúng lúc câu lỗi chạy thì không.
- Tác động: `check:arcade` có thể báo đạt với một câu lỗi thực ra không lộ lỗi, rồi học viên thấy câu lỗi chạy qua hết unit test.
- Đề xuất: trong `checkFaulty`, bỏ qua `timeout` (hợp lệ như học viên gặp) nhưng báo vấn đề khi `errorKind` là `unavailable`, `rate` hoặc `quota`, rồi thêm một ca vào `tests/arcade-check.test.ts` dùng `RunOutcome` có `errorKind: 'unavailable'`. Có thể thêm: nếu `affected.length > 1` hoặc quá `GRADED_ROWS` thì báo "câu lỗi cho học viên lỗi dịch vụ", vì đó là kết quả học viên nhận được khi nộp nguyên câu lỗi.

### Thiếu kiểm

Tôi chạy thử cả năm kiểm dưới đây trên nội dung hiện có bằng script chỉ đọc (xem §5): hiện đều đạt, nên đây là đề xuất bảo vệ lâu dài, không phải lỗi.

**T1. Từ khóa chưa dạy trong cấp Cơ bản và trong `faultySql`.** `NOT_TAUGHT_YET` và `LATER_IN_LEVEL` (`tests/arcade-content.test.ts:50-75`) chỉ quét `answer` và `catches` của Trung cấp. Cấp Cơ bản vốn chưa có kiểm từ khóa, và `faultySql` (cả Cơ bản) không được quét. Bảng từ khóa theo chương của quy ước giờ đủ mịn để tự động hóa: khai một bảng `chương đầu tiên dạy → regex` trong test (`WHERE`/`>=` từ 2-2; `AND|OR|IN|BETWEEN|LIKE|<>|NOT IN` từ 2-3; `ORDER BY|TOP|WITH TIES` từ 2-4; …; `CASE` từ 2-12) và chặn `answer` cùng `faultySql` dùng từ khóa của chương sau. Không quét `catches`: tôi thấy `catches` của 8 đề dùng từ khóa chương sau (như `WHERE` và `IS NULL` ở 2-1, `DISTINCT` ở `bang-ke-cong-tac`), nhưng học viên không bao giờ thấy `catches`, nên quét sẽ cho báo sai. Quy ước dòng 132 hứa "câu lỗi chỉ dùng từ khóa đã dạy tới chương đó"; hiện chỉ có người review giữ lời hứa đó.

**T2. `faultySql` thiếu kiểm `N'…'`, ngày hiện tại và phụ thuộc máy.** `checkChallenge` (`src/lib/arcade-schema.ts:62-67`) chỉ kiểm `GETDATE`-họ trên `answer` và chuỗi tiếng Việt thiếu `N` trên `answer` và `catches`. Mở rộng vòng lặp ở dòng 64 thêm `c.faultySql ?? ''` và áp `TODAY` cho cả câu lỗi; đồng thời quy ước dòng 132 cấm "dựa vào thiết lập máy" nhưng không có gì kiểm (có thể chặn `SET LANGUAGE`/`SET DATEFORMAT`; `guardArcade` đã chặn `SET`, nên chủ yếu là `CONVERT(date, '…')` thiếu mã định dạng, khó tự động hóa; chấp nhận để người review giữ).

**T3. Rò dữ liệu hidden vào `faultySql` chỉ bị bắt ở `check:dist`.** Phát hiện này đã xảy ra một lần theo lời tác giả. `hiddenOnlyValues` và `findHiddenLeaks` đã được export trong `scripts/check-dist.mjs:115,129`; nên gọi chúng trong `arcade-content.test.ts` với `faultySql` làm trang để lỗi hiện ngay ở `vitest` thay vì sau `build`. Cũng nên bỏ ngưỡng 4 ký tự khi chỉ so với `faultySql` (đoạn mã ngắn, nên so nguyên từ), hoặc ít nhất chặn trường hợp `faultySql` chứa nguyên `answer` làm chuỗi con (trường hợp này `check:dist` chỉ bắt khi chuỗi sau khi gộp khoảng trắng và bỏ `;` cuối khớp hẳn).

**T4. Quyết định hợp đồng nạp câu lỗi không có test.** Thứ tự `nháp > câu lỗi > rỗng` và việc nháp rỗng được giữ nằm thẳng trong `useState` của island; repo không có test island. Tách thành hàm thuần (đặt cạnh `loadArcadeDraft` trong `exercise-storage.ts`, như `initialSql(id, faultySql, storage)`) và kiểm bốn ca: không nháp, có nháp, nháp rỗng, storage bị chặn. Thêm một ca vào `arcade-play.test.ts` rằng `publicChallenge` giữ `faultySql` và vẫn bỏ `answer`, hidden.

**T5. Khớp chương với bài học.** `gives every Phần 2 lesson its own Cơ bản chapter` chỉ đúng khi danh sách `id` chương cứng ở `arcade-play.test.ts:61-62` khớp thứ tự. Thêm `expect(c.lesson.startsWith(c.id + '-'))` cho mọi chương Cơ bản để lệch số (như 2-8 trỏ bài 2-11 trước đây) đỏ ngay trong một test.

### Biên tập

**B1. `ROUND` đã dạy ở phần 2 nhưng Trung cấp vẫn cấm và nêu lý do "chưa dạy".** `docs/quy-uoc.md:140` ("Không dùng … `ROUND` …") và `tests/arcade-content.test.ts:50` (chú thích "keywords no lesson up to 3.5 teaches"). Bài 2-9 (`src/content/lessons/2-9-tinh-toan-ty-le.mdx:37`) dạy `ROUND(số, số_chữ_số)` và bảng quy ước hàng 2-9 giờ liệt kê `ROUND`. Không có `ROUND` nào trong bài 3.x. Hai kết luận có thể: giữ cấm vì lý do sư phạm của Trung cấp (đề dùng `CAST … AS decimal(10,2)` ở 3-1) và nói rõ lý do; hoặc bỏ `ROUND` khỏi `NOT_TAUGHT_YET`. Hiện hai tài liệu và một chú thích mâu thuẫn nhau. Các từ khóa còn lại trong danh sách cấm (`COUNT(DISTINCT)`, `RIGHT/FULL JOIN`, `EXISTS`, `OVER`, subquery) tôi không thấy bài 2.x nào dạy, nên không xung đột. (Không kiểm bài 3.6 trở đi: ngoài phạm vi.)

**B2. Khối câu lệnh lỗi tắt nút Sao chép.** `src/pages/luyen-sql/[id].astro:42` đặt `copy={false}`; `Sql.astro:7-8` ghi `copy` false "for a snippet only meant to be read". Ở đây câu lệnh là câu để sửa và học viên đã xóa khung thì không có đường lấy lại ngoài bôi đen. Cân nhắc `copy` mặc định, hoặc thêm nút "Khôi phục câu gốc" ở khung soạn. Không ảnh hưởng chấm điểm.

**B3. Quy ước §2.8 dòng 132 mô tả thiếu một nhánh.** "nạp sẵn vào khung soạn khi học viên chưa có nháp" bỏ sót trường hợp server có bài nộp cũ nhưng trình duyệt chưa có nháp (đổi máy, xóa dữ liệu): khi đó khung nạp bài nộp cũ. Thêm một vế. Ngoài ra khi API chậm (DB serverless thức dậy có thể mất tới một phút theo `arcade-store.ts` `retryWhileWaking`), khung hiện câu lỗi ngay và học viên có thể bắt đầu sửa trước khi `lastSql` về; chỉ xảy ra với học viên có bài nộp cũ, khác máy, nên nói trong hồ sơ rủi ro thấp, không cần sửa.

**B4. Trạng thái git.** Index đang có xóa và rename đã staged cùng file sửa và file mới chưa staged (`2-8/`, `2-9/` là thư mục chưa track nằm cạnh bản đổi tên đi). Khi commit phải `git add -A src/content/arcade`, nếu không dễ để sót 2-8 và 2-9 mới. Chỉ là lưu ý quy trình.

## 5. Phần giữ được

- Thiết kế `faultySql` tối thiểu và nhất quán: trường tùy chọn trong type, zod và API; không thêm đường dữ liệu nào ra khỏi `publicChallenge`.
- Câu lỗi không bao giờ đi ngược vào trạng thái học viên cho tới khi họ gõ; cũng không ghi đè nháp.
- `checkFaulty` dùng cùng bộ chặn và cùng `buildSetup`/`run`/`compareResults` như bài nộp thật, và giới hạn đúng ở unit test.
- Bố cục chương: số chương Cơ bản bằng số bài học phần 2, tên chương nằm trong cùng bảng `ARCADE_CHAPTERS`, `chapterNumber` và "Chương N" ở UI giờ trùng số bài học (index trong cấp = số bài). `sortChallenges` đã dùng so sánh số nên `2-10` đứng sau `2-9` ở cả site và API, và có test (`arcade-play.test.ts:22-24`).
- Không đề nào dùng kiểu cột ngoài bốn kiểu đã dạy; không `GETDATE`; không chuỗi tiếng Việt thiếu `N` trong `faultySql`.
- Theo script regex của tôi, mọi `answer` và `faultySql` của 2-1 đến 2-12 chỉ dùng từ khóa đã dạy tới hết chương (xem §6, có giới hạn của regex ở §7).
- Mỗi chương đúng một đề Dễ ở `order: 1` và đúng một đề tìm lỗi, không đề tìm lỗi nào ở vị trí mở chương.
- Test mới viết theo thuộc tính (đếm, tồn tại, thứ tự) chứ không so câu chữ đề.
- Không đề nào trong chuỗi bị khóa vĩnh viễn với học viên đã có tiến độ.

## 6. Bằng chứng của tác giả và kiểm tôi tự làm

Của tác giả (tôi không chạy lại được, không phải tự kiểm):

- `npx vitest run`: 78 file, 746 test đạt, trước lần sửa cuối ở `2-6/danh-muc-co-loc.yaml`.
- `npm run check`, `npm run build`, `npm run check:dist` (311 trang, 5184 link) đạt; `check:dist` bắt một chỗ `faultySql` chứa giá trị hidden và đã sửa.
- `npm --prefix api run check:arcade`: 49 đề đạt (43 Cơ bản, 6 Trung cấp); chạy lại riêng 2-6 sau lần sửa cuối đạt.
- Giao diện bản build: khối "Câu lệnh cần sửa" hiện dưới đề, khung soạn nạp sẵn câu lỗi, 390 px cuộn ngang trong khối.

Tôi tự kiểm:

- `npx vitest run tests/arcade-check.test.ts tests/arcade-schema.test.ts tests/arcade-play.test.ts tests/arcade-content.test.ts`: 4 file, 48 test đạt.
- Đọc code và diff như §1; so YAML hiện tại với 9650fdc: 49 đề hiện có (43 Cơ bản, 6 Trung cấp); nền có 56 đề (50 Cơ bản, 6 Trung cấp); 18 id xóa, 11 id mới, 38 id giữ, trong đó 10 id đổi chương (2-8 sang 2-10: 3, 2-8 sang 2-11: 3, 2-9 sang 2-12: 4). Đối chiếu tên bảng, cột, đáp án, dữ liệu test và độ khó của từng id giữ.
- Script từ khóa: `answer` và `faultySql` không vượt chương theo bảng regex gồm `WHERE`, `>=`, `BETWEEN`, `AND|OR|IN|LIKE`, `<>`, `NOT IN`, `ORDER BY|TOP|DESC|ASC`, `WITH TIES`, `IS NULL|COALESCE|ISNULL`, `DISTINCT`, các hàm chuỗi, `CAST|CONVERT|TRY_CONVERT|NULLIF`, `ROUND|100.0`, `DATEADD|DATEDIFF|EOMONTH|MONTH|YEAR`, `CASE`, `<`, `>`, `<=` (xấp xỉ bằng regex, không phải phân tích cú pháp).
- Script rò rỉ: giá trị chỉ có ở hidden test xuất hiện trong `faultySql` chỉ là `20`, `5`, `0` và chuỗi rỗng, đều có trong đề.

## 7. Giới hạn

- Không chạy `check:arcade`, nên không xác nhận được rằng mọi `faultySql` thật sự trượt hoặc lỗi ở một unit test, và mọi `expected` đúng đáp án; dựa vào báo cáo của tác giả.
- Không chạy build, `check:dist`, API hay giao diện; các nhận xét về hiển thị dựa trên đọc `[id].astro`, `Sql.astro` và `ArcadeWorkspace.tsx`, chưa tự nhìn.
- Không chạy toàn bộ `vitest` (chỉ bốn file); các test khác (như `arcade-view.test.ts`, `arcade.test.ts`) dựa vào báo cáo của tác giả.
- Kiểm từ khóa bằng regex trên text SQL đã bỏ chuỗi và ngoặc vuông, không phải bộ phân tích T-SQL; có thể sót hoặc báo thừa với biểu thức hiếm.
- Không kiểm nội dung từng đề (lời đề, độ khó, `expected`, độ công bằng): thuộc 12 reviewer chương khác.
- Không đọc lại bài học ngoài các đoạn dẫn ở trên; bảng từ khóa trong quy ước chỉ đối chiếu bằng `grep` với bài `2-*.mdx`, không kiểm từng định nghĩa.
- Không rà `docs/superpowers` và `docs/verification` (tài liệu lịch sử, không phải quy ước hiện hành).
