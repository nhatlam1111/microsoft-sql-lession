# Thiết kế SQL Arcade cấp Trung cấp (đợt bài 3.1–3.5), key admin và hộp mã truy cập

- Ngày: 2026-12-03.
- Trạng thái: đã duyệt ngày 2026-12-03. Kế hoạch đợt 1: [plan](../plans/2026-12-03-arcade-trung-cap.md).
- Nối tiếp: [spec MVP cấp Cơ bản](2026-11-03-sql-arcade-mvp-design.md). Chỗ nào khác spec đó thì theo spec này. Quy tắc nội dung chốt cuối cùng nằm ở mục 2.8 của [quy ước](../../quy-uoc.md); spec này ghi phần cần thêm vào đó.
- Cách gọi như spec MVP: **người làm khóa học** là chủ repo, cũng là giảng viên; **người dựng** viết code và nội dung theo spec này.

## 1. Mục đích

Học viên đã học tới phần 3 (Trung cấp) cần luyện hàm tổng hợp, `GROUP BY`, `HAVING`, `INNER JOIN`, `LEFT JOIN` trên dữ liệu chưa từng thấy, như chương 2 đã làm cho phần Cơ bản. Đợt này thêm cấp Arcade thứ hai tên **Trung cấp**, với năm chương theo bài 3.1–3.5.

Người làm khóa học cũng là admin. Hiện admin phải làm xong từng bài mới mở được bài sau và phải trả coin để xem hidden test, nên không duyệt nhanh được. Mã truy cập chỉ được hỏi một lần và không có chỗ xem hay đổi, nên không chuyển được giữa mã admin và mã học viên.

## 2. Đã chốt với người làm khóa học

1. Đề Trung cấp giữ đúng kiểu 50 bài chương 2: mỗi bài là một yêu cầu công việc thực tế, bảng tự khai, unit test, hidden test, coin.
2. Không cần mỗi cấp đủ 50 bài. Mỗi bài học có 5–6 bài để học viên thành thạo. **Ra đề khó, thách đố học viên.**
3. Cấp thứ hai tên **Trung cấp**, khớp tên phần 3 trong `src/data/curriculum.ts`. Đợt này gồm năm chương 3-1 đến 3-5.
4. **Mỗi cấp mở riêng.** Bài đầu của Trung cấp mở ngay; trong một cấp, xong bài trước mới mở bài sau. Học tới bài 3.x là luyện được chương đó, không bị chặn bởi 50 bài Cơ bản.
5. Trang Luyện SQL chia hai khối Cơ bản và Trung cấp. Coin dùng chung giữa hai cấp.
6. **Key admin (cách 2):** mở mọi bài và thấy sẵn dữ liệu cùng kết quả mong đợi của mọi hidden test, không tốn coin. Admin **không** thấy đáp án mẫu hay câu `catches`.
7. **Hộp mã truy cập:** mục "Mã truy cập" trong menu **Tiến độ** trên thanh trên cùng, cộng liên kết **Đổi mã** cạnh số coin ở trang Luyện SQL; cả hai mở cùng một hộp, xem và sửa được mã.
8. **Triển khai hai đợt** (mục 4).
9. Làm trên nhánh riêng tách từ `main`, không đụng thư mục làm việc chính đang có việc dở của phiên khác.
10. **Thử chương 3-1 ở máy trước khi push đợt 1**, để học viên không thấy bài chưa duyệt (mục 8).

Người dựng đề xuất, người làm khóa học không phản đối: mỗi chương **6 bài: 1 Dễ, 2 Vừa, 3 Khó**, đợt này 30 bài (5 Dễ, 10 Vừa, 15 Khó).

## 3. Mục tiêu và giới hạn

**Mục tiêu**

- Cấp Trung cấp với 5 chương, 30 bài, mỗi bài có đáp án mẫu đã qua mọi test trên database `arcade`.
- Mã admin mở mọi bài và xem mọi hidden test mà không tốn coin; quyền này do API quyết định.
- Một chỗ xem, đổi và xóa mã truy cập, dùng được ở mọi trang.

**Không làm**

