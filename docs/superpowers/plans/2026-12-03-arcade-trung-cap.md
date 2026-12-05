# SQL Arcade cấp Trung cấp (đợt 1), key admin và hộp mã truy cập: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm cấp Arcade Trung cấp với chương 3-1 (6 bài), mã admin mở mọi bài và mọi hidden test, và một hộp xem/đổi mã truy cập; người làm khóa học thử ở máy trước khi push.

**Architecture:** Cấp là thuộc tính của chương trong `src/data/arcade.ts`; thứ tự mở và đánh số tính trong từng cấp bằng hàm dùng chung ở `src/lib/arcade-play.ts`, site và API cùng gọi. Quyền admin do API quyết định từ `ARCADE_ADMIN_CODES`; site chỉ đọc cờ `admin` để hiển thị. Hộp mã truy cập là một island dialog trong menu Tiến độ, báo đổi mã cho các island khác bằng sự kiện `window`.

**Tech Stack:** Astro 5 + React islands, TypeScript, Vitest (không có jsdom, render bằng `renderToStaticMarkup`), Azure Functions (Node), mssql, YAML bài luyện.

**Spec:** [docs/superpowers/specs/2026-12-03-arcade-trung-cap-design.md](../specs/2026-12-03-arcade-trung-cap-design.md). Quy tắc nội dung: `docs/quy-uoc.md` mục 2.8, 4.5, 5.

**Nơi làm:** worktree `E:/Projects/SQL-Lession-wt/arcade-trung-cap`, nhánh `feat/arcade-trung-cap` (không có upstream). Mọi lệnh dưới đây chạy trong thư mục này. Không commit ở `E:/Projects/SQL Lession`.

## Global Constraints

- Admin **không** nhận `answer` hay `catches` ở bất kỳ phản hồi nào; chỉ nhận dữ liệu và `expected` của hidden test.
- Quyền admin chỉ do API quyết định từ `ARCADE_ADMIN_CODES`; thiếu biến này thì không ai là admin và mọi đường khác chạy như cũ.
- Mã admin được nhận ở mọi đường như mã trong `ACCESS_CODES`, kể cả `/api/run`, `/api/grade`, `/api/ping`.
- Không gõ, in hay commit mã truy cập, mã admin, mật khẩu; không mở hay in `.env`. Mã dùng một lần cho thử ở máy chỉ truyền qua biến môi trường của tiến trình.
- Database `arcade`: schema `dbo` chỉ ghi trong transaction hoàn tác (qua `check:arcade`/API); schema `arcade` chỉ đổi qua API.
- Push và merge chỉ khi người làm khóa học đồng ý; PR #14 phải merge trước khi push đợt 1.
- Bài luyện: kiểu cột chỉ `varchar`, `nvarchar`, `date`, `decimal`; chuỗi tiếng Việt có `N`; ngày trong YAML có dấu nháy; số không có dấu ngăn hàng nghìn; nhãn học viên phải gõ đúng đặt trong “…”; không `GETDATE()`; không gợi ý; ≥ 2 unit test, ≥ 3 hidden test, mỗi hidden test có `catches`.
- Trung cấp: mỗi chương 6 bài, 1 Dễ, 2 Vừa, 3 Khó; mỗi đề kết tối đa hai bảng; cấm `COUNT(DISTINCT`, `RIGHT JOIN`, `FULL JOIN`, `EXISTS`, `ROUND`, `OVER`, subquery `(SELECT`.
- Chữ trên giao diện, đúng từng chữ: `Chế độ admin`, `Mã truy cập…` (mục menu), `Mã truy cập` (tiêu đề hộp), `Đổi mã`, `Đang dùng:`, `Chưa có mã`, `Hiện`, `Ẩn`, `Mã mới`, `Lưu mã`, `Xóa mã khỏi máy này`, `Mã dùng chung cho bài tập và Luyện SQL trên trình duyệt này.`, `Hai cấp Cơ bản và Trung cấp mở riêng. Trong mỗi cấp, xong bài trước mới mở bài sau.`
- Dùng "kết bảng" cho `JOIN`; không emoji.

## Review Focus

1. **Biến môi trường có khoảng trắng hoặc mã trùng** (`ARCADE_ADMIN_CODES= adm , a` với `a` cũng nằm trong `ACCESS_CODES`): mã được cắt khoảng trắng, không lặp, `a` vẫn là admin. Test ở Task 2 (`readCodes`).
2. **Trình duyệt chặn lưu trữ** (ẩn danh, chặn cookie): bấm Lưu mã không ném lỗi, các island vẫn được báo. Test ở Task 4 (`storeAccessCode` với storage ném lỗi).
3. **Tab cũ của admin vẫn còn nút Mở test** và gọi `/api/arcade/open`: không trừ coin, không ghi `OpenedTest`. Test ở Task 2.
4. **Học viên đang làm dở Cơ bản**: bài đã xong vẫn mở; bài đầu Trung cấp mở dù chưa xong Cơ bản; bài thứ hai Trung cấp vẫn khóa. Test ở Task 1 và Task 2.
5. **Đổi mã khi trang bài đang hiện kết quả của mã cũ**: kết quả, lần nộp và trạng thái cũ bị xóa, trang tải lại theo mã mới. Không test tự động được (không jsdom); kiểm tay ở Task 9, bước 4.

---

### Task 1: Cấp trong dữ liệu và thứ tự mở theo cấp

**Files:**
- Modify: `src/data/arcade.ts`
- Modify: `src/lib/arcade-play.ts`
- Test: `tests/arcade-play.test.ts`

