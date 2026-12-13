# Slide Phần 2: cấu trúc hàm và đề đọc hiểu SQL — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bộ slide `co-ban` dạy cấu trúc hàm ở 7 bài hàm và biến 17 tình huống thành đề đọc câu SQL rồi đoán kết quả.

**Architecture:** Thêm component `SqlCode` tô màu SQL dùng chung. `SqlFlow` có thêm chế độ thẻ cấu trúc hàm (`syntax`). `QueryFigure` hiện câu SQL và giả định ngay ở trạng thái đề. `FunctionDiagram` đổi ví dụ trùng đề. Nội dung `co-ban.mdx` được viết lại theo hai lớp đó. Một script Playwright kiểm 24 slide × mọi tình huống × hai trạng thái không tràn khung 1280×720.

**Tech Stack:** Astro 5 (MDX, component `.astro`), Vitest + `astro/container`, Playwright (`chromium.launch({channel:'chrome'})`).

**Spec:** `docs/superpowers/specs/2026-12-13-slide-phan-2-doc-hieu-design.md`

## Global Constraints

- Làm trong worktree `E:/Projects/SQL-Lession-wt/slide-phan-2`, nhánh `claude/slide-phan-2`. Không push, không mở PR khi người làm khóa học chưa đồng ý.
- Quy ước `docs/quy-uoc.md` mục 4.7 và `docs/presentation-template.md` là chuẩn: canvas 1280×720, vùng nội dung khoảng 1168×500, không thu nhỏ chữ để nhét nội dung; điều kiện ảnh hưởng kết luận hiện cùng ví dụ.
- Không đổi ID slide, alias (`co-ban`, `loai-phong`, `tim-ten`, `dong-hang`, `giu-null`, `kiem-tra`), thứ tự tình huống, `names`, `minutes` (2 mỗi slide, tổng 48).
- Không dựng lại GIF, không sửa bài `src/content/lessons/2-*.mdx`, `lam-quen.mdx`, Arcade, database.
- Tham số hàm đặt tên đúng như bài nguồn: `RIGHT(chuỗi, số_ký_tự)`, `NULLIF(a, b)`, `TRY_CONVERT(kiểu_đích, giá_trị, mã_định_dạng)`, `ROUND(số, số_chữ_số)`, `EOMONTH(ngày_gốc, số_tháng)`, `DATEADD(đơn_vị, số_lượng, ngày_gốc)`, `DATEDIFF(đơn_vị, ngày_đầu, ngày_cuối)`.
- Ví dụ trên slide cấu trúc lấy từ chính bài nguồn và không trùng dòng/giá trị đề kế tiếp hỏi.
- Đề dùng nguyên prop `query` hiện có (câu của bài nguồn, khớp GIF). Bảng trích = các dòng đầu vào ở cảnh đầu GIF (`public/lesson-animations/<scene>/step-1.png`, đối chiếu `manifest.json`). GIF lệch câu SQL thì dừng lại báo.
- Câu hỏi chỉ hỏi về dòng trong bảng trích; số tổng toàn bảng chỉ có trong lời giải, ghi rõ "trên toàn bộ dữ liệu".
- Database chỉ đọc. Không chạy SQL mới nếu câu không đổi.

## Review Focus

1. Câu SQL dài nhất (2.8 có `VALUES` 12 dòng, 2.12 có `CASE`) ở trạng thái đề và trạng thái lời giải phải vừa khung, không cuộn → `check-presentation-fit` ở Task 6.
2. Liên kết `?slide=<alias>` mở đúng tình huống ở trạng thái đề: thấy SQL và câu hỏi, chưa thấy đáp án → Task 6 kiểm `.result` ẩn, `.sql-code` hiện khi vừa tải.
3. Tắt JavaScript: câu SQL và câu hỏi vẫn đọc được, đáp án nằm trong `details` → Task 6 kiểm bản không JS.
4. GIF không tải được: khung "SQL từng bước" tự mở, câu SQL vẫn ở cột trái → test component ở Task 2.
5. Giả định (WITH TIES, bản chốt 2.12) vẫn hiện sau khi mở lời giải → Task 6 kiểm `.assumption` hiện ở cả hai trạng thái.

