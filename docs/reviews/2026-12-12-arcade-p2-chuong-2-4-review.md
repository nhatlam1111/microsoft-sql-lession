# Review độc lập: Arcade cấp Cơ bản, chương 2-4 "Sắp xếp và lấy đầu danh sách"

Ngày: 12/12/2026. Vai trò: reviewer độc lập theo `docs/quy-uoc.md` §4.5, đóng vai người học chỉ có Excel cơ bản, đã học phần 1 và các bài 2.1 tới 2.4.

## 1. Phạm vi và cách làm

Phạm vi: bốn file `src/content/arcade/2-4/ba-khoan-lon-nhat.yaml`, `hai-cap-sap-xep.yaml`, `thuong-dong-hang.yaml`, `top-sau-khi-loc.yaml`.

Đã đọc: `docs/quy-uoc.md` §2.8, bài `src/content/lessons/2-4-sap-xep-va-top.mdx` (toàn bộ, gồm hai khối AnimatedFlow và phần Hay nhầm, Memo), `src/content/exercises/2-4-sap-xep-va-top.yaml` (ba bài tập của bài, để kiểm trùng đề), `src/lib/arcade-types.ts`, `src/data/arcade.ts` (dòng chương 2-4), và tra đúng mục trong 1.3, 2.2, 2.3 khi cần (kiểu `decimal`, `varchar`, `N'…'`, `AND`, `IN`).

Cách làm với mỗi đề: đọc đề như học viên, tự viết hướng giải trước khi xem `answer`; kiểm tiền đề; sau đó tính lại `expected` bằng tay từ dữ liệu vào; với từng `catches`, lần tay xem câu sai có qua hết unit test và trượt hidden test của nó không; kiểm một nghĩa và công bằng của bẫy.

Không chạy SQL, npm, `check:arcade`, API hay trình duyệt, nên mọi "qua/trượt" dưới đây là lần tay, chưa phải kết quả chạy thật.

## 2. Kết luận ngắn

Bốn đề đều làm được chỉ từ đề, bảng đã khai và kiến thức tới hết 2.4. Không tìm thấy lỗi sai có căn cứ, không có đề nào đòi kiến thức chưa dạy. Tôi tính lại toàn bộ `expected` (4 đề, 5 + 6 + 5 + 6 test) đều đúng. Mọi `catches` lần tay đều qua hết unit test và trượt hidden test của nó. Cấu trúc đúng quy ước: 1 Dễ, 2 Vừa, 1 Khó, đúng một đề tìm lỗi (`hai-cap-sap-xep`), `order` 1 tới 4, `lessons` trỏ tới bài có thật.

Có một số điểm biên tập mức thấp tới trung bình, chủ yếu về độ khó của đề Khó và độ độc lập của hidden test. Không có phát hiện nào chặn.

## 3. Phát hiện

### 3.1 Sai có căn cứ

Không có.

### 3.2 Thiếu tiền đề

Không có. Chi tiết ở bảng mục 5. Hai điểm tôi đã soi kỹ rồi loại:

- `WITH TIES` (đề `thuong-dong-hang`): bài 2.4 dạy ở mục "Vận dụng trên cùng tình huống" kèm câu mẫu `TOP (5) WITH TIES`, một AnimatedFlow riêng và một dòng Memo. Đủ để làm đề.
- So sánh mã dạng chuỗi (`MaKC`, `MaNV`, `MaUV` "nhỏ hơn" đứng trước): bài chỉ nói "mã nhỏ hơn lên trước", không giải thích chuỗi được xếp theo từng ký tự. Dữ liệu cả bốn đề đều dùng mã cùng độ dài, nên không có chỗ nào học viên bị phạt vì điều này. Chỉ ghi nhận, không phải lỗi của đề.

### 3.3 Đã dạy nhưng khó tìm

