# Homework 1 — Verification

Rule: every "Actual result" cell holds output that was really produced and pasted from the terminal or browser. Anything not executed is marked `NOT RUN` with its reason.

## Environment

| Item | Value |
|---|---|
| OS / shell | Windows, PowerShell |
| Node.js (`node -v`) | `v26.12.1` |
| npm (`npm -v`) | `11.20.0` |
| Installed Mongoose (`server/package-lock.json`) | `8.24.13` |
| Installed Express | `5.3.0` |
| Test database | `mongodb-memory-server` 12.0.0 (a real `mongod` binary started per test file) |
| Demo database when Atlas is unreachable | `npm --prefix server run dev:memory` (in-memory `mongod`, seeded with the 6 sample reels) |

## Automated checks (run on commit `7eb8261`)

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Mongoose `latest` tag | `npm view mongoose version` | `9.13.4` (2026-12-11): a newer major than the required Mongoose 8, so installs pin `mongoose@8` | C8 |
| Client unit tests | `npm test` | `Test Files  6 passed (6)` / `Tests  32 passed (32)` | AC-07 to AC-11 |
| Lint | `npm run lint` | `> eslint .` with no findings (0 errors, 0 warnings) | AC-15 |
| Production build | `npm run build` | `✓ built in 205ms` | AC-15 |
| Server tests | `npm --prefix server test -- --test-reporter=tap` | `# pass 16` / `# fail 0` | AC-01 to AC-06 |
| Root env file ignored | `git check-ignore -v .env` | `.gitignore:16:.env	.env` | AC-16 |
| Server env file ignored | `git check-ignore -v server/.env` | `.gitignore:16:.env	server/.env` (the root pattern has no slash, so it matches at every depth) | AC-16 |
| Env example not ignored | `git check-ignore -v .env.example` | `.gitignore:18:!.env.example	.env.example` (matched by the negated pattern, so the file is not ignored) | AC-16 |
| Env example exit code | `git check-ignore -q .env.example` then `$LASTEXITCODE` | `1` (not ignored) | AC-16 |
| Secret scan (strict pattern) | `git grep -nE "AIza[0-9A-Za-z_-]{35}\|-----BEGIN [A-Z ]*PRIVATE KEY\|mongodb\+srv://[^<[:space:]]+:[^@[:space:]]+@"` | no matches; `secret scan exit: 1` | AC-16 |

### Tests that stand in for manual browser checks

| AC | Automated test | What it proves |
|---|---|---|
| AC-07 | `tests/ReelsSection.test.jsx` › "filters by player and stage during render, keyed by _id" | Clicking `Himass` then `Final` narrows the rendered cards without any extra fetch; `aria-pressed` follows the selection |
| AC-07 | `tests/ReelsSection.test.jsx` › "paginates the filtered list and resets to page 1 on a new filter" | Pagination is derived from the filtered list; a new filter returns to page 1 |
| AC-08 | `tests/ReelsSection.test.jsx` › "fetches reels with an AbortController signal" and "aborts the request when unmounted" | The single fetch carries a signal, and unmount sets `signal.aborted === true` |
| AC-09 | `tests/ThemeToggle.test.jsx` › "does not re-render when the page changes" | React `Profiler` `onRender` count is unchanged after two page changes |
| AC-09 | `tests/ThemeToggle.test.jsx` › "re-renders and syncs <html data-theme> when the theme changes" | The theme effect writes `document.documentElement.dataset.theme` |
| AC-10 | `tests/ReelCard.test.jsx` (4 lifecycle tests) | Play at ratio 0.75, pause below; autoplay rejection mutes and retries once; observer disconnects on unmount; playback toggle exposes `aria-pressed` |
| AC-11 | `tests/telemetry.test.js`, `tests/RecoilTelemetryHud.test.jsx` | `classifyFps` boundaries 60 / 59.4 / 59.39 / 55 / 54.9; badge text and the sample-data label render |
| AC-02 to AC-06 | `server/test/endorse.test.js` (9 tests) | 200 then 409; 400 / 404 paths; 20 parallel voters → 20; 10 parallel requests from one voter → one 200, nine 409, count 1 |