- Cho admin xem đáp án mẫu hoặc câu `catches`.
- Chương theo bài 3.6 trở đi; câu `INSERT`, `UPDATE`, `DELETE`.
- Giao diện quản trị học viên, tặng coin, xem lịch sử nộp của người khác.
- Đổi luật coin (khởi đầu 20, mở test 10, thưởng 10/20/30) hoặc thêm gợi ý.
- Sửa 50 bài Cơ bản hay tiến độ học viên đã có.

**Không được xảy ra**

- Mã thường gọi thẳng API vẫn chạy, nộp hoặc mở được bài đang khóa, hoặc xem được hidden test chưa mở.
- Đáp án, câu `catches` hoặc dữ liệu hidden test lọt vào `dist/` hoặc vào phản hồi API cho bất kỳ mã nào, kể cả mã admin (riêng dữ liệu và kết quả mong đợi của hidden test được gửi cho mã admin).
- Mã admin hay mã truy cập bị gõ, in hoặc commit vào repo.
- Đề dùng từ khóa chưa dạy tới hết chương đó, hoặc đề giống câu đố không có ngữ cảnh công việc.
- Trang bài tập trong bài học chạy khác trước, trừ việc đổi mã qua hộp mới.
- Thiếu `ARCADE_ADMIN_CODES` làm hỏng bất kỳ đường nào; khi thiếu, không ai là admin.

## 4. Cách triển khai đã chọn

| Cách | Đánh đổi | Kết luận |
|---|---|---|
| 1. Một lượt, một PR: nền tảng và cả 30 bài | Xin push một lần; PR rất lớn, chỉ thấy bài trên web khi xong hết, mức khó chưa đúng ý thì sửa cả 30 bài | Không chọn |
| **2. Hai đợt** | Đợt 1: nền tảng và chương 3-1 làm mẫu; người làm khóa học thử 6 bài bằng mã admin trên bản chạy ở máy, chốt mức khó trước khi viết 24 bài còn lại. Đợt 2: chương 3-2 đến 3-5, kiểm và review từng chương, gộp một PR | **Đã chọn** |
| 3. Mỗi chương một PR | Phản hồi sớm nhất; sáu lần xin push và deploy | Không chọn |

Lý do chọn cách 2: mức "thách đố" là điều khó tả nhất bằng lời; sáu bài đầu chạy thật trên web là cách rẻ nhất để chỉnh trước khi viết hàng loạt.

## 5. Đợt 1: nền tảng

### 5.1 Cấp, chương và thứ tự mở

- `src/data/arcade.ts` thêm danh sách cấp (Cơ bản, Trung cấp) và gán mỗi chương vào một cấp. Chín chương hiện có thuộc Cơ bản, giữ nguyên `id`, tên và số bài.
- Năm chương Trung cấp, mỗi chương 6 bài. Mỗi đợt chỉ khai chương đã có bài, để test số bài theo chương vẫn chặt: đợt 1 khai 3-1, đợt 2 khai thêm 3-2 đến 3-5 (người dựng quyết).

| Chương | Bài học | Tên hiển thị (người dựng đề xuất) |
|---|---|---|
| 3-1 | `3-1-count-sum-avg` | Hàm tổng hợp |
| 3-2 | `3-2-group-by-pivottable` | Gom nhóm |
| 3-3 | `3-3-having-loc-sau-khi-gop` | Lọc sau khi gộp |
| 3-4 | `3-4-inner-join-vlookup` | Kết bảng |
| 3-5 | `3-5-left-join` | Giữ dòng thiếu cặp |

- **Thứ tự mở tính trong từng cấp.** `isUnlocked` nhận thứ tự chơi của riêng cấp chứa bài: bài đầu mỗi cấp luôn mở, bài khác mở khi đã xong bài liền trước trong cùng cấp. Bài đã xong luôn mở, như hiện nay. Site và API dùng chung hàm này (`src/lib/arcade-play.ts`).
- **Trang Luyện SQL** chia hai khối theo cấp, mỗi khối có bản đồ và danh sách chương riêng. Số chương đánh lại trong từng cấp: Cơ bản vẫn là Chương 1–9, Trung cấp là Chương 1–5 (người dựng đề xuất). Phần đầu trang bỏ câu "50 bài nối tiếp nhau", nói hai cấp mở riêng và trong cấp thì làm lần lượt. Mỗi cấp có số bài đã xong và nút "Làm tiếp" của riêng cấp đó.
- **Số bài cũng đánh theo cấp** (người dựng quyết): Cơ bản 1–50, Trung cấp bắt đầu lại từ 1. Chấm trạm, "Làm tiếp bài n", "Bài n/tổng", tiêu đề trang và bộ đếm "x/tổng bài" dùng số và tổng của cấp chứa bài; hiện nay chúng tính trên danh sách chung ở `src/lib/arcade-view.ts` và `src/pages/luyen-sql/[id].astro`. Liên kết "Sang bài kế" chỉ đi trong cùng cấp; xong bài cuối của một cấp thì về trang Luyện SQL.
- Cấp chưa có bài nào thì không hiện, như chương rỗng hiện nay.