**D1. `WITH TIES` nằm ở mục "Vận dụng", không có trong `goal` và `summary` của bài.** Vị trí: `src/content/lessons/2-4-sap-xep-va-top.mdx`, mục "Vận dụng trên cùng tình huống"; ảnh hưởng đề `thuong-dong-hang`. Tác động: học viên chỉ lướt phần giải thích chính rồi sang đề có thể không thấy `WITH TIES`. Giảm nhẹ: đoạn bài tập cuối bài có liên kết thẳng về mục này, và đề tự nêu quy tắc đồng hạng bằng lời nghiệp vụ ("ai có doanh số bằng người đứng thứ ba cũng được thưởng"), nên học viên biết mình đang thiếu gì và quay lại tìm được. Đề xuất: không cần sửa đề; nếu muốn thì ghi `WITH TIES` vào `summary` của bài. Mức thấp.

### 3.4 Biên tập

**B1. `thuong-dong-hang`: hidden test 3 và 4 chồng nhau, `catches` của test 4 không tách riêng.**
Vị trí: `tests[2]` và `tests[3]` của `thuong-dong-hang.yaml`.
Câu gốc: test 3 `catches` là `TOP (3) … ORDER BY DoanhSo DESC, MaNV ASC`; test 4 `catches` là `TOP (3) WITH TIES … ORDER BY DoanhSo DESC, MaNV ASC`.
Tác động: câu sai của test 4 (WITH TIES nhưng thêm `MaNV` vào `ORDER BY` nên mất đồng hạng) trả 3 dòng, nên cũng trượt test 3 (mong đợi 4 dòng). Câu sai của test 3 trả 3 dòng nên cũng trượt test 4 (mong đợi 5 dòng). Hai hidden test cùng bắt cả hai lỗi, vì thế "mỗi hidden test bắt một lỗi cụ thể" chỉ đúng về tên, không đúng về hành vi. Hệ quả thực tế nhỏ: học viên mắc một trong hai lỗi đều thấy cả hai test trượt, nên không biết lỗi nằm ở thiếu `WITH TIES` hay ở tiêu chí phụ làm mất đồng hạng. Tôi chưa đọc cách `check:arcade` định nghĩa "trượt đúng", nên chưa biết nó có chấp nhận chồng này không.
Đề xuất: giữ test 3 cho lỗi thiếu `WITH TIES`. Với test 4, thêm hình dạng dữ liệu mà lỗi khác mới trượt, ví dụ ba người đồng hạng nhất và hai người đồng hạng ba để bắt cả câu dùng `TOP (4)`/số cứng. Hoặc chấp nhận chồng và ghi rõ trong `catches` rằng hai test cùng phủ khối đồng hạng. Mức thấp.

**B2. `top-sau-khi-loc` (Khó) gần như phiên âm trực tiếp yêu cầu sang SQL và gần với bài tập 2-4-2 của bài.**
Vị trí: `top-sau-khi-loc.yaml`, trường `prompt`; so với `src/content/exercises/2-4-sap-xep-va-top.yaml`, bài 2-4-2.
Câu gốc: "trong những hồ sơ ứng tuyển vị trí KT và có trạng thái “Đạt vòng 1”, lấy tối đa hai hồ sơ có điểm cao nhất … xếp điểm giảm dần; cùng điểm thì ngày nộp sớm hơn lên trước; vẫn trùng thì mã tăng dần."
Tác động: mỗi mệnh đề trong đề tương ứng một mệnh đề SQL theo thứ tự đọc (hai điều kiện `AND`, `TOP (2)`, ba tiêu chí `ORDER BY`). Đối chiếu bài tập 2-4-2 ("hồ sơ IT đang làm, tối đa ba, ngày mới nhất trước, cùng ngày thì mã tăng dần"), đề Khó chỉ thêm một tiêu chí phụ và đổi bảng. Quy ước §2.8 muốn "đề có bẫy, không một chiều": bẫy nằm ở dữ liệu và cách hiểu yêu cầu. Ở đây bẫy chỉ nằm ở hidden test (quên một điều kiện lọc hoặc một tiêu chí phụ), còn đề không có chỗ nào cần suy luận. Đề vẫn đúng, một nghĩa và công bằng; vấn đề chỉ là mức "Khó" mỏng so với "Vừa" (`thuong-dong-hang`), trong khi `thuong-dong-hang` có chỗ phải tự suy ra.
Đề xuất (quyết định thuộc người làm khóa học): nếu muốn đề Khó có sức nặng, thêm một chỗ phải đọc kỹ, ví dụ nói điểm bằng người đứng thứ hai vẫn được mời phỏng vấn nhưng vẫn giữ tiêu chí phụ (sẽ mâu thuẫn, nên cân nhắc), hoặc thêm hidden test cho trường hợp ít hơn hai hồ sơ đạt (hiện không có test nào có ít hơn hai dòng sau lọc, dù đề viết "tối đa hai" và bảng quy ước liệt kê bẫy "ít hơn n dòng"). Nếu giữ nguyên thì chấp nhận được. Mức thấp tới trung bình.