**Interfaces:**
- Produces:
  - `type LevelId = 'co-ban' | 'trung-cap'`
  - `interface ArcadeLevel { id: LevelId; name: string }`, `ARCADE_LEVELS: ArcadeLevel[] = [{ id: 'co-ban', name: 'Cơ bản' }, { id: 'trung-cap', name: 'Trung cấp' }]`
  - `ArcadeChapter` thêm `level: LevelId`; chín chương hiện có mang `level: 'co-ban'`, giữ nguyên các trường khác. Chương 3-1 **chưa** khai ở task này (Task 7).
  - `levelPlayOrder<T extends { id: string; chapter: string; order: number }>(chapters: ArcadeChapter[], list: T[], id: string): string[]` — thứ tự chơi (đã sắp bằng `sortChallenges`) của các bài cùng cấp với bài `id`; rỗng khi không biết `id` hoặc chương của nó.
  - `interface ChallengePlace { level: LevelId; levelName: string; chapterNumber: number; n: number; total: number; nextId: string | null }`
  - `challengePlaces<T extends { id: string; chapter: string; order: number }>(levels: ArcadeLevel[], chapters: ArcadeChapter[], list: T[]): Record<string, ChallengePlace>` — `chapterNumber` là vị trí chương (từ 1) trong các chương đã khai của cấp đó; `n`, `total`, `nextId` tính trong cấp.
  - `isUnlocked` giữ nguyên chữ ký; người gọi truyền `levelPlayOrder(...)`.

- [ ] **Step 1: Cài dependencies cho worktree**

Run: `npm ci && npm --prefix api ci`
Expected: hai lệnh kết thúc không lỗi.

- [ ] **Step 2: Viết test hỏng**

Thêm vào `tests/arcade-play.test.ts`:

```ts
const levelChapters: ArcadeChapter[] = [
  { id: '2-1', level: 'co-ban', title: 'A', lesson: 'l', size: 2 },
  { id: '3-1', level: 'trung-cap', title: 'B', lesson: 'l', size: 2 },
];
const levelList = [
  { id: 'y', chapter: '3-1', order: 2 }, { id: 'a', chapter: '2-1', order: 1 },
  { id: 'x', chapter: '3-1', order: 1 }, { id: 'b', chapter: '2-1', order: 2 },
];

it('keeps a separate play order for each level', () => {
  expect(levelPlayOrder(levelChapters, levelList, 'b')).toEqual(['a', 'b']);
  expect(levelPlayOrder(levelChapters, levelList, 'x')).toEqual(['x', 'y']);
  expect(levelPlayOrder(levelChapters, levelList, 'zz')).toEqual([]);
});

it('opens the first challenge of every level and nothing past it', () => {
  expect(isUnlocked(levelPlayOrder(levelChapters, levelList, 'x'), new Set(), 'x')).toBe(true);
  expect(isUnlocked(levelPlayOrder(levelChapters, levelList, 'y'), new Set(['b']), 'y')).toBe(false);
  expect(isUnlocked(levelPlayOrder(levelChapters, levelList, 'y'), new Set(['x']), 'y')).toBe(true);
});

it('numbers challenges and links the next one inside their level', () => {
  const p = challengePlaces(ARCADE_LEVELS, levelChapters, levelList);
  expect(p.b).toEqual({ level: 'co-ban', levelName: 'Cơ bản', chapterNumber: 1, n: 2, total: 2, nextId: null });
  expect(p.x).toEqual({ level: 'trung-cap', levelName: 'Trung cấp', chapterNumber: 1, n: 1, total: 2, nextId: 'y' });
});

it('puts every declared chapter in a declared level', () => {
  for (const c of ARCADE_CHAPTERS) expect(ARCADE_LEVELS.map(l => l.id), c.id).toContain(c.level);
});
```

- [ ] **Step 3: Chạy để thấy hỏng**

Run: `npx vitest run tests/arcade-play.test.ts`
Expected: FAIL vì `levelPlayOrder`, `challengePlaces`, `ARCADE_LEVELS` chưa có; `tsc` báo `level` thiếu trên `ArcadeChapter`.

- [ ] **Step 4: Cài đặt** `ARCADE_LEVELS`, `LevelId`, `level` trong `src/data/arcade.ts`; `levelPlayOrder`, `challengePlaces`, `ChallengePlace` trong `src/lib/arcade-play.ts`. Sửa mọi fixture `ArcadeChapter` trong `tests/` đang thiếu `level` (ví dụ `tests/arcade-view.test.ts`) bằng `level: 'co-ban'`.

- [ ] **Step 5: Chạy lại**

Run: `npx vitest run tests/arcade-play.test.ts tests/arcade-view.test.ts tests/arcade-content.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit** `git commit -m "Give Arcade chapters a level and unlock each level on its own"`

### Task 2: API: key admin và mở bài theo cấp

**Files:**
- Create: `api/src/codes.ts`
- Modify: `api/src/arcade.ts`, `api/src/index.ts`, `api/src/dev-server.ts`, `src/lib/arcade-types.ts`
- Test: `tests/arcade.test.ts`, `tests/arcade-config.test.ts`

**Interfaces:**
- Consumes: `levelPlayOrder`, `ArcadeChapter`, `ARCADE_CHAPTERS` (Task 1).
- Produces:
  - `readCodes(env: Record<string, string | undefined>, fallback?: string): { codes: string[]; adminCodes: string[] }` — tách theo dấu phẩy, cắt khoảng trắng, bỏ rỗng; `codes` = mã của `ACCESS_CODES` (hoặc `fallback` khi biến này không có) nối mã admin, bỏ trùng, giữ thứ tự xuất hiện.
  - `ArcadeDeps` thêm `adminCodes: string[]` và `chapters: ArcadeChapter[]`.
  - `MeResponse` thêm `admin: boolean`.
  - Hành vi theo bảng 5.2 của spec: với mã admin, `handleChallenge` trả `unlocked: true` và `opened` gồm mọi hidden test (`publicTest`); `handleArcadeRun` chạy mọi test, mọi kết quả `shown: true`; `handleSubmit` hiện mọi test và vẫn gọi `store.submit`; `handleOpen` trả `{ ok: true, coins: state.coins, test: publicTest(test) }` mà không gọi `store.open`.

- [ ] **Step 1: Viết test hỏng**

Trong `tests/arcade.test.ts`, mở rộng `world()`: thêm bài `intro = { ...fakeChallenge('x', 1), chapter: '3-1' }` vào `challenges` (sau `second`), `adminCodes: ['adm']`, `chapters: [{ id: '2-1', level: 'co-ban', title: 'A', lesson: 'l', size: 2 }, { id: '3-1', level: 'trung-cap', title: 'B', lesson: 'l', size: 1 }]`. Sửa test `gives a new learner 20 coins` để mong đợi thêm `admin: false`. Thêm:

```ts
it('tells the page whether the code is an admin', async () => {
  const { deps } = world();
  expect((await handleMe('adm', deps)).body).toEqual({ ok: true, coins: 20, completed: [], admin: true });
});