### 5.2 Key admin

**Cấu hình.** Biến môi trường mới `ARCADE_ADMIN_CODES`, các mã cách nhau bởi dấu phẩy, đặt trên Function App và trong file môi trường của API chạy ở máy. Mã admin được nhận ở mọi đường như mã trong `ACCESS_CODES`, kể cả trang bài tập trong bài học (người dựng đề xuất, để không phải đổi mã qua lại). Người làm khóa học tự điền giá trị.

**Quyết định quyền ở API.** API tự xác định một mã có phải admin không từ `ARCADE_ADMIN_CODES`; không tin cờ nào do trình duyệt gửi lên. Phía site chỉ dùng cờ `admin` trong phản hồi để hiển thị.

| Đường gọi | Mã thường (giữ nguyên) | Mã admin |
|---|---|---|
| `GET /api/arcade/me` | `coins`, `completed` | Thêm `admin: true`; mã thường có `admin: false` |
| `GET /api/arcade/challenges/{id}` | Bài khóa trả `unlocked: false` | Luôn `unlocked: true`; `opened` chứa mọi hidden test (dữ liệu và kết quả mong đợi) |
| `POST /api/arcade/run` | Chạy unit test và hidden test đã mở | Chạy mọi test, mọi kết quả hiện chi tiết như unit test |
| `POST /api/arcade/submit` | Hidden test chưa mở chỉ báo đạt/chưa đạt | Mọi test hiện chi tiết; vẫn lưu lần nộp và cộng thưởng lần đầu vào hồ sơ của chính mã admin |
| `POST /api/arcade/open` | Trừ 10 coin, lưu test đã mở | Trả test, không trừ coin, không ghi `OpenedTest` (người dựng đề xuất) |

Hồ sơ của mã admin là một học viên riêng (băm SHA-256 như mọi mã), không đụng tiến độ học viên khác. Bộ giới hạn tần suất áp dụng như mã thường. Không phản hồi nào chứa `answer` hay `catches`.

**Giao diện ở chế độ admin.**

- Trang Luyện SQL: nhãn "Chế độ admin" ở đầu trang; mọi bài chưa xong hiện là đang mở, không có bài khóa.
- Trang một bài: mọi hidden test hiện như test đã mở (dữ liệu và kết quả mong đợi), không có nút mở bằng coin. Số coin vẫn hiện.

### 5.3 Hộp mã truy cập

- Menu **Tiến độ** (`src/components/islands/ProgressMenu.tsx`) thêm mục **Mã truy cập…**. Trang Luyện SQL thêm liên kết **Đổi mã** cạnh số coin. Cả hai mở cùng một hộp thoại.
- Hộp thoại gồm:
  - Mã đang dùng, che bớt (chỉ hiện vài ký tự cuối) và nút **Hiện/Ẩn**; chưa có mã thì ghi "Chưa có mã".
  - Ô nhập mã mới và nút **Lưu mã**. Bỏ khoảng trắng hai đầu; ô rỗng thì không lưu.
  - Nút **Xóa mã khỏi máy này**.
  - Một dòng: mã dùng chung cho bài tập và Luyện SQL trên trình duyệt này.

```
┌ Mã truy cập ──────────────────────────┐
│ Đang dùng: ••••••12   [Hiện]           │
│ Mã mới:   [________________]           │
│ [Lưu mã]   [Xóa mã khỏi máy này]       │
│ Dùng chung cho bài tập và Luyện SQL    │
│ trên trình duyệt này.                  │
└───────────────────────────────────────┘
```