---

### Task 1: `SqlCode` và chế độ thẻ cấu trúc hàm của `SqlFlow`

**Files:**
- Create: `src/components/presentations/SqlCode.astro`
- Modify: `src/components/presentations/SqlFlow.astro`
- Test: `tests/presentation-components.test.ts` (mới, theo mẫu `tests/projection-relation.test.ts`)

**Interfaces:**
- Produces: `SqlCode.astro` — Props `{ sql: string }`, render `<pre class="sql-code">`; từ khóa viết hoa `\b[A-Z_]{2,}\b` bọc `<b>`, chuỗi `N?'…'` và `[…]` bọc `<b class="literal">` (đúng regex `parts` đang có trong `SqlFlow`). Style tô màu và `tab-size:2` chuyển từ `SqlFlow` sang đây.
- Produces: `SqlFlow` thêm nhánh props `{ id: string; note: string; heading: string; example: <kiểu example của FunctionDiagram>; syntax: { code: string; meaning: string }[]; syntaxTitle?: string; nested?: string }` (các prop `sql`, `explanation`, `fragment`, `steps`, `focus` là `never`). Cột trái: `h3` = `syntaxTitle ?? 'Cấu trúc hàm'`; mỗi mục `code` render bằng `SqlCode`, `meaning` là một dòng dưới đó; có `nested` thì thêm nhãn cố định `Hàm lồng nhau: đọc từ trong ra ngoài` và `SqlCode` của `nested`. Cột phải giữ `FunctionDiagram`. Nhánh `sql` cũ giữ nguyên hành vi, chỉ đổi sang dùng `SqlCode`.

- [ ] **Step 1: Viết test thất bại**

```ts
it('SqlCode marks keywords and literals', async () => {
  const html = await container.renderToString(SqlCode, { props: { sql: "SELECT MaNV FROM NhanVien WHERE MaPB = N'KD'" } });
  expect(html).toMatch(/<pre[^>]*class="sql-code/);
  expect(html).toMatch(/<b[^>]*>SELECT<\/b>/);
  expect(html).toMatch(/<b[^>]*class="literal[^"]*"[^>]*>N(?:'|&#39;)KD(?:'|&#39;)<\/b>/); // Astro có thể escape dấu nháy
});
it('SqlFlow syntax mode shows a function card instead of a query', async () => {
  const html = await container.renderToString(SqlFlow, { props: {
    id: 't', note: 'n', heading: 'h', example: 'label',
    syntax: [{ code: 'RIGHT(chuỗi, số_ký_tự)', meaning: 'Lấy số_ký_tự ký tự từ bên phải' }],
    nested: "CONCAT(RIGHT(MaNV, 3), N' - ', UPPER(HoTen))" } });
  for (const text of ['Cấu trúc hàm', 'số_ký_tự', 'Hàm lồng nhau: đọc từ trong ra ngoài', 'UPPER']) expect(html).toContain(text);
  expect(html).not.toContain('Cấu trúc câu SQL');
  expect(html).not.toContain('Thứ tự xử lý logic');
});
it('SqlFlow query mode keeps the logic-order rail', async () => {
  const html = await container.renderToString(SqlFlow, { props: {
    id: 'q', note: 'n', sql: 'SELECT MaNV\nFROM NhanVien', explanation: 'e',
    steps: [['FROM', 'NhanVien'], ['SELECT', 'MaNV']], focus: 1 } });
  expect(html).toContain('Cấu trúc câu SQL');
  expect(html).toContain('Thứ tự xử lý logic');
});
```

- [ ] **Step 2: Chạy test, thấy thất bại**

Run: `npx vitest run tests/presentation-components.test.ts`
Expected: FAIL, không import được `SqlCode.astro`.

- [ ] **Step 3: Tạo `SqlCode.astro` và thêm nhánh `syntax` vào `SqlFlow.astro` theo Interfaces**

- [ ] **Step 4: Chạy lại test và toàn bộ test slide**