it('opens the first challenge of the next level without the levels before it', async () => {
  const { deps } = world();
  expect((await handleChallenge('x', 'abc', deps)).body).toMatchObject({ unlocked: true });
});

it('opens every challenge for an admin and shows every hidden test', async () => {
  const { deps } = world();
  const r = (await handleChallenge('b', 'adm', deps)).body as ChallengeState;
  expect(r.unlocked).toBe(true);
  expect(r.opened.map(t => t.id)).toEqual([3, 4, 5]);
});

it('runs and shows every test for an admin', async () => {
  const { deps, calls } = world();
  const r = (await handleArcadeRun(asked({ challenge: 'b' }), 'adm', deps)).body as ArcadeRunResponse;
  expect(calls).toEqual([1, 2, 3, 4, 5]);
  expect(r.tests.every(t => t.shown)).toBe(true);
});

it('shows an admin every test on submit and still records it', async () => {
  const { deps, submissions } = world();
  const r = (await handleSubmit(asked({ challenge: 'b' }), 'adm', deps)).body as SubmitResponse;
  expect(r.tests.every(t => t.shown)).toBe(true);
  expect(submissions).toHaveLength(1);
});

it('opens a hidden test for an admin without charging or saving it', async () => {
  const { deps, state } = world();
  const r = (await handleOpen({ challenge: 'b', test: 3 }, 'adm', deps)).body as OpenResponse;
  expect(r).toMatchObject({ ok: true, coins: 20, test: { id: 3 } });
  expect(state.opened).toEqual([]);
  expect(state.coins).toBe(20);
});