- Mã vẫn lưu ở khóa `localStorage` hiện có (`sqlserver-course:access-code`, qua `src/lib/exercise-storage.ts`). Lưu hoặc xóa xong, các phần đang mở trên trang dùng ngay mã mới: trang Luyện SQL tải lại tiến độ, coin và cờ admin của mã đó; trang bài tập dùng mã mới cho lần chạy kế tiếp.
- Hộp không tự kiểm mã. Server từ chối mã sai thì trang xử lý như hiện nay: xóa mã đã lưu và hỏi lại.
- Các ô nhập mã đang hiện khi chưa có mã (ở trang bài tập và Luyện SQL) giữ nguyên.
- Dùng được bằng bàn phím: mở bằng Enter/Space, Escape đóng, focus vào ô nhập khi mở và trả về nút đã mở khi đóng. Đọc được ở rộng 390 px và 1440 px.
- PR #15 (`fix/mobile-topnav`) đang sửa `TopBar.astro` và CSS thanh trên; thay đổi này nằm trong `ProgressMenu.tsx`. Nếu #15 merge trước thì rebase và kiểm lại menu ở màn hẹp.

### 5.4 Test, quy ước và README

- `tests/arcade-content.test.ts`: bỏ kiểm tổng 50 bài và tỉ lệ 20/20/10 trên toàn bộ. Thay bằng: mỗi chương đúng số bài khai trong `ARCADE_CHAPTERS`; cấp Cơ bản vẫn đúng 20 Dễ, 20 Vừa, 10 Khó; mỗi chương Trung cấp đúng 1 Dễ, 2 Vừa, 3 Khó; mỗi bài thuộc một chương đã khai, mỗi chương thuộc một cấp đã khai.
- Test mới cho: thứ tự mở và đánh số theo cấp; các đường API ở chế độ admin và mã thường theo bảng 5.2 (dùng fakes sẵn có ở `tests/helpers/arcade-fakes.ts`); thiếu `ARCADE_ADMIN_CODES` thì không ai là admin. Môi trường test không có jsdom, nên phần lưu, xóa, che mã và báo thay đổi của hộp mã truy cập nằm trong một module logic thuần có test; thao tác bàn phím và bề rộng kiểm bằng tay.
- Test chặn từ khóa chưa dạy (người dựng quyết): đáp án và `catches` của chương Trung cấp không chứa các từ khóa cấm ở 6.1 (`COUNT(DISTINCT`, `RIGHT JOIN`, `FULL JOIN`, `EXISTS`, `ROUND`, `OVER`, subquery `(SELECT`). Danh sách này mở rộng khi có chương mới. Reviewer vẫn là chốt chặn cho phần máy không bắt được.
- `docs/quy-uoc.md` **mục 2.8** (không tạo mục mới): ghi rõ phân bố 20/20/10 và giới hạn kiểu cột là của cấp Cơ bản; thêm quy tắc Trung cấp theo mục 6.1 của spec này và bảng chương 3-1 đến 3-5 theo mục 6.2. Mục 5 thêm: `ARCADE_ADMIN_CODES` là secret, người làm khóa học tự điền.
- `README.md`: mô tả Luyện SQL có hai cấp, biến `ARCADE_ADMIN_CODES`, chế độ admin và hộp mã truy cập. Trang Giới thiệu nói chỗ đổi mã.

### 5.5 Chương 3-1 đi cùng đợt 1

Viết đủ 6 bài chương 3-1 theo mục 6, kiểm và review như mục 7, rồi phát hành cùng nền tảng.

## 6. Nội dung chương 3-1 đến 3-5

### 6.1 Quy tắc chung của cấp Trung cấp

Giữ mọi quy tắc hiện có của mục 2.8 quy ước (một file YAML mỗi bài, bối cảnh nhân sự và các mảng gần, dữ liệu giả tự soạn, đề nói rõ cột, thứ tự cột, thứ tự dòng và phạm vi; mốc ngày cố định; không gợi ý; chuỗi tiếng Việt có `N`; ít nhất 2 unit test và 3 hidden test, mỗi hidden test có `catches`). Thêm:

