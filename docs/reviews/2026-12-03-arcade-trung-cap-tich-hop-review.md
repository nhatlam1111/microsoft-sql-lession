# Integration review: Arcade "Trung cấp" batch 1 (b069e1c..7fc7b49)

Reviewer: Sonnet, effort high, fresh context. Read-only: no SQL, API, dev server, `check:arcade` or `check:dist` was run.

What I ran myself (no database): `npx vitest run` on access-code, arcade-config, arcade-content, arcade-play, arcade-view, arcade, check-dist, arcade-schema and islands. 9 files, 123 tests, all pass. `tsc --noEmit` on the site shows only TS2307 for `.astro` modules (no Astro type shim in this checkout) and three errors in `scripts/animations/render-order-top.mts` that the author's evidence says exist on `main`. `tsc --noEmit -p api/tsconfig.json` is clean.

What I took from the author's evidence and did not re-check: the real-database run of the six 3-1 challenges, the built-page `check:dist` result, and every browser/UI observation.

### Strengths

- Admin rights are decided only in the API. `isAdmin` reads `deps.adminCodes`, which `readCodes(process.env)` builds from `ARCADE_ADMIN_CODES`. No request body or header can carry an admin flag. The `admin` field in `MeResponse` is documented as display-only, and the site only uses it for the label and for `chapterView`'s `current` status.
- `readCodes` is tiny and correct for Focus 1: it trims, drops empties and de-duplicates. For `ARCADE_ADMIN_CODES=" adm , a"` with `a` also in `ACCESS_CODES`, the result is `codes ['a','b','adm']` and `adminCodes ['adm','a']`. It is tested, and the test also covers the local `dev` fallback. A missing `ARCADE_ADMIN_CODES` gives an empty admin list, so nothing breaks and nobody is admin. `index.ts` and `dev-server.ts` both call `readCodes`, and a source-grep test keeps them from drifting.
- No response carries `answer` or `catches` for any code. All four admin paths go through `publicTest`, which strips those fields. A test serialises every admin reply and checks for the answer text and for the `"answer"` and `"catches"` keys. Admin results also show only the learner's own output, never the reference solution.
- Focus 3 is handled correctly. `handleOpen` checks `bad-request`, then `locked`, then returns early for an admin before `store.open`, so there is no coin charge and no `OpenedTest` row. A test asserts that `state.opened` stays empty and that coins stay at 20.
- Normal codes get unchanged protection. `unlocked()` uses `levelPlayOrder` (the level-scoped order) and `isUnlocked`. A direct API call by a normal code on a locked challenge still returns `locked` on run, submit and open. A challenge whose chapter is not declared gets an empty order, so `isUnlocked` returns false and it stays locked. Focus 4 holds: a finished challenge stays open (`completed.has(id)`), the first challenge of a level is always open, and the second Trung cấp challenge is locked until the first is done.
- Site and API share one source of truth for ordering (`levelPlayOrder` in `arcade-play.ts`). `challengePlaces` (page numbering and next link) and `chapterView` (map numbering) agree, including the chapter number counted inside the level. "Sang bài kế" stays inside the level and the last challenge of a level links back to Luyện SQL, as the spec says.
- The access-code logic lives in a pure module with tests (`cleanCode`, `maskCode`, `storeAccessCode`, blocked storage). `storeAccessCode` still notifies when storage throws, so Focus 2 does not throw and the islands are told.
- The dialog does focus work properly. It moves focus to the input, traps Tab, closes on Escape, makes the other body children `inert` and restores their previous inert state, and returns focus to the opener. It is portalled to `document.body`, so the sticky header cannot trap the fixed backdrop. `inert` skips the portal root correctly because the backdrop is itself a direct child of `body`.
- Backward compatibility during rollout is good: an old site against the new API ignores `admin` and still works; a new site against an old API reads `me.admin` as undefined, so it behaves as a normal learner.
- The check-dist change is narrow and tested. `shown` now includes visible numeric cells as strings (`350000` and `"350000"`), which removes a false leak. Hidden text values that no unit test shows are still reported (`4200000` in the new test). A real string leak is detected exactly as before.
- Content integration is sound: the schema accepts the six 3-1 files, per-level mix (1/2/3 per Trung cấp chapter, 20/20/10 for Cơ bản) and the `levelOf(chapter)` check are tested, the keyword guard has a self-test so it cannot pass vacuously, and a grep finds no `GROUP BY`, `HAVING`, `JOIN`, `UNION` or `OVER` in the 3-1 YAML. The conventions (quy-uoc 2.8 and section 5) and README are updated.
- The author recorded the evidence with version, limits and when to re-check, and the commits after the UI check (`7601469`) touch only 3-1 YAML and docs, so the UI evidence still applies to the code.