it('never sends an answer or a catches statement, even to an admin', async () => {
  const { deps } = world();
  const replies = [
    await handleChallenge('b', 'adm', deps), await handleArcadeRun(asked({ challenge: 'b' }), 'adm', deps),
    await handleSubmit(asked({ challenge: 'b' }), 'adm', deps), await handleOpen({ challenge: 'b', test: 3 }, 'adm', deps),
  ];
  for (const r of replies) expect(JSON.stringify(r.body)).not.toMatch(/SELECT TOP 0|"answer"|"catches"/);
});
```

Trong `tests/arcade-config.test.ts` thêm:

```ts
it('reads access and admin codes, trimmed and without repeats', () => {
  expect(readCodes({ ACCESS_CODES: ' a , b ,', ARCADE_ADMIN_CODES: ' adm , a ' })).toEqual({ codes: ['a', 'b', 'adm'], adminCodes: ['adm', 'a'] });
  expect(readCodes({}, 'dev')).toEqual({ codes: ['dev'], adminCodes: [] });
  expect(readCodes({ ARCADE_ADMIN_CODES: 'adm' }, 'dev')).toEqual({ codes: ['dev', 'adm'], adminCodes: ['adm'] });
});
```

và mở rộng test `the Function App and the local server both offer every Arcade route` để kiểm cả hai file chứa `readCodes(`.

- [ ] **Step 2: Chạy để thấy hỏng**

Run: `npx vitest run tests/arcade.test.ts tests/arcade-config.test.ts`
Expected: FAIL (`readCodes` chưa có, `admin` thiếu trong `MeResponse`, bài `b` khóa với `adm`).

- [ ] **Step 3: Cài đặt** `readCodes` trong `api/src/codes.ts`; trong `api/src/arcade.ts`: `admit` nhận mã có trong `codes` (đã gồm admin), thêm `isAdmin(deps, code)`, hàm `unlocked` dùng `deps.adminCodes` và `levelPlayOrder(deps.chapters, deps.challenges, id)`, các nhánh admin theo Interfaces. `api/src/index.ts` dùng `readCodes(process.env)`; `api/src/dev-server.ts` dùng `readCodes(localEnv(), 'dev')` và cập nhật comment đầu file; cả hai truyền `chapters: ARCADE_CHAPTERS`.

- [ ] **Step 4: Chạy lại**

Run: `npx vitest run tests/arcade.test.ts tests/arcade-config.test.ts && npm --prefix api run typecheck`
Expected: PASS, typecheck không lỗi.

- [ ] **Step 5: Commit** `git commit -m "Let admin codes open every Arcade challenge and hidden test"`

### Task 3: Dữ liệu hiển thị theo cấp

**Files:**
- Modify: `src/lib/arcade-view.ts`
- Test: `tests/arcade-view.test.ts`

**Interfaces:**
- Consumes: `levelPlayOrder`, `ArcadeLevel`, `LevelId` (Task 1).
- Produces:
  - `ChapterView` thêm `level: LevelId`; `number` = vị trí chương trong các chương đã khai của cấp đó.
  - `chapterView(chapters: ArcadeChapter[], challenges: ChallengeCard[], completed: ReadonlySet<string>, admin = false): ChapterView[]` — `item.n` đánh trong cấp; với `admin` mọi bài chưa xong là `current`.
  - `interface LevelView { id: LevelId; name: string; done: number; total: number; chapters: ChapterView[]; next: ChapterItem | null }`
  - `levelView(levels: ArcadeLevel[], view: ChapterView[]): LevelView[]` — theo thứ tự `levels`, bỏ cấp không có chương nào trong `view`; `next = nextItem(chapters của cấp)`.

- [ ] **Step 1: Viết test hỏng**

Thêm chương `{ id: '3-1', level: 'trung-cap', title: 'Ba', lesson: 'l', size: 1 }` vào fixture `chapters` và bài `{ id: 'x', chapter: '3-1', order: 1, title: 'X', difficulty: 'kho' }` vào một mảng `withIntro = [...challenges, x]`. Thêm:

```ts
it('starts numbering again in each level and opens its first challenge', () => {
  const v = chapterView(chapters, withIntro, new Set());
  expect(v.find(c => c.id === '3-1')).toMatchObject({ level: 'trung-cap', number: 1, items: [{ id: 'x', n: 1, status: 'current' }] });
});

it('opens everything for an admin and keeps what is done', () => {
  const v = chapterView(chapters, withIntro, new Set(['a']), true);
  expect(v.flatMap(c => c.items.map(i => i.status))).toEqual(['done', 'current', 'current', 'current']);
});

it('groups chapters by level, each with its own count and next challenge', () => {
  const levels = levelView(ARCADE_LEVELS, chapterView(chapters, withIntro, new Set(['a'])));
  expect(levels.map(l => [l.id, l.done, l.total, l.next?.id])).toEqual([['co-ban', 1, 3, 'b'], ['trung-cap', 0, 1, 'x']]);
  expect(levelView(ARCADE_LEVELS, chapterView(chapters, challenges, new Set())).map(l => l.id)).toEqual(['co-ban']);
});
```

- [ ] **Step 2: Chạy để thấy hỏng**

Run: `npx vitest run tests/arcade-view.test.ts`
Expected: FAIL (`levelView` chưa có, `level` thiếu, bài `x` đang `locked`).

- [ ] **Step 3: Cài đặt** `chapterView` theo cấp (dùng `levelPlayOrder` cho `n` và trạng thái) và `levelView` trong `src/lib/arcade-view.ts`.

- [ ] **Step 4: Chạy lại**

Run: `npx vitest run tests/arcade-view.test.ts`
Expected: PASS, cả các test cũ.

- [ ] **Step 5: Commit** `git commit -m "Show Arcade progress level by level"`

### Task 4: Hộp mã truy cập

**Files:**
- Create: `src/lib/access-code.ts`, `src/components/islands/AccessCodeDialog.tsx`
- Modify: `src/lib/events.ts`, `src/components/islands/ProgressMenu.tsx`, `src/components/islands/ExerciseWorkspace.tsx`, `src/components/islands/ArcadeWorkspace.tsx`, `src/styles/islands.css`
- Test: `tests/access-code.test.ts`

**Interfaces:**
- Produces:
  - `EVENTS` thêm `openAccessCode: 'access-code:open'`, `accessCodeChanged: 'access-code:changed'`.
  - `cleanCode(input: string): string | null` — cắt khoảng trắng hai đầu; rỗng thì `null`.
  - `maskCode(code: string): string` — `'•'.repeat(Math.max(code.length - 2, 4))`, cộng hai ký tự cuối khi `code.length > 4`.
  - `storeAccessCode(code: string | null, deps?: { storage?: Storage; notify?: () => void }): void` — gọi `saveAccessCode(code, storage)` rồi `notify()` (mặc định `emit(EVENTS.accessCodeChanged)`), kể cả khi lưu thất bại.
  - `onAccessCodeChange(listener: () => void): () => void` — đăng ký sự kiện `accessCodeChanged` trên `window`, trả hàm hủy.
  - `AccessCodeDialog(props: { open: boolean; code: string | null; onSave: (code: string) => void; onForget: () => void; onClose: () => void })` — `role="dialog"`, `aria-modal="true"`, tiêu đề `Mã truy cập`; dòng `Đang dùng:` với `maskCode(code)` hoặc `Chưa có mã`; nút `Hiện`/`Ẩn` đổi giữa mã che và mã đầy đủ; ô `Mã mới` và nút `Lưu mã` (gọi `onSave(cleanCode(...))` khi khác `null`); nút `Xóa mã khỏi máy này` (tắt khi `code === null`); dòng `Mã dùng chung cho bài tập và Luyện SQL trên trình duyệt này.`. Escape đóng, focus vào ô nhập khi mở, giữ Tab trong hộp bằng `nextFocusIndex` (`src/lib/focus-trap.ts`), trả focus khi đóng, như `DbDiagram.tsx`.

- [ ] **Step 1: Viết test hỏng** `tests/access-code.test.ts`

```ts
it('trims what was typed and refuses an empty code', () => {
  expect(cleanCode('  abc ')).toBe('abc');
  expect(cleanCode('   ')).toBeNull();
});

it('hides all but the last two characters', () => {
  expect(maskCode('abcdef12')).toBe('••••••12');
  expect(maskCode('abcd')).toBe('••••');
  expect(maskCode('ab')).toBe('••••');
});

it('saves or forgets the code, then tells the page each time', () => {
  const storage = memoryStorage();
  const notify = vi.fn();
  storeAccessCode('k1', { storage, notify });
  expect(loadAccessCode(storage)).toBe('k1');
  storeAccessCode(null, { storage, notify });
  expect(loadAccessCode(storage)).toBeNull();
  expect(notify).toHaveBeenCalledTimes(2);
});

it('still tells the page when the browser blocks storage', () => {
  const fail = () => { throw new Error('blocked'); };
  const blocked = { getItem: fail, setItem: fail, removeItem: fail } as unknown as Storage;
  const notify = vi.fn();
  expect(() => storeAccessCode('k1', { storage: blocked, notify })).not.toThrow();
  expect(notify).toHaveBeenCalledTimes(1);
});

it('shows the code masked, and an empty box when there is none', () => {
  const html = (code: string | null) => renderToStaticMarkup(createElement(AccessCodeDialog, { open: true, code, onSave() {}, onForget() {}, onClose() {} }));
  expect(html('abcdef12')).toContain('••••••12');
  expect(html('abcdef12')).not.toContain('abcdef12');
  expect(html(null)).toContain('Chưa có mã');
  expect(html(null)).toMatch(/<button[^>]*disabled[^>]*>Xóa mã khỏi máy này/);
});
```

`memoryStorage()` là một `Storage` giả dựng bằng `Map` ngay trong file test.

- [ ] **Step 2: Chạy để thấy hỏng**

Run: `npx vitest run tests/access-code.test.ts`
Expected: FAIL (module chưa có).

- [ ] **Step 3: Cài đặt** `src/lib/access-code.ts`, `AccessCodeDialog.tsx`, sự kiện mới trong `src/lib/events.ts`, kiểu dáng trong `src/styles/islands.css` theo token hiện có.

- [ ] **Step 4: Gắn hộp vào trang.** `ProgressMenu.tsx`: thêm mục `Mã truy cập…` (`role="menuitem"`) trước `Xuất tiến độ ra file`; bấm thì đóng menu, đọc `loadAccessCode()` rồi mở hộp; nghe `EVENTS.openAccessCode` để mở hộp từ trang khác; `onSave`/`onForget` gọi `storeAccessCode` rồi đóng hộp. `ExerciseWorkspace.tsx`: `useEffect(() => onAccessCodeChange(() => setCode(loadAccessCode())), [])`. `ArcadeWorkspace.tsx`: khi mã đổi thì đặt lại `state`, `results`, `ranSql`, `submitted`, `failure` về `null` rồi `setCode(loadAccessCode())`.

- [ ] **Step 5: Chạy lại**

Run: `npx vitest run tests/access-code.test.ts && npm run check`
Expected: test PASS; `astro check` không có lỗi mới ngoài lỗi đã biết ở `scripts/animations/render-order-top.mts` (spec mục 7).

- [ ] **Step 6: Commit** `git commit -m "Add one place to view and change the access code"`

### Task 5: Trang Luyện SQL và trang bài theo cấp

**Files:**
- Modify: `src/components/islands/ArcadeHome.tsx`, `src/pages/luyen-sql/index.astro`, `src/pages/luyen-sql/[id].astro`, `src/styles/arcade.css`

**Interfaces:**
- Consumes: `ARCADE_LEVELS`, `challengePlaces` (Task 1); `MeResponse.admin` (Task 2); `chapterView`, `levelView`, `LevelView` (Task 3); `EVENTS.openAccessCode`, `onAccessCodeChange` (Task 4).
- Produces: `ArcadeHome` nhận thêm prop `levels: ArcadeLevel[]`.

- [ ] **Step 1: `ArcadeHome.tsx`.** Đoạn đầu thay câu "{n} bài nối tiếp nhau…" bằng `Hai cấp Cơ bản và Trung cấp mở riêng. Trong mỗi cấp, xong bài trước mới mở bài sau.`, giữ đoạn giải thích coin. Khối số liệu chung: số coin, nút `Đổi mã` (`type="button"`, `emit(EVENTS.openAccessCode)`), nhãn `Chế độ admin` khi `me?.admin`. Mỗi `LevelView` là một `<section>` có `<h2>` tên cấp, `{done}/{total} bài`, liên kết `Làm tiếp bài {next.n}` khi có `next`, rồi `RouteMap` và `RouteList` của riêng cấp đó; tiêu đề chương trong hai khối này đổi từ `h2` sang `h3`. Gọi `chapterView(chapters, cards, completed, me?.admin ?? false)`. Khi mã đổi qua hộp: `setMe(null)` rồi `setCode(loadAccessCode())`.

- [ ] **Step 2: `src/styles/arcade.css`.** Đổi các bộ chọn `.ac-row h2`, `.ac-row.is-flip h2`, `.ac-row h2 span`, `.ac-list h2`, `.ac-list h2 span` sang `h3`; thêm kiểu cho tiêu đề cấp và nhãn admin theo token hiện có.

- [ ] **Step 3: Hai trang Astro.** `index.astro` truyền `levels={ARCADE_LEVELS}`. `[id].astro` lấy `place = challengePlaces(ARCADE_LEVELS, ARCADE_CHAPTERS, list)[c.id]` trong `getStaticPaths`; props `{ challenge, place }`; tiêu đề trang `` `${place.levelName} · Bài ${place.n} · ${challenge.title}` ``; đường dẫn `Luyện SQL › {levelName} › Chương {chapterNumber} › Bài {n}/{total}`; `nextId={place.nextId}`.

- [ ] **Step 4: Build và đọc HTML**

Run: `npm run build`
Expected: build xong; `dist/luyen-sql/chon-hai-cot/index.html` (bài 1 của chương 2-1) có `Cơ bản`, `Chương 1`, `Bài 1/50`; `dist/luyen-sql/bao-cao-tong-hop/index.html` (bài cuối của Cơ bản) có `Bài 50/50`.

- [ ] **Step 5: Commit** `git commit -m "Lay out Luyện SQL by level with an admin label and a change-code link"`

### Task 6: Test nội dung, quy ước, README, trang Giới thiệu

**Files:**
- Modify: `tests/arcade-content.test.ts`, `docs/quy-uoc.md`, `README.md`, `src/pages/gioi-thieu.astro`

- [ ] **Step 1: Viết lại test số bài và thêm test từ khóa cấm**

```ts
const levelOf = (chapter: string) => ARCADE_CHAPTERS.find(c => c.id === chapter)?.level;
const mix = (list: Challenge[]) => ({ de: 0, vua: 0, kho: 0, ...Object.fromEntries(
  (['de', 'vua', 'kho'] as const).map(d => [d, list.filter(c => c.difficulty === d).length])) });

it('has the approved number of challenges in every chapter and level', () => {
  const files = readChallengeFiles();
  for (const c of ARCADE_CHAPTERS) expect(files.filter(f => f.chapter === c.id).length, c.id).toBe(c.size);
  for (const f of files) expect(levelOf(f.chapter), f.id).toBeDefined();
  expect(mix(files.filter(f => levelOf(f.chapter) === 'co-ban'))).toEqual({ de: 20, vua: 20, kho: 10 });
  for (const c of ARCADE_CHAPTERS.filter(ch => ch.level === 'trung-cap')) {
    expect(mix(files.filter(f => f.chapter === c.id)), c.id).toEqual({ de: 1, vua: 2, kho: 3 });
  }
});

const NOT_TAUGHT_YET = /COUNT\s*\(\s*DISTINCT|\bRIGHT\s+(OUTER\s+)?JOIN|\bFULL\s+(OUTER\s+)?JOIN|\bEXISTS\b|\bROUND\s*\(|\bOVER\s*\(|\(\s*SELECT\b/i;

it('uses no keyword the Trung cấp lessons have not taught yet', () => {
  for (const c of readChallengeFiles().filter(f => levelOf(f.chapter) === 'trung-cap')) {
    for (const sql of [c.answer, ...c.tests.map(t => t.catches ?? '')]) expect(sql, c.id).not.toMatch(NOT_TAUGHT_YET);
  }
});
```

Thay test cũ `has the approved number of challenges in every chapter` (đang chốt 50 và 20/20/10 toàn bộ).

- [ ] **Step 2: Chạy**

Run: `npx vitest run tests/arcade-content.test.ts`
Expected: PASS (chưa có chương Trung cấp nào được khai, vòng lặp Trung cấp rỗng).

- [ ] **Step 3: `docs/quy-uoc.md`.** Mục 2.8: ghi phân bố 20/20/10 và giới hạn kiểu cột là của cấp Cơ bản; thêm đoạn cấp Trung cấp theo spec mục 6.1 (đề thực tế, không trùng 18 bài tập bài 3.1–3.5, tối đa hai bảng, từ khóa cấm, định nghĩa Dễ/Vừa/Khó, 6 bài 1/2/3); thêm các dòng 3-1 đến 3-5 vào bảng theo spec mục 6.2 (cột "Bài (Dễ/Vừa/Khó)" ghi `6 (1/2/3)`). Mục 5: `ARCADE_ADMIN_CODES` là secret, người làm khóa học tự điền. Giữ quy ước viết gọn của mục 1.

- [ ] **Step 4: `README.md` và `src/pages/gioi-thieu.astro`.** README: dòng Luyện SQL nói hai cấp (Cơ bản 50 bài theo 2.1–2.9; Trung cấp theo phần 3, mỗi cấp mở riêng); biến `ARCADE_ADMIN_CODES` trong mục cấu hình Function App; chế độ admin; hộp mã truy cập ở menu Tiến độ. Giới thiệu: thêm câu đổi mã ở menu **Tiến độ → Mã truy cập…**.

- [ ] **Step 5: Chạy** `npm test` — Expected: PASS (gồm test chặn đoạn văn dài nếu có áp dụng cho trang Giới thiệu).

- [ ] **Step 6: Commit** `git commit -m "Count Arcade challenges per level and write the Trung cấp rules"`

### Task 7: Sáu bài chương 3-1

**Files:**
- Create: `src/content/arcade/3-1/<id>.yaml` × 6
- Modify: `src/data/arcade.ts` (khai `{ id: '3-1', level: 'trung-cap', title: 'Hàm tổng hợp', lesson: '3-1-count-sum-avg', size: 6 }`)

Mọi bài trả **một dòng** (`ordered: false`), `lessons` có `3-1-count-sum-avg` và các bài Cơ bản thật sự cần. Từ khóa thêm ở chương: spec mục 6.2 dòng 3-1. Không phép tính số (`+ - * /`), không `>` (dạy ở 3.3). Mỗi dòng "Bẫy" dưới đây là một hidden test có `catches` là đúng câu sai đó; unit test giữ các trường hợp bẫy ở trạng thái không phân biệt.

| # | id | Độ khó | Yêu cầu công việc | Bảng (cột: kiểu) | Bẫy của hidden test |
|---|---|---|---|---|---|
| 1 | `tam-ung-thang-9` | Dễ | Kế toán đối chiếu sổ quỹ: số phiếu tạm ứng và tổng tiền chi trong tháng 9/2026 | `PhieuTamUng`: MaPhieu varchar(12), MaNV varchar(10), NgayChi date, SoTien decimal(12,0) | Dừng trước 30/09 (`< '20260930'`); lấy cả 01/10 (`<= '20261001'`); quên lọc tháng |
| 2 | `phieu-danh-gia-lop` | Vừa | Phòng Đào tạo tổng hợp phiếu đánh giá lớp `EXCEL-2610`: số phiếu thu về, số phiếu có chấm điểm, điểm bình quân hai chữ số chỉ trên phiếu có điểm, thấp nhất, cao nhất | `PhieuDanhGia`: MaPhieu varchar(12), MaLop varchar(20), Diem decimal(3,1) NULL | `COUNT(*)` cho cả hai số đếm; `AVG(COALESCE(Diem, 0))`; `LIKE 'EXCEL-2610%'` lấy cả `EXCEL-2610B`; thiếu `CAST` khi bình quân lẻ vô hạn |
| 3 | `kiem-ke-laptop` | Vừa | Hành chính kiểm kê laptop: tổng số máy, số đang cấp cho người dùng, số trong kho, tổng nguyên giá máy đang cấp (không máy nào đang cấp thì ghi 0) | `TaiSan`: MaTS varchar(12), LoaiTS nvarchar(30), NguyenGia decimal(12,0), MaNVGiu varchar(10) NULL (NULL là trong kho) | `ELSE 0` trong `COUNT(CASE …)`; `SUM(NguyenGia)` của mọi máy; `SUM(CASE …)` thiếu `ELSE 0` ra `NULL`; `LoaiTS LIKE N'Laptop%'` lấy cả `Laptop cũ` |
| 4 | `quyet-toan-cong-tac-q3` | Khó | Kế toán quyết toán công tác quý 3/2026 theo ngày đi: số chuyến, số chuyến chưa nộp chứng từ, tổng tạm ứng mọi chuyến, tổng thực chi đã quyết toán, số chuyến chi vượt tạm ứng | `ChuyenCongTac`: MaChuyen varchar(12), MaNV varchar(10), NgayDi date, TamUng decimal(12,0), ThucChi decimal(12,0) NULL | Biên quý (30/09, 01/10, 01/07); `ELSE 0` khi đếm chưa quyết toán; `TamUng <= ThucChi` đếm cả chuyến chi đúng bằng tạm ứng; tổng tạm ứng chỉ trên chuyến đã quyết toán |
| 5 | `tien-do-tuyen-ke-toan` | Khó | Tuyển dụng vị trí `KT-TONGHOP`, hồ sơ nộp trong tháng 10/2026: số hồ sơ, số đã phỏng vấn, số “Đạt”, số ngày chờ phỏng vấn ít nhất và nhiều nhất (từ ngày nộp tới ngày phỏng vấn) | `UngVien`: MaUV varchar(12), ViTri varchar(20), NgayNop date, NgayPhongVan date NULL, KetQua nvarchar(20) NULL | `COUNT(KetQua)` đếm cả “Không đạt”; đảo tham số `DATEDIFF` ra số âm; `COUNT(*)` cho số đã phỏng vấn; `LIKE 'KT-TONGHOP%'` lấy cả `KT-TONGHOP2`; biên 31/10–01/11 |
| 6 | `bao-hiem-con-hieu-luc` | Khó | Phúc lợi chốt phí bảo hiểm sức khỏe cho đăng ký còn hiệu lực ngày 01/11/2026: số đăng ký, tổng phí tháng, phí bình quân hai chữ số, số gói “Gia đình”, tổng phí gói “Gia đình” | `DangKyBaoHiem`: MaDK varchar(12), MaNV varchar(10), LoaiGoi nvarchar(20), PhiThang decimal(10,0), NgayHieuLuc date, NgayHetHan date NULL (NULL là chưa hẹn ngày kết thúc) | `OR` thiếu ngoặc với điều kiện hiệu lực; `NgayHieuLuc < '20261101'` bỏ đăng ký bắt đầu đúng ngày; bỏ `NgayHetHan IS NULL`; `ELSE 0` trong đếm gói Gia đình |

- [ ] **Step 1: Chép `.env` sang worktree mà không mở nội dung**

Run (PowerShell): `Copy-Item "E:\Projects\SQL Lession\.env" "E:\Projects\SQL-Lession-wt\arcade-trung-cap\.env"; git -C "E:\Projects\SQL-Lession-wt\arcade-trung-cap" check-ignore .env`
Expected: lệnh thứ hai in `.env` (file bị bỏ qua, không thể commit).

- [ ] **Step 2: Khai chương 3-1** trong `src/data/arcade.ts` theo dòng Files.

- [ ] **Step 3: Viết 6 file YAML** theo bảng: đề nói ai cần gì, để làm gì; nêu đủ cột và thứ tự cột, phạm vi dòng, mốc cố định; chưa điền `expected`, `resultTypes` (để `[]` tạm thời).

- [ ] **Step 4: Điền `expected` từ đáp án**

Run: `npm --prefix api run build && npm --prefix api run check:arcade -- 3-1 --write`
Expected: ghi `expected` và `resultTypes` cho 6 bài, không lỗi đáp án.

- [ ] **Step 5: Đọc lại từng `expected` bằng mắt**, tính tay ít nhất một test mỗi bài; sai thì sửa dữ liệu/đáp án và lặp Step 4.

- [ ] **Step 6: Chạy kiểm không ghi**

Run: `npm --prefix api run check:arcade -- 3-1`
Expected: không vấn đề nào: mọi đáp án khớp, mọi `catches` qua hết unit test và trượt đúng hidden test của nó, kết quả không phụ thuộc thứ tự chèn.

- [ ] **Step 7: Chạy** `npm test` — Expected: PASS (`arcade-content` thấy 3-1 đủ 6 bài 1/2/3, không từ khóa cấm).

- [ ] **Step 8: Commit** `git commit -m "Add the six Arcade challenges of chapter 3-1"`

### Task 8: Review độc lập chương 3-1

**Files:**
- Create: `docs/reviews/<ngày>-arcade-chuong-3-1-review.md` (reviewer ghi), `docs/reviews/<ngày>-arcade-chuong-3-1-disposition.md`

- [ ] **Step 1: Giao reviewer** ngữ cảnh mới, `model: sonnet`, `effort: high`, theo "Gói giao reviewer" ở `docs/bien-soan.md` với bốn dòng vai trò ở mục 4.5 quy ước. Gói gồm: 6 file YAML; tiền đề là bài 2.1–2.9 và 3.1 (đường dẫn + phần "Cấu trúc mới", "Vận dụng", "Hay nhầm"); quyết định đã duyệt (spec mục 2, 6.1, 6.2 dòng 3-1); commit đang xét; phạm vi chỉ đọc source; đường dẫn report. Reviewer làm từng đề như người chỉ học tới hết 3.1 trước khi xem `answer`, kiểm đề có thực tế, đủ dữ kiện, công bằng với bài Khó, không dùng từ khóa chưa dạy; không chép đáp án vào report.

- [ ] **Step 2: Xử lý** từng mục: Làm theo / Làm một phần / Không làm theo kèm căn cứ trong file disposition; sửa cả mục nhỏ; sửa YAML thì lặp Task 7 Step 4–7.

- [ ] **Step 3: Commit** `git commit -m "Review chapter 3-1 and apply the findings"`

### Task 9: Kiểm toàn bộ đợt 1 và review tích hợp

**Files:**
- Create: `docs/verification/<ngày>-arcade-trung-cap-dot-1.md`, `docs/reviews/<ngày>-arcade-trung-cap-tich-hop-review.md` (reviewer ghi), `docs/reviews/<ngày>-arcade-trung-cap-tich-hop-disposition.md`

- [ ] **Step 1: Bộ kiểm phát hành**

Run: `npm test && npm --prefix api run typecheck && npm run build && npm run check:dist && npm run check`
Expected: bốn lệnh đầu PASS; `npm run check` chỉ còn lỗi đã biết ở `scripts/animations/render-order-top.mts` (ghi rõ vào bằng chứng nếu PR #14 chưa merge).

- [ ] **Step 2: Chạy API và site ở máy** từ worktree với `ACCESS_CODES` và `ARCADE_ADMIN_CODES` là hai mã dùng một lần đặt trong biến môi trường của tiến trình API (`npm --prefix api run build`, rồi `npm --prefix api run dev` cổng 7071; `npm run dev` cổng 4321). Dùng preview_start hoặc terminal; không ghi mã vào file.

- [ ] **Step 3: Thử bảng 5.2 của spec** bằng giao diện với cả hai mã, và gọi thẳng API bằng mã thường vào bài thứ hai của Trung cấp: phải nhận `403 locked`. Kiểm `/api/arcade/me` trả `admin` đúng cho từng mã.

- [ ] **Step 4: Thử hộp mã truy cập**: mở từ menu Tiến độ và từ nút Đổi mã; đổi qua lại hai mã khi trang bài đang hiện kết quả (kết quả cũ phải biến mất, Review Focus 5); xóa mã; nhập mã sai; Escape, Tab, trả focus; rộng 390 px và 1440 px.

- [ ] **Step 5: Ghi bằng chứng** vào `docs/verification/<ngày>-arcade-trung-cap-dot-1.md` theo bảng ở `docs/bien-soan.md` (nội dung đã kiểm, lệnh và kết quả, commit, giới hạn). Ghi rõ: lượt thử ở máy tạo một hồ sơ học viên cho mỗi mã dùng một lần trong schema `arcade`.

- [ ] **Step 6: Review tích hợp** theo mục 4.5 quy ước: agent ngữ cảnh mới, `model: sonnet`, `effort: high`, nhận spec, plan, diff `origin/main...HEAD`, file bằng chứng; kiểm quyền admin chỉ ở API, không lộ đáp án/`catches`, thứ tự mở theo cấp, hộp mã truy cập và các trang. Xử lý như Task 8 Step 2.

- [ ] **Step 7: Commit** `git commit -m "Verify Arcade Trung cấp batch 1 and record the integration review"`

### Task 10: Người làm khóa học thử ở máy, rồi xin push

- [ ] **Step 1:** Chạy lại hai server như Task 9 Step 2 với một mã admin dùng một lần; báo người làm khóa học địa chỉ `http://localhost:4323/microsoft-sql-lession/luyen-sql/` và mã đó.
- [ ] **Step 2:** Ghi nhận xét; sửa bài theo nhận xét (lặp Task 7 Step 4–7 cho bài bị sửa); ghi nhận xét về mức khó vào mục 2.8 quy ước.
- [ ] **Step 3:** Cập nhật spec (thêm mục "Hiện trạng" như spec MVP mục 15), plan (mục "Sai khác so với plan" nếu có) và memory `project-course-status`. Commit.
- [ ] **Step 4:** Nếu PR #15 (`fix/mobile-topnav`) đã merge, rebase nhánh lên `origin/main`, chạy lại Task 9 Step 1 và kiểm menu Tiến độ ở rộng 390 px.
- [ ] **Step 5:** Khi người làm khóa học ưng: nhắc PR #14 phải merge trước và `ARCADE_ADMIN_CODES` phải được thêm vào Function App; hỏi đồng ý push nhánh và mở PR. Không push khi chưa có câu đồng ý.

## Sai khác so với plan (cập nhật 05/12/2026)

Ghi đủ trong ledger của lượt thực hiện; tóm tắt:

- Task 4: hộp mã được gắn vào `document.body` qua portal; trang bài tải lại cả khi lưu lại đúng mã cũ.
- Task 6: thêm test tự kiểm regex từ khóa; quy ước ghi bốn kiểu cột áp cho cả hai cấp (theo spec 6.1).
- Task 7: bỏ các bẫy "`ELSE 0` trong `COUNT(CASE …)`" và "đảo tham số `DATEDIFF`" vì câu sai không thể qua unit test mà vẫn giữ ví dụ; thay bằng bẫy khác cùng chương (xem spec mục 10). Test ghim danh sách chương trong `tests/arcade-play.test.ts` thêm 3-1.
- Task 8: theo review chương 3-1, sửa chữ ở năm đề, bỏ hai bẫy `LIKE` trùng kiểu, tách một hidden test gộp hai bẫy.
- Task 9: sửa `scripts/check-dist.mjs` (báo nhầm số đã công khai, rồi theo review tích hợp kiểm cả số chỉ có trong hidden test); `dev-server` đọc `DEV_SITE_ORIGIN` vì cổng 4321 đang do phiên khác dùng, site của nhánh chạy ở 4323; hai bản sửa focus và các bản sửa theo review tích hợp (bỏ phản hồi về muộn, giữ mã khi bộ nhớ bị chặn, giữ bản nháp, focus sau Xóa mã, kéo chọn chữ); thêm test chặn từ khóa của bài sau trong cùng cấp. Nhánh được rebase lên `origin/main` `3ed9c52` sau khi PR #14 merge.

## Đợt 2 (sau khi đợt 1 phát hành)

Mỗi chương 3-2, 3-3, 3-4, 3-5 lặp Task 7 và Task 8 với dòng tương ứng ở spec mục 6.2 và nhận xét mức khó đã ghi ở quy ước 2.8: khai chương trong `src/data/arcade.ts`, 6 bài 1/2/3, `check:arcade -- <chương>`, review độc lập riêng từng chương. Từ chương 3-4 đề được kết hai bảng; danh mục luôn khai `PRIMARY KEY`. Cuối đợt chạy Task 9 Step 1, thử ở máy nếu người làm khóa học muốn, gộp một PR, xin push. Lập plan chi tiết của đợt 2 sau khi đợt 1 phát hành.