- **Đề là yêu cầu công việc thực tế.** Câu đầu nói ai cần gì, để làm gì (đối chiếu sổ, chốt danh sách, báo cáo kỳ). Dữ liệu trông như dữ liệu thật: mã, tên, ngày, số tiền hợp lý.
- **Không trùng 18 bài tập của bài học 3.1–3.5** (chạy trên HRM_Demo: hồ sơ theo phòng/chức danh, đơn nghỉ, hợp đồng, kỳ lương). Arcade dùng bảng tự khai và yêu cầu khác, có thể cùng mảng nghiệp vụ.
- Kiểu cột vẫn chỉ dùng `varchar`, `nvarchar`, `date`, `decimal`, là bốn kiểu bài 1.3 đã dạy. Cột khóa được khai `PRIMARY KEY` hoặc `NOT NULL` khi đề cần dựa vào điều đó, và đề nói rõ.
- Mỗi đề kết tối đa **hai bảng**; kết từ ba bảng thuộc bài 3.6.
- **Cấm** từ khóa chưa dạy tới bài 3.5, ví dụ `COUNT(DISTINCT …)`, `RIGHT JOIN`, `FULL JOIN`, `EXISTS`, subquery, `ROUND`, hàm cửa sổ.
- **Độ khó Trung cấp:**
  - **Dễ:** cấu trúc mới của chương trên một yêu cầu thẳng.
  - **Vừa:** cấu trúc mới cộng ít nhất một kiến thức chương trước, hidden test có ít nhất một bẫy chính của chương.
  - **Khó:** phối ít nhất ba kiến thức đã học; học viên phải tự suy ra phạm vi dòng hoặc cách tính từ yêu cầu nghiệp vụ; hidden test bắt ít nhất hai bẫy khác nhau. Khó nhưng công bằng: mọi điều cần để làm đúng đều có trong đề, không đòi kiến thức ngoài các bài đã học.
- Thưởng giữ 10/20/30 coin theo độ khó.

### 6.2 Từng chương

Từ khóa thêm ở chương là những gì bài học tương ứng đã dạy (đã đối chiếu phần "Cấu trúc mới", "Vận dụng" và "Hay nhầm" của từng bài ngày 03/12/2026). Một bài được dùng mọi từ khóa của chương trước, cả cấp Cơ bản.

| Chương | Từ khóa thêm | Bẫy chính của hidden test | Hướng bài Khó |
|---|---|---|---|
| 3-1 | `COUNT(*)`, `COUNT(cột)`, `SUM`, `AVG`, `MIN`, `MAX`; `CAST(… AS decimal(10,2))` cho bình quân; hàm tổng hợp bọc `CASE` (`COUNT(CASE WHEN … THEN 1 END)`, `SUM(CASE WHEN … THEN … ELSE 0 END)`); `<` cho mốc ngày cuối | `COUNT(*)` khác `COUNT(cột)` khi có `NULL`; `AVG` bỏ `NULL` khỏi mẫu số; thêm `ELSE 0` vào `COUNT(CASE …)` làm đếm mọi dòng; không dòng nào đạt thì `COUNT` ra `0`, `SUM`/`AVG` ra `NULL`; biên đầu và cuối kỳ | Nhiều chỉ tiêu trên một dòng, có chỉ tiêu có điều kiện, phạm vi kỳ và trạng thái phải tự đặt |
| 3-2 | `GROUP BY` một hoặc hai cột; `ORDER BY` theo bí danh hoặc chỉ tiêu, có tiêu chí phụ | Quên `WHERE`; nhóm thêm cột mã làm mỗi nhóm một dòng; `NULL` ở khóa nhóm gộp thành một nhóm; nhóm không có dòng đạt thì vắng; hòa khi sắp | Nhóm theo cặp cột kèm chỉ tiêu `SUM(CASE …)`, sắp theo chỉ tiêu rồi khóa |
| 3-3 | `HAVING` với `COUNT`/`SUM`; `>`, `>=`, `<=`; `AND` trong `HAVING` | Điều kiện dòng đặt nhầm `HAVING` hoặc điều kiện nhóm đặt nhầm `WHERE`; biên `>` với `>=`; so ngưỡng với nhầm chỉ tiêu; hai cận | Lọc dòng trước, lọc nhóm sau, ngưỡng trên chỉ tiêu có điều kiện |
| 3-4 | `INNER JOIN … ON`; bí danh bảng `AS x`; cột có tiền tố `x.Cot`; kết bảng rồi `WHERE`, `GROUP BY`, `HAVING` | `ON` so nhầm cột (bảng trái có hai cột mã gần nghĩa, như mã người làm và mã người duyệt); dòng không có cặp bị loại; lấy hoặc lọc cột từ nhầm bảng khi hai bảng có cột cùng tên khác nghĩa; kết với bảng chi tiết một-nhiều thì `COUNT(*)` đếm dòng chi tiết, đề nói rõ đếm gì. Danh mục luôn khai khóa chính, không dùng bẫy mã lặp trong danh mục | Kết danh mục rồi tổng hợp và lọc nhóm, đề buộc hiển thị cả mã lẫn tên |
| 3-5 | `LEFT JOIN … ON`; `IS NULL` trên khóa của bảng bên phải; điều kiện thêm trong `ON` | Dùng `INNER JOIN`; kiểm `IS NULL` trên cột cho phép `NULL` thay vì khóa; đặt điều kiện loại ở `WHERE` thay vì `ON`; đếm dòng sau kết thay vì đếm cặp (`COUNT(*)` ra `1` cho người không có cặp, `COUNT(cột bên phải)` ra `0`) | Liệt kê mọi hồ sơ kèm số dòng khớp trong một kỳ, người chưa có ghi `0` |