Run: `npx vitest run tests/presentation-components.test.ts tests/presentations.test.ts`
Expected: PASS (bộ slide chưa dùng `syntax` nên test cũ vẫn đạt).

- [ ] **Step 5: Commit** `git add -- src/components/presentations/SqlCode.astro src/components/presentations/SqlFlow.astro tests/presentation-components.test.ts` rồi commit "Thêm thẻ cấu trúc hàm cho slide cấu trúc".

### Task 2: `QueryFigure` hiện câu SQL và giả định ở trạng thái đề

**Files:**
- Modify: `src/components/presentations/QueryFigure.astro`
- Test: `tests/presentation-components.test.ts`

**Interfaces:**
- Consumes: `SqlCode` (Task 1).
- Produces: props giữ nguyên. Thứ tự render mới: cột trái `SqlCode(query)` → `p.task` → `div.theory` (slot) → `p.result`; cột phải `div.sample` → `p.assumption` (nếu có) → `div.media`. `p.assumption` nằm ngoài `details.steps`; bỏ `<pre>{query}</pre>` khỏi `details.steps` (SQL đã ở cột trái), giữ `ol` các bước, liên kết tải GIF và hành vi tự mở khi ảnh lỗi. `Practice.astro` không đổi: `.sql-code` và `.assumption` không thuộc danh sách bị ẩn. Bỏ cột cố định `452px`; cỡ cột và chữ code do người làm chọn, phải qua Task 6.

- [ ] **Step 1: Viết test thất bại**

```ts
it('QueryFigure shows the query and assumption before the answer, outside the steps panel', async () => {
  const html = await container.renderToString(QueryFigure, { props: {
    scene: '2-7-strings', query: "SELECT MaNV\nFROM NhanVien\nWHERE MaPB = 'IT';",
    question: 'Câu này trả gì?', answer: 'Đáp án', caption: 'Trích', columns: ['MaNV'], rows: [['NV007']],
    assumption: 'Giả sử dữ liệu chốt ngày 21/10/2026.' } });
  const steps = html.indexOf('<details class="steps"');
  expect(html.indexOf('sql-code')).toBeGreaterThan(-1);
  expect(html.indexOf('sql-code')).toBeLessThan(html.indexOf('class="task"'));
  expect(html.indexOf('class="task"')).toBeLessThan(html.indexOf('class="result"'));
  expect(html.indexOf('Giả sử dữ liệu chốt')).toBeLessThan(steps);
  expect(html.slice(steps)).not.toContain('<pre');
  expect(html.slice(steps)).toContain('<ol');
});
```

- [ ] **Step 2: Chạy test, thấy thất bại** — Run: `npx vitest run tests/presentation-components.test.ts -t QueryFigure`. Expected: FAIL (chưa có `sql-code`).
- [ ] **Step 3: Sửa `QueryFigure.astro` theo Interfaces**
- [ ] **Step 4: Chạy lại** — Expected: PASS.
- [ ] **Step 5: Commit** "Hiện câu SQL và giả định ngay trên đề".

### Task 3: `FunctionDiagram` không lộ đáp án

**Files:**
- Modify: `src/components/presentations/FunctionDiagram.astro`
- Test: `tests/presentation-components.test.ts`

**Interfaces:**
- Produces: giữ tên `example` (`missing`, `label`, `convert`, `ratio`, `month`, `days`, `case`); đổi hình và câu `descriptions` của bốn ví dụ:
  - `missing` (2.5): bảng giá trị theo bài 2.5 — ô `NULL` → `IS NULL` đúng → `COALESCE(ô, N'(chưa có)')` cho `(chưa có)`; chuỗi rỗng `''` → sai → giữ `''`; `tu.ov@hrmdemo.vn` (NV031) → sai → giữ email.
  - `convert` (2.8): `CAST('20260403' AS date)` → `2026-04-03`; `'03/04/2026'` với mã `103` → ngày 3 tháng 4, không ghi mã có thể thành 4 tháng 3; `NULLIF('', '')` → `NULL`; chuỗi không thành ngày → `TRY_CONVERT` trả `NULL`, `CONVERT` báo lỗi (chỉ ghi bằng lời, không dùng giá trị của đề).
  - `month` (2.10): từ `21/11/2026`, `EOMONTH(…, -1)` → `31/10/2026` → `DATEADD(day, 1, …)` → `01/11/2026`; `EOMONTH(…)` → `30/11/2026` → `01/12/2026`.
  - `days` (2.11): ngày chốt `21/10/2026`, `DATEADD(day, 30, …)` → `20/11/2026`; `DATEDIFF(day, 21/10, 21/10) = 0`, `DATEDIFF(day, 21/10, 20/11) = 30`. Không có mã hợp đồng.