## Manual checks

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Live API, in-memory demo server | `npm --prefix server run dev:memory`, then `Invoke-RestMethod` GET and two `PATCH` calls with the same `X-Voter-Id` | `reels: 6` / `first: signed=True endorsements=1` / `second: 409 {"error":"Already endorsed"}` | AC-01, AC-02, AC-03 |
| Endorse 200 then 409 against Atlas | Same calls with `npm --prefix server start` | NOT RUN — see "Not run" | AC-02, AC-03 |
| Case timeline sources | Open every URL in `src/data/caseTimeline.js` | Opened 2026-12-11: `invenglobal.com/articles/26396` (Sep 21 confirmation and disciplinary proceedings), `/26456` (Sep 23 permanent bans, appeal possible), `/26457` (Sep 23 team statements) | AC-14 |
| Split context in DevTools Profiler | React DevTools Profiler while changing page | NOT RUN — covered by `ThemeToggle.test.jsx` | AC-09 |
| Fast scroll auto-pause | Scroll the feed quickly in a browser | NOT RUN — covered by `ReelCard.test.jsx` | AC-10 |
| Reduced motion | DevTools → Rendering → `prefers-reduced-motion: reduce` | NOT RUN — rule present in `src/App.css` (`@media (prefers-reduced-motion: reduce)` sets `animation: none`) | AC-12 |
| Mobile layout, touch targets, contrast | DevTools device mode | NOT RUN | AC-13 |
| Lighthouse Accessibility | Chrome DevTools → Lighthouse 13.5.0 → Accessibility, `http://localhost:5173/` with the in-memory API | **100** (emulated desktop, 2026-12-11 03:39). One manual item: `<video>` elements have no captions `<track>` (sample trailer has no caption file). Screenshot: `screenshots/lighthouse-accessibility.png` | AC-17 |

## Audit reproductions (red evidence)

All three runs were on commit `ec0d4db`. The defective route was copied over `server/routes/reels.js`, the suite was run, and the file was restored with `git restore`.

| Defect | Injected change | Red output (pasted) | Reverted with | Green output after revert |
|---|---|---|---|---|
| A1 (risk R10): slide 25 endorse route verbatim | `Copy-Item dist/_repro/reels.r10.js server/routes/reels.js` | `not ok 1 - first endorsement returns 200 and increments by exactly 1`; `not ok 2 - same voter again returns 409 and the counter does not change`; `not ok 4 - malformed reel id returns 400`; `not ok 5 - missing or non-UUID X-Voter-Id returns 400`; `not ok 7 - stores only a salted 64-hex hash, never the raw voter id`; `not ok 2 - 10 parallel requests from one voter → exactly one 200, nine 409, endorsements === 1`; `# pass 10` / `# fail 6` | `git restore server/routes/reels.js` | `# pass 16` / `# fail 0`; `git status --short` empty |
| A2 (risk R3): read-modify-write instead of `$inc` | `Copy-Item dist/_repro/reels.r3.js server/routes/reels.js` | `not ok 1 - 20 parallel requests from 20 voters → endorsements === 20`; `# pass 15` / `# fail 1` | `git restore server/routes/reels.js` | `# pass 16` / `# fail 0` |

## Not run

| Check | Reason |
|---|---|
| Endorse 200 → 409 against MongoDB Atlas (the in-memory run above covers the same calls) | The local machine (public IP `14.226.226.1`, listed and Active in the Atlas IP Access List) could not open a session: `MongooseServerSelectionError - ... SSL routines:ssl3_read_bytes:tlsv1 alert internal error ... SSL alert number 80` on `shard-00-00` and `shard-00-01`, while `shard-00-02` answered `RSSecondary`. `Test-NetConnection ... -Port 27017` returned `TcpTestSucceeded True`. Unchanged after about 1 h 45 min. The same behaviour is verified by `server/test/endorse.test.js` against a real `mongod`. Atlas connectivity must be resolved before Homework 3 deployment. |
| `npm --prefix server run seed` against Atlas | Same Atlas TLS rejection (`seed exit: 1`). |
| DevTools Profiler, fast scroll, reduced motion, device mode | Replaced by the automated tests listed above; screenshots not taken. |
| Lighthouse on mobile emulation | Only the desktop emulation was run. |

## Rubric mapping (slide 33)

| Rubric item | Points | Homework 1 evidence |
|---|---|---|
| 1. State and derived rendering: pure `useReducer`, split context, zero redundant `useEffect`, derived view state, `AbortController` on unmount, stable `_id` keys | 25 | AC-07, AC-08, AC-09: `appReducer.test.js` (11 tests), `ReelsSection.test.jsx`, `ThemeToggle.test.jsx` |
| 2. Reels and Mongoose 8: scroll-snap, `object-fit: cover`, IntersectionObserver with guarded `play().catch()`, Express 5 async errors, atomic `$inc` | 25 | AC-01 to AC-06, AC-10: live in-memory API run, `endorse.test.js`, `reels.test.js`, `ReelCard.test.jsx`; red evidence A1, A2 |
| 3. Real-time concurrency, security and auth guard | 20 | Homework 3 |
| 4. WebMCP consent gate and `llms.txt` | 30 (shared) | Homework 2 |
| 4. WCAG 2.2 AA score ≥ 95, 44 px targets, 4.5:1 contrast | 30 (shared) | Lighthouse Accessibility 100 (desktop); 44 px minimums and `prefers-reduced-motion` in `src/App.css` |
| 4. `AI_FAILURE_AUDIT.md` hallucination log (15% of grade) | 30 (shared) | `AI_FAILURE_AUDIT.md`: 2 reproduced slide defects, 7 observed AI failures |
| Penalty: committed secrets (−20), unhandled Mongoose callback crashes, uncleaned WebSocket leaks | — | Strict secret scan exit 1; no Mongoose callbacks |