Người dựng chọn tình huống, tên bài và dữ liệu cụ thể trong khuôn trên.

## 7. Kiểm và review

**Môi trường trong worktree** (người dựng quyết): chạy `npm ci` ở thư mục gốc và ở `api/`; chép file `.env` từ thư mục làm việc chính sang worktree mà không mở hay in nội dung (file này đã nằm trong `.gitignore`), vì `check:arcade` và `dev-server` đọc thông tin kết nối database `arcade` từ đó. Khi thử chế độ admin ở máy, truyền một mã thường và một mã admin dùng một lần qua biến môi trường của tiến trình; không ghi vào file nào, không phải mã thật trên Function App.

**Mỗi chương nội dung** (3-1 ở đợt 1; 3-2 đến 3-5 ở đợt 2):

1. `npm --prefix api run build`, rồi `npm --prefix api run check:arcade -- <chương> --write`; đọc lại `expected` bằng mắt; chạy lại không có `--write`. Mọi đáp án phải đúng, mọi `catches` qua hết unit test và trượt đúng hidden test của nó.
2. `npm test` (gồm `arcade-content`).
3. Review độc lập theo mục 4.5 quy ước: reviewer ngữ cảnh mới (Claude: Sonnet, effort high), bốn dòng vai trò, làm từng đề như người chỉ học tới hết chương đó trước khi xem `answer`, kiểm đề có thực tế không, có đủ dữ kiện không, có dùng từ khóa chưa dạy không. Report gốc và bảng xử lý lưu ở `docs/reviews/`.

**Nền tảng (đợt 1):**

- `npm test` (gồm test API ở `tests/arcade*.test.ts`), `npm --prefix api run typecheck`, `npm run build`, `npm run check:dist` (không có đáp án, `catches` hay dữ liệu hidden test trong `dist/`).
- Chạy API ở máy (`api/src/dev-server.ts`) với một mã thường và một mã admin trong file môi trường cục bộ: thử bảng 5.2 qua giao diện và gọi thẳng API bằng mã thường vào bài khóa.
- Hộp mã truy cập: đổi qua lại giữa hai mã, xóa mã, mã sai; bàn phím; rộng 390 px và 1440 px.
- Review tích hợp theo mục 4.5 quy ước, vì đổi API, component và đường thực hành chung.

`npm run check` đang lỗi trên `origin/main` ở `scripts/animations/render-order-top.mts`; bản sửa nằm trong PR #14. Không sửa lỗi đó trên nhánh này; ghi rõ trong bằng chứng nếu #14 chưa merge.

## 8. Phát hành