- [ ] **Step 1: Viết test thất bại**

```ts
it.each([
  ['missing', ['(chưa có)', 'tu.ov@hrmdemo.vn'], ['NV044', 'NV008']],
  ['convert', ['103', '20260403'], ['31/02/2026', 'Ba dấu cách']],
  ['month', ['31/10/2026', '01/11/2026', '01/12/2026'], ['HD20']],
  ['days', ['20/11/2026', '= 30'], ['HD2025-014', '31/10', '10 ngày']],
] as const)('FunctionDiagram %s teaches without the practice answer', async (example, must, never) => {
  const html = await container.renderToString(FunctionDiagram, { props: { id: 'f', heading: 'h', example } });
  for (const text of must) expect(html).toContain(text);
  for (const text of never) expect(html).not.toContain(text);
});
```

- [ ] **Step 2: Chạy, thấy thất bại** — Run: `npx vitest run tests/presentation-components.test.ts -t FunctionDiagram`. Expected: FAIL ở `missing`, `convert`, `month`, `days`.
- [ ] **Step 3: Vẽ lại bốn ví dụ trong khung SVG `640×288` hiện có, cập nhật `descriptions`**
- [ ] **Step 4: Chạy lại** — Expected: PASS.
- [ ] **Step 5: Commit** "Đổi ví dụ sơ đồ hàm để không trùng đề".

### Task 4: Slide cấu trúc trong `co-ban.mdx`

**Files:**
- Modify: `src/content/presentations/co-ban.mdx` (12 slide `cau-truc-*`, frontmatter `keywords`)
- Test: `tests/presentations.test.ts`

**Interfaces:**
- Consumes: nhánh `syntax` của `SqlFlow` (Task 1), ví dụ mới (Task 3).
- Produces: `cau-truc-5`, `cau-truc-7` … `cau-truc-12` dùng `syntax` + `example`; `cau-truc-1` … `cau-truc-4`, `cau-truc-6` giữ `sql` + `steps`. Thẻ cho từng bài theo bảng "Slide cấu trúc của bài hàm" trong spec; `syntaxTitle` là `Cấu trúc điều kiện và hàm` (2.5) và `Cấu trúc CASE` (2.12). `nested` dùng biểu thức lồng thật của bài ở 2.7 (`CONCAT(RIGHT(MaNV, 3), N' - ', UPPER(HoTen))`), 2.8, 2.9, 2.10. `cau-truc-3` thêm một câu về `LIKE` (`_` đúng một ký tự, `%` từ 0 ký tự trở lên). `keywords` thêm `LIKE`, `LEN`, `LTRIM`, `RTRIM`. Ghi chú người giảng của slide cấu trúc nói về tham số, giá trị trả về và một hiểu nhầm về hàm.

- [ ] **Step 1: Viết test thất bại** (trong `describe('Phần 2 · SQL cơ bản')`, dùng `blocks` như test ghép cặp hiện có)

```ts
it('teaches function syntax on function lessons and keeps the query rail elsewhere', () => {
  const functionLessons = ['2.5', '2.7', '2.8', '2.9', '2.10', '2.11', '2.12'];
  lessons.forEach((num, i) => {
    const structure = blocks[i * 2];
    if (functionLessons.includes(num)) { expect(structure).toContain('syntax={'); expect(structure).not.toContain(' sql={'); }
    else expect(structure).toContain(' sql={');
  });
});
it('keeps structure slides from giving away the next answer', () => {
  const forbidden: Record<string, string[]> = {
    '2.5': ['NV044', 'NV008'], '2.7': ['NV011'], '2.8': ['31/02/2026', 'Ba dấu cách'],
    '2.9': ['NV004', 'NV005'], '2.10': ['HD20'], '2.11': ['HD2025-014', '10 ngày'], '2.12': ['NV003', 'NV045'],
  };
  for (const [num, tokens] of Object.entries(forbidden)) {
    const structure = blocks[lessons.indexOf(num) * 2];
    for (const token of tokens) expect(structure, `${num} ${token}`).not.toContain(token);
  }
});
```