### Issues

#### Critical (Must Fix)

None.

#### Important (Should Fix)

1. **Answers that arrive after a code change are written into the new code's state.** `src/components/islands/ArcadeWorkspace.tsx` (the `go` and `open` functions, about lines 83-117; reset in the `onAccessCodeChange` handler, about line 46).
   - The load effect is guarded by `live`, but `go()` and `open()` are not. They await the API with the old `code` and then call `setResults`, `setRanSql`, `setSubmitted`, `setState(old => old && {...coins, completed, lastSql})` and `setSelected` unconditionally. The "Chạy thử" button is not disabled by the code box. Cold starts are a normal case here (the page shows `WAITING` for slow Azure SQL), so a learner can start a run, open Tiến độ → Mã truy cập…, save another code, and then have the old reply land.
   - Effect: this breaks the Focus 5 promise that old results, submissions and state disappear. The new code's page shows another learner's coin total, `completed`, test results and "Đạt toàn bộ test" verdict. With an admin → learner switch it also shows the hidden-test details of an admin run in a non-admin view (a display problem only, because the data was already in this browser). `busy` is also cleared by the old call while a new load may be running.
   - Fix: keep a generation `useRef` that the `onAccessCodeChange` handler increments; capture it at the start of `go` and `open` and return early after each `await` if it changed (still clear `busy` and `opening`). Add a note to the evidence that it is checked by hand, as with the two focus fixes.

#### Minor (Nice to Have)

1. **A typed draft can be overwritten after a code change.** `ArcadeWorkspace.tsx`, `hadDraft` (about line 33) and the load effect (about line 72). `hadDraft` is computed once at mount. If the learner opened the page with no draft and has since typed, then changes code, the reload runs `if (r.lastSql !== null && !hadDraft.current) setSql(r.lastSql)`, which replaces what they typed with the new code's last submission. The draft in storage is not rewritten, so it is only the editor text that is lost. Fix: set `hadDraft.current = true` inside `change()`, or skip the `lastSql` fill when the editor is not empty.
2. **Saving a code with blocked storage fails silently.** `src/lib/access-code.ts:21` and `ProgressMenu.tsx` (`keepCode`). Nothing throws and islands are notified (what the plan asked), but `saveAccessCode` swallows the failure, the box closes, and every island then reads `null` and asks for the code again. The old inline forms kept the typed code in component state, so they worked for the session even with blocked storage; the new box is worse than them in that case. Fix: after saving, read back with `loadAccessCode()`; if it differs, keep the box open with one line such as "Trình duyệt không cho lưu mã" (or pass the code to the islands in memory through the event).
3. **Focus is lost after "Xóa mã khỏi máy này" when opened from Đổi mã.** `ArcadeHome.tsx` renders the stats block only when `code` is set, so forgetting the code removes the opener, and `before?.focus()` in the dialog cleanup does nothing. Focus falls to `body`. Fix: when the opener is no longer in the document, focus the code input shown by the page (`#ac-code`) or the Tiến độ button.
4. **Dragging out of the box closes it.** `AccessCodeDialog.tsx`, backdrop `onClick` with `e.target === e.currentTarget`. A text selection that starts in the input and ends on the backdrop fires `click` on the common ancestor (the backdrop), which closes the box and loses the typed text. Fix: close on `pointerdown` that starts on the backdrop, or track where `mousedown` began.
5. **Ledger ruling is out of date.** In `progress.md`, the Task 5 ruling says the Đổi mã button and admin label "appear only once `/arcade/me` has answered". The final code (Task 9 focus fix) shows Đổi mã whenever a code is set, and only the admin label and coin wait for `me`. The final behaviour is better (it still opens when the API is down), but the ruling and the spec text should say so.
6. **Hidden values that are numbers are still not checked in `dist/`** (`scripts/check-dist.mjs`, `textCells`). The author already notes this as existing before this change. The new `shown` set is correct, but a Trung cấp hidden test whose distinguishing cells are numbers (amounts, counts are exactly the 3-1 data) is only protected through its string cells. Not a regression; worth a follow-up that also hashes or checks numeric cells that appear only in hidden tests (with a length or distinctness floor to avoid false positives).
7. **Wrong code saved from the box only shows up in the islands.** The box never validates (by spec), and `refuse()` / the `bad-code` branch clear storage without emitting `accessCodeChanged`, so the comment in `ProgressMenu.tsx` ("a wrong code cleared elsewhere shows here too") is not true. It still works because `openCodeBox` and `onOpen` re-read storage every time the box opens. Fix the comment, or emit the event when a code is cleared.