- Nhánh `feat/arcade-trung-cap`, worktree `E:/Projects/SQL-Lession-wt/arcade-trung-cap`, tách từ `origin/main` (`b069e1c`). Thư mục làm việc chính đang được phiên khác dùng; không commit ở đó.
- Push lên GitHub và merge vào `main` chỉ khi người làm khóa học đồng ý; push vào `main` deploy cả web lẫn API.
- **PR #14 cần merge trước đợt 1**, vì workflow Pages dừng ở `npm run check` cho tới khi có bản sửa đó. Nếu không, API có chương mới mà web không cập nhật.
- Trước khi dùng chế độ admin trên web, người làm khóa học tự thêm `ARCADE_ADMIN_CODES` vào Function App → Environment variables. Nếu cần lệnh `az`, người dựng đưa lệnh không chứa giá trị mã và chờ đồng ý.
- **Thử ở máy trước khi push đợt 1.** Khi nền tảng và chương 3-1 đã qua kiểm và review ở mục 7, người dựng chạy web và API trên máy (`npm run dev` và `api/src/dev-server.ts`) với một mã admin dùng một lần, chỉ có hiệu lực trên máy đó, rồi báo người làm khóa học địa chỉ localhost và mã. Người làm khóa học làm thử 6 bài; người dựng sửa theo nhận xét và ghi nhận xét về mức khó vào mục 2.8 quy ước. Chỉ khi người làm khóa học ưng mới xin push đợt 1.
- Đợt 2 cũng thử ở máy trước khi push nếu người làm khóa học muốn; sau đợt 1, key admin trên web dùng để duyệt những gì đã phát hành.

## 9. Phần để người dựng tự quyết

- Tên hiển thị của chương và bài, `id` từng bài, tình huống và dữ liệu, trong khuôn mục 6.
- Cách khai cấp trong `src/data/arcade.ts` và cách truyền thứ tự chơi theo cấp cho `isUnlocked`.
- Cách các island trên trang nhận mã mới (sự kiện trên `window` hay tải lại trang), miễn đúng hành vi ở 5.3.
- Bố cục hai khối cấp trên trang Luyện SQL và kiểu dáng hộp thoại, theo `src/styles/tokens.css` và `DESIGN.md`.
- Số dòng dữ liệu mỗi test và số test vượt mức tối thiểu.

## 10. Hiện trạng (2026-12-05)

Đợt 1 đã làm xong trên nhánh `feat/arcade-trung-cap` (rebase lên `origin/main` `3ed9c52`), chưa push. Đã qua kiểm bằng máy, review chương 3-1 và review tích hợp. Ngày 05/12/2026 người làm khóa học thử 6 bài ở máy, duyệt không yêu cầu sửa, và đồng ý push nhánh để mở PR; merge vào `main` (đăng web) là bước riêng. Bằng chứng: [đợt 1](../../verification/2026-12-03-arcade-trung-cap-dot-1.md); xử lý review: [chương 3-1](../../reviews/2026-12-03-arcade-chuong-3-1-disposition.md), [tích hợp](../../reviews/2026-12-03-arcade-trung-cap-tich-hop-disposition.md).

Những điểm đi xa hơn hoặc khác phần trên:

- Bẫy "`ELSE 0` trong `COUNT(CASE …)`" không dùng được làm hidden test riêng ở 3-1: câu sai chỉ bằng câu đúng khi điều kiện đúng trên mọi dòng, nên unit test sẽ mất ví dụ. Các bài thay bằng bẫy khác cùng chương (đếm nhầm cột, `SUM` ra `NULL`, đổi chỗ hai chỉ tiêu).
- Đề viết "để trống (NULL)", nói rõ "làm tròn" và giới hạn quy tắc "ghi 0" vào các dòng có trong phạm vi.
- Mã được giữ trong bộ nhớ của trang khi trình duyệt chặn lưu, kèm thông báo; phản hồi về muộn sau khi đổi mã bị bỏ qua.
- `check:dist` coi số trong unit test là đã công khai và kiểm cả số chỉ có trong hidden test.
- `api/src/dev-server.ts` đọc `DEV_SITE_ORIGIN` để site của worktree chạy ở cổng khác 4321.
- Khi push: hai workflow deploy chạy song song, nên trong vài phút trang 3-1 có thể báo `unknown-exercise` nếu site lên trước API.