- [ ] **Step 2: Chạy, thấy thất bại** — Run: `npx vitest run tests/presentations.test.ts`. Expected: FAIL ở hai test mới.
- [ ] **Step 3: Viết lại 12 slide cấu trúc theo Interfaces**
- [ ] **Step 4: Chạy lại** — Expected: PASS, kể cả test `blocks[8]` chứa `example="missing"`.
- [ ] **Step 5: Commit** "Dạy cấu trúc hàm trên slide cấu trúc Phần 2".

### Task 5: Slide thực hành đọc SQL trong `co-ban.mdx`

**Files:**
- Modify: `src/content/presentations/co-ban.mdx` (12 slide thực hành)
- Test: `tests/presentations.test.ts`

**Interfaces:**
- Consumes: `QueryFigure` mới (Task 2), `SqlCode` (Task 1) cho hai khối tĩnh.
- Produces:
  - 15 `QueryFigure`: `question` theo bảng câu hỏi trong spec, bắt người học đọc câu SQL; `rows`/`columns`/`caption` = dòng đầu vào ở `step-1.png` của scene, chỉ giữ cột câu SQL dùng; `answer` khớp `manifest.json` (`alt`, `scenes[].alt`), số tổng ghi "trên toàn bộ dữ liệu". Riêng 2.8: slide cấu trúc đã dùng dòng `03/04/2026`, nên đề hỏi ba dòng `002`, `003`, `004` cùng ra `NULL`: dòng nào vì ngày sai, dòng nào vì thiếu.
  - `assumption` của `dong-hang` nêu NV040 vào làm `04/08/2025` như NV044 và ngày thật `05/05/2025`; đáp án: 6 dòng theo giả định, 5 trên HRM_Demo. `assumption` của 2.12 nêu bản chốt `21/10/2026`.
  - Khối `tim-ten`: thêm `<SqlCode sql={"WHERE HoTen LIKE N'Nguy_n%'"} />` trước câu hỏi. Khối `kiem-tra`: thay `projection-path` bằng `SqlCode` của `CASE` đã đổi thứ tự (mốc 1 năm trước mốc 3 năm), hỏi NV007 (vào làm `13/02/2017`) nhận nhãn nào. File import `SqlCode`.
  - Ghi chú người giảng của slide thực hành: cách đọc câu theo thứ tự xử lý (FROM → WHERE → SELECT → ORDER BY) hoặc từ trong ra ngoài, và một hiểu nhầm khi đọc. Không chép phần "Hay hiểu nhầm"/"Giải thích" của slide cấu trúc. Giữ câu phân bổ thời lượng ở ghi chú `cau-truc-1`.

- [ ] **Step 1: Viết test thất bại**