### Declined to judge

- Wording, difficulty and expected values of each 3-1 exercise: the instructions say the chapter was reviewed separately; I checked only schema, per-level mix, keyword guard and levels.
- Whether the six answers, `catches` and `expected` really pass on the `arcade` database: I may not run SQL or `check:arcade`; I rely on the author's evidence (6/6).
- Whether `npm run build` and `npm run check:dist` pass at this head: not run (build and dist inspection are outside the allowed commands). The author's result is at `53dacf8`; `7fc7b49` only adds the evidence file after it, so that result covers the final YAML and code.
- Visual and responsive behaviour at 390 px and 1440 px, screen-reader behaviour, and the interplay with PR #15 (`TopBar.astro`): no browser, and the author lists them as open with a recheck after rebase.
- Setting `ARCADE_ADMIN_CODES` on the Function App and deploy order: needs `az` and the course owner; not reviewed beyond the README text.
- Admin codes also being accepted by the lesson exercise API, and an admin's own submissions earning coins: both are explicit in spec 5.2, so not a defect.
- Ruling on dropping the `ELSE 0` inside `COUNT(CASE …)` trap from 3-1: a content choice already reviewed; I only note that the quy-uoc 3-1 table row still lists it as a main trap of the chapter in general, which is fine as chapter-level guidance.
- Rate limiting by code, constant-time comparison of codes, and the `learnerId` hash: unchanged by this range.

### Recommendations

- Fix Important 1 before merge, plus Minor 1 and 2 in the same file set, since all three are small and in the same two components. Then record in the evidence file that the stale-reply case was checked by hand.
- Deploy order: API (Function App) first, then the site. The new API serves old and new sites; an old API does not know the 3-1 challenges, so a new site's 3-1 pages would get `unknown-exercise`.
- After rebasing on PR #14 and #15, run `npm test`, `npm run build`, `npm run check:dist` and re-check the box and menu at 390 px, as the evidence already says.
- Keep the 3-1 keyword guard in step with each new chapter. Consider also guarding the keywords of the later chapters (`GROUP BY` and `HAVING` before 3-2/3-3, `JOIN` before 3-4); today only the reviewer enforces that, though a grep shows 3-1 is clean.

### Assessment

**Ready to merge?** With fixes

**Reasoning:** The API side is solid: admin is decided server-side, no response carries `answer` or `catches`, normal codes stay locked, old tabs cannot spend or save, and the dist check is only narrowed for numbers the learner already sees. One Important item remains (late replies from the old code land in the new code's page, which Focus 5 says must not happen) and it is a small fix; the rest are minor.