**B3. `thuong-dong-hang`: bảng `DoanhSoQuy` không khai khóa, đề nói "ba người".**
Vị trí: `thuong-dong-hang.yaml`, `tables` và `prompt`.
Tác động: học viên cẩn thận sẽ hỏi: nếu một nhân viên có hai dòng trong cùng quý thì "ba người" tính thế nào? Muốn gộp dòng phải dùng nhóm (`GROUP BY`) chưa dạy tới 2.4. Cả bốn bộ test đều chỉ có mỗi người một dòng mỗi quý, nên đáp án đúng, nhưng đề không nói điều đó. Cấp Cơ bản không khai `PRIMARY KEY` (quy ước chỉ yêu cầu ở Trung cấp), nên cách sửa nằm ở lời đề.
Đề xuất: thêm vài chữ vào đề, ví dụ "mỗi nhân viên có một dòng trong mỗi quý". Mức thấp.

**B4. `ba-khoan-lon-nhat`: hai trong ba `catches` ít giống lỗi người học thật.**
Vị trí: `ba-khoan-lon-nhat.yaml`, `tests[3]` (id 4) và `tests[4]` (id 5).
Câu gốc: id 4 `catches` là `TOP (4)`; id 5 `catches` là `WHERE SoTien >= 1000000`.
Tác động: người học đọc "ba khoản" rất khó viết `TOP (4)`, và đề không có gì gợi ý ngưỡng một triệu để viết thêm `WHERE`. Hai hidden test này bắt lỗi đúng về mặt kỹ thuật (tôi lần tay thấy cả hai qua unit test và trượt test của chúng), nhưng quy ước §2.8 muốn ưu tiên lỗi người học chương đó có thể mắc. Lỗi đúng trọng tâm chương ("thiếu tiêu chí phụ": chỉ viết `ORDER BY SoTien DESC`) không có `catches` riêng. Test id 3 đặt dữ liệu theo thứ tự ngược (C24, C23, C22, C21) nên thực tế có thể bắt luôn lỗi này, nhưng thứ tự dòng khi hòa không được SQL Server bảo đảm, nên không nên coi đó là bằng chứng. Tôi chưa chạy nên không khẳng định được.
Đề xuất: thay `catches` của id 4 hoặc id 5 bằng câu chỉ có `ORDER BY SoTien DESC` (không tiêu chí phụ), kèm dữ liệu hòa mà thứ tự nhập không trùng thứ tự mã. Mức thấp.

**B5. `hai-cap-sap-xep`: hidden test 5 phụ thuộc thứ tự trả dòng khi hòa.**
Vị trí: `hai-cap-sap-xep.yaml`, `tests[4]` (id 5).
Câu gốc: `catches` là `ORDER BY MaPB ASC, NgayVaoLam DESC` (thiếu `MaNV`); dữ liệu nhập NV142 trước NV141 để câu sai dễ trả sai thứ tự.
Tác động: khi hai dòng hòa trên mọi tiêu chí `ORDER BY`, thứ tự giữa chúng không được bảo đảm; câu sai có thể tình cờ trả NV141 trước và qua test. Với bảng nhỏ nạp theo thứ tự nhập thì nhiều khả năng trượt như mong muốn, nhưng đây là điều tôi chưa xác minh được khi không chạy. `top-sau-khi-loc` test 5 và 6 không gặp vấn đề này vì câu sai ở đó có tiêu chí phụ khác làm kết quả xác định.
Đề xuất: chạy `check:arcade 2-4` và chú ý riêng test này; nếu lệch thì đổi dữ liệu để câu thiếu `MaNV` bị lệch một cách xác định (ví dụ cho hai dòng hòa kèm một dòng thứ ba chen vào giữa theo thứ tự nhập). Mức thấp, chờ kết quả chạy.