```ts
it('shows SQL in all 17 practice variants and keeps ids and aliases', () => {
  const practice = blocks.filter((_, i) => i % 2 === 1);
  const figures = practice.flatMap(block => block.split('<QueryFigure ').slice(1));
  const statics = practice.flatMap(block => block.split('<div data-slide-alias').slice(1));
  expect(figures).toHaveLength(15);
  expect(statics).toHaveLength(2);
  for (const part of statics) expect(part.split('projection-question')[0]).toContain('<SqlCode ');
  expect([...source.matchAll(/<Slide id="([^"]+)"/g)].map(m => m[1])).toEqual([
    'cau-truc-1','chon-cot','cau-truc-2','loc-phong','cau-truc-3','ghep-dieu-kien','cau-truc-4','moi-nhat',
    'cau-truc-5','gia-tri-thieu','cau-truc-6','cap-ma','cau-truc-7','nhan','cau-truc-8','doc-ngay',
    'cau-truc-9','ty-le','cau-truc-10','loc-thang','cau-truc-11','het-han','cau-truc-12','tham-nien']);
  expect([...source.matchAll(/(?:alias="|<span id="|data-slide-alias id=")([a-z-]+)"/g)].map(m => m[1]).sort())
    .toEqual(['co-ban', 'dong-hang', 'giu-null', 'kiem-tra', 'loai-phong', 'tim-ten']);
});
it('does not copy presenter notes between the two slides of a lesson', () => {
  const note = (block: string, label: string) => block.match(new RegExp(`\\*\\*${label}:\\*\\* (.+)`))?.[1];
  for (let i = 0; i < blocks.length; i += 2)
    for (const label of ['Hay hiểu nhầm', 'Giải thích']) expect(note(blocks[i], label), `${lessons[i / 2]} ${label}`).not.toBe(note(blocks[i + 1], label));
});
it('states the WITH TIES assumption on the question', () => {
  const ties = source.split('alias="dong-hang"')[1].split('</QueryFigure>')[0];
  expect(ties).toMatch(/assumption="[^"]*04\/08\/2025[^"]*05\/05\/2025/);
});
```

(`source` là chuỗi MDX đã đọc trong test ghép cặp; đưa `source` và `blocks` lên mức `describe` để các test dùng chung.)

- [ ] **Step 2: Chạy, thấy thất bại** — Run: `npx vitest run tests/presentations.test.ts`. Expected: FAIL ở ba test mới.
- [ ] **Step 3: Đối chiếu từng scene: mở `public/lesson-animations/<scene>/step-1.png` và `manifest.json`, ghi dòng đầu vào và đáp án của 15 đề vào hồ sơ lượt (Task 7) trước khi viết.** Kết quả kiểm được: mỗi đề có bảng trích khớp ảnh, đáp án khớp `alt`. Lệch thì dừng lại báo người làm khóa học.
- [ ] **Step 4: Viết lại 12 slide thực hành theo Interfaces**
- [ ] **Step 5: Chạy lại** — Run: `npx vitest run tests/presentations.test.ts tests/presentation-components.test.ts`. Expected: PASS.
- [ ] **Step 6: Commit** "Đổi 17 tình huống Phần 2 sang đề đọc câu SQL".

### Task 6: Script kiểm vừa khung và bản không JavaScript

**Files:**
- Create: `scripts/check-presentation-fit.mts`

**Interfaces:**
- Produces: chạy bằng `node scripts/check-presentation-fit.mts`, đọc `PRESENTATION_URL` (mặc định `http://localhost:4325/microsoft-sql-lession`) và `DECK` (mặc định `co-ban`). Mở `/bai-giang/<deck>/` ở viewport `1600×1000`, Chrome headless như `scripts/animations/check-browser.mts`. Với mỗi tình huống (ID slide; với tình huống có alias thì `?slide=<alias>`): khi vừa tải thì `.sql-code` hiện và `.result` ẩn (slide thực hành); bấm `ArrowRight` để mở lời giải. Ở cả hai trạng thái: `section.scrollHeight <= clientHeight + 1` và `scrollWidth <= clientWidth + 1`; nếu có `.assumption` thì nó hiện. Slide cấu trúc chỉ kiểm vừa khung. Sau đó mở lại trang với `javaScriptEnabled: false`: mỗi `.practice` có `.sql-code` và `.task` hiện, `.result` nằm trong khối chỉ hiện khi `details[data-answer]` mở. Không có `pageerror`. In bảng kết quả từng tình huống; có lỗi thì exit 1.

- [ ] **Step 1: Viết script theo Interfaces**
- [ ] **Step 2: Chạy với dev server worktree** (cấu hình `slide-p2-site` trong `.claude/launch.json` của thư mục chính, cổng 4325) — Run: `node scripts/check-presentation-fit.mts`. Expected: 24 slide, 17 tình huống × 2 trạng thái đều đạt, exit 0. Không đạt thì sửa CSS (Task 2) hoặc rút chữ (Task 4–5), không thu nhỏ chữ dưới cỡ hiện có, rồi chạy lại.
- [ ] **Step 3: Commit** "Thêm kiểm slide vừa khung 1280×720".