**B6. `ba-khoan-lon-nhat`, hidden test 3: nội dung khoản chi "Tiền A", "Tiền B"…**
Vị trí: `tests[2]` (id 3), cột `NoiDung`.
Tác động: quy ước muốn dữ liệu trông như thật. Học viên có thể mở hidden test (kết quả `OpenResponse` trong `arcade-types.ts`) nên sẽ thấy. Cột này không được chọn nên không ảnh hưởng chấm. Đề xuất: đổi thành nội dung thật (Văn phòng phẩm, Tiếp khách…). Mức rất thấp.

## 4. Phần giữ được

- **Đề tìm lỗi `hai-cap-sap-xep` làm đúng quy ước.** Câu lỗi nạp sẵn có hai lỗi: ngày tăng dần (lộ ngay ở unit test 1, vì IT NV101 ngày 2025-06-01 phải đứng trước NV103 ngày 2025-02-01) và `MaNV DESC` (chỉ lộ ở hidden test 3, đúng bằng `catches` đã khai). Triệu chứng trong đề ("người vào làm sớm nhất lại đứng đầu") chỉ lộ lỗi thứ nhất, lỗi thứ hai buộc học viên đối chiếu yêu cầu "cùng ngày thì mã nhân viên tăng dần". Đúng tinh thần "lỗi còn lại chỉ lộ khi đối chiếu". Bài 2.4 có hẳn mục "Hay nhầm" số 1 về `DESC` chỉ áp một cột, nên có đủ tiền đề để tự sửa.
- **Đề một nghĩa.** Mọi đề nêu cột, thứ tự cột (khác thứ tự cột trong bảng ở `hai-cap-sap-xep`, đúng bẫy cần có), thứ tự dòng, phạm vi dòng. `ordered: false` chỉ dùng ở `thuong-dong-hang`, nơi đề nói rõ "thứ tự dòng không quan trọng". Các đề `ordered: true` đều có tiêu chí phụ tới mã để không hòa. Tôi không tìm được cách đọc đúng chữ mà làm khác `answer` vẫn hợp lý.
- **`thuong-dong-hang` có bẫy đúng trọng tâm chương.** Unit test không đòi `WITH TIES` (test 1 không hòa ở ngưỡng, test 2 hòa ở hạng 1 và 2 nhưng không thêm dòng); hidden test 3 và 4 mới có đồng hạng ở ngưỡng. Đúng bảng bẫy "đồng hạng ở ngưỡng, tiêu chí phụ làm mất đồng hạng". Hidden test 5 bắt thiếu lọc quý, đề đã nói rõ "chỉ xét các dòng của quý đó" nên công bằng.
- **Hidden test `top-sau-khi-loc` sắc nét.** Sáu test, mỗi `catches` bỏ đúng một mảnh (thiếu lọc trạng thái, thiếu lọc vị trí, thiếu tiêu chí ngày, tiêu chí mã đổi chiều); tất cả đều xác định, không phụ thuộc thứ tự hòa. Unit test 1 còn cài một hồ sơ IT điểm thấp, đúng kiểu "dữ liệu gần giống nhưng không vào top".
- **`expected` đúng.** Tính lại toàn bộ bằng tay từ dữ liệu vào, kể cả định dạng điểm `decimal(4,1)` ("9.0") và số tiền `decimal(12,0)`. Không lệch chỗ nào.
- **Từ khóa đúng phạm vi.** Chỉ dùng `SELECT`, `WHERE`, `AND`, `=`, `>=` (trong `catches`), `N'…'`, `ORDER BY`, `ASC`, `DESC`, `TOP`, `WITH TIES`. Không dùng `GETDATE()`, không dùng `GROUP BY`/subquery. Kiểu cột chỉ `varchar`, `nvarchar`, `date`, `decimal`. Tên cột không có khoảng trắng. Số trong đề viết liền, nhãn phải gõ đúng đặt trong “…”.
- **Không trùng đề với bài.** Không đề nào trùng chữ hay cấu trúc nguyên với ví dụ chính (năm hồ sơ đang làm mới nhất ở `NhanVien`). Bảng khai riêng cho từng đề, bối cảnh kế toán, nhân sự, kinh doanh, tuyển dụng đúng danh mục §2.8. (Lưu ý riêng cho `top-sau-khi-loc` ở B2.)