### Task 7: Kiểm phát hành, review độc lập, hồ sơ

**Files:**
- Create: `docs/verification/2026-12-13-slide-p2-doc-hieu.md` (hồ sơ lượt: phạm vi, quyết định, bảng đối chiếu GIF của Task 5, bằng chứng, xử lý review, giới hạn)
- Create: `docs/reviews/2026-12-13-slide-p2-doc-hieu.md` (report gốc review nội dung), `docs/reviews/2026-12-13-slide-p2-doc-hieu-tich-hop.md` (report gốc review tích hợp)
- Modify: spec (thêm mục "Trạng thái" trỏ tới hồ sơ), plan này (mục "Sai khác so với plan"), memory `project-course-status.md`

- [ ] **Step 1: Chạy bộ kiểm** — `npm test`, `npm run check`, `npm run build`, `npm run check:dist`, `node scripts/check-presentation-fit.mts`. Expected: test đạt hết, `check` 0 errors, `check:dist` OK. Ghi lệnh, kết quả, commit vào hồ sơ.
- [ ] **Step 2: Xem bằng mắt ở 1280×720** cả trang lớp và trang người giảng: một slide hàm, một đề có giả định, đề 2.8 dài nhất, ở hai trạng thái; thử dừng/phát, phóng to, "SQL từng bước", đồng bộ hai cửa sổ khi đổi tình huống. Ghi phần đã thử và chưa thử.
- [ ] **Step 3: Review độc lập nội dung cả bộ** — một agent ngữ cảnh mới, model Sonnet, effort high, gói reviewer theo `docs/bien-soan.md` và mục 4.5 quy ước. Mục tiêu giao: học viên đọc hiểu câu SQL; quyết định đã duyệt: spec. Reviewer tự giải từng đề trước khi xem đáp án, chỉ ghi `docs/reviews/2026-12-13-slide-p2-doc-hieu.md`.
- [ ] **Step 4: Review tích hợp** — agent ngữ cảnh mới, Sonnet/high, phạm vi `SqlCode`, `SqlFlow`, `QueryFigure`, `FunctionDiagram`, `Practice` (không đổi nhưng phụ thuộc class), trang lớp/người giảng, bản không JS, ảnh lỗi, giảm chuyển động; chỉ ghi `docs/reviews/2026-12-13-slide-p2-doc-hieu-tich-hop.md`.
- [ ] **Step 5: Xử lý mọi finding, kể cả finding nhỏ** — sửa theo test trước khi có thể; ghi Làm theo / Làm một phần / Không làm theo kèm căn cứ trong hồ sơ; chạy lại kiểm bị ảnh hưởng.
- [ ] **Step 6: Đồng bộ tài liệu** — mục "Trạng thái" trong spec, "Sai khác so với plan" trong plan, memory trạng thái khóa học. Commit "Ghi hồ sơ và review slide Phần 2 đọc hiểu".
- [ ] **Step 7: Báo người làm khóa học** kết quả, link xem thử và hỏi trước khi push hay mở PR.

## Sai khác so với plan

- Khung đầu của GIF chương 2 là `from.png`, không phải `step-1.png`.
- Task 4: thẻ 2.8 bỏ dòng `CAST`; code trong thẻ 19px; `TRY_CONVERT` dùng tên tham số `giá_trị_nguồn`; `keywords` thêm `CAST`.
- Task 5: câu SQL trên đề được ngắt dòng lại (có test giữ nội dung); slot giải thích để trống; câu hỏi ẩn khi mở lời giải; bảng trích WITH TIES 6/8 dòng; code đề 18px, ô bảng đệm 5px.
- Task 6: script viết sớm trong Task 5 để đo, commit ở Task 6.
- Task 7: người làm khóa học bỏ phần review và xử lý finding; review tích hợp dừng, chưa có report. Chi tiết ở [hồ sơ lượt](../../verification/2026-12-13-slide-p2-doc-hieu.md).