## 5. Bảng tiền đề từng đề

| Đề | Kiến thức cần | Đã dạy ở |
|---|---|---|
| `ba-khoan-lon-nhat` (Dễ) | `SELECT` hai cột theo thứ tự đề | 2.1 |
| | `TOP (n)` ngay sau `SELECT`; ít hơn n dòng thì trả hết | 2.4, mục "Sắp danh sách trước khi lấy những dòng đầu" |
| | `ORDER BY … DESC, … ASC`, mỗi cột một hướng, tiêu chí phụ khi hòa | 2.4, cùng mục và mục "Hay nhầm" số 1 |
| | Kiểu `decimal(12,0)`, `varchar(10)`, `nvarchar` để đọc bảng khai | 1.3 |
| `hai-cap-sap-xep` (Vừa, tìm lỗi) | Nhận ra `DESC` chỉ áp một cột; mặc định `ASC` khi bỏ hướng | 2.4, mục "Hay nhầm" số 1 và đoạn "Mỗi cột có hướng riêng, mặc định là ASC" |
| | Sắp theo nhiều cột từ trái sang phải; thứ tự cột chọn khác thứ tự cột bảng | 2.4 (nhiều cột), 2.1 (chọn cột theo thứ tự đề) |
| | Kiểu `date` | 1.3 |
| `thuong-dong-hang` (Vừa) | `WHERE` lọc một cột bằng `=` với chuỗi `varchar` có nháy đơn | 2.2 (nháy đơn cho `'KD'` ở 2.3) |
| | `TOP (n) WITH TIES` và `ORDER BY` bắt buộc đi kèm; tiêu chí phụ làm mất đồng hạng | 2.4, mục "Vận dụng trên cùng tình huống" (đoạn "Lấy cả những hồ sơ cùng ngày", câu mẫu và AnimatedFlow `2-4-top-with-ties`), dòng Memo cuối |
| | Thứ tự xử lý `WHERE` trước `TOP` | 2.4, mục "Đọc câu SQL qua các bước" và "Hay nhầm" số 3 |
| `top-sau-khi-loc` (Khó) | `WHERE` hai điều kiện nối `AND`; chuỗi `N'Đạt vòng 1'` có dấu | 2.2 (`N'…'`), 2.3 (`AND`) |
| | `TOP (2)` sau lọc, `ORDER BY` ba tiêu chí với hướng khác nhau (`DESC`, `ASC`, `ASC`) | 2.4 |
| | Kiểu `decimal(4,1)`, `date`, `nvarchar(20)` | 1.3 |

Không dòng nào dựa vào kiến thức sau 2.4.

## 6. Giới hạn

- Chỉ đọc file. Không chạy SQL, `npm`, `check:arcade`, API hay trình duyệt. Mọi kết luận "qua unit test, trượt hidden test" là lần tay trên dữ liệu YAML, không phải kết quả chạy trên SQL Server. Đặc biệt chưa xác minh được thứ tự dòng khi hòa (B4, B5).
- Chưa đọc mã `check:arcade` nên không biết nó có chấp nhận hai hidden test cùng bắt một câu sai (B1) hay có tự kiểm "ít nhất một lỗi lộ ra ở unit test" như quy ước nói.
- Không xác minh phát biểu trong bài 2.4 về dữ liệu thật `HRM_Demo` (ví dụ "truy vấn trả 5 dòng"); ngoài phạm vi review đề.
- Không đọc bài các chương sau, đáp án hay tài liệu ngoài; nếu cần kiến thức bù thì đã đánh dấu (không có chỗ nào).
- Review này không thay bằng chứng chạy `check:arcade 2-4`, và "Ready" của report không phải quyền push.
