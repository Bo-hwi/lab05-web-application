# Homework 1 — Telemetry Reels Platform: Task Decomposition

## 1. Goal and scope

Build a short-video evidence feed for the community appeal of PUBG players Himass and TanVuu:

- an Express 5 + Mongoose 8 API that stores evidence reels and records appeal endorsements idempotently and atomically;
- a React 19 feed with a recoil telemetry HUD, zero-effect derived filtering, viewport-driven playback and an endorse control.

Source: `Lab 5 Web.pdf`. Slide numbers use the printed "SLIDE N" label where a page has one (PDF pages 22–33 are labelled one higher than their page number); otherwise they use the PDF page number.

| Slide (PDF page) | Content used |
|---|---|
| 9 (p. 9) | Sprint 1: ThemeToggle never renders on page change |
| 12 (p. 12) | Sprint 2: auto-pause on rapid scroll; stress test of simultaneous endorsements |
| 18 (p. 18) | Live defense protocol and audit grading |
| 19 (p. 19) | Homework 1 specification |
| 23 (p. 22) | Split context and derived pagination contract |
| 24 (p. 23) | ReelCard lifecycle and reels CSS contract |
| 25 (p. 24) | EvidenceReel schema and Express 5 endorse route |
| 28 (p. 27) | Live defense challenge bank |
| 29 (p. 28) | Top 5 AI hallucinations |
| 30 (p. 29) | Homework 1 code contract |
| 33 (p. 32) | Evaluation rubric |
| 34 (p. 33) | Repository tree |

Out of scope for this homework: authentication (Homework 3), WebMCP tools (Homework 2), deployment (Homework 3).

Data integrity: Himass and TanVuu are real people. All telemetry values (fps, vertical recoil, sync offset) are sample data and the UI labels them "Sample telemetry — not real match data". Slide 19 requires the September 23, 2026 ban timeline; the case timeline contains only press-reported events, each with its source URL, and presents KRAFTON's decision and the teams' response without claiming guilt or innocence. Every date was re-checked against its source on 2026-12-11 (T5); the tournament start date was dropped because none of the three sources states it. Unsourced figures in the slides, such as the viewership drop quoted on slide 12, are not used.

## 2. Spec conflicts and decisions

| ID | Conflict | Decision | Rationale |
|---|---|---|---|
| C1 | Slides 19 and 25 define `PATCH /api/v2/reels/:id/endorse` as a bare `$inc`, so one voter can endorse without limit; slide 30 specifies the idempotent signature lifecycle on `POST /api/v2/reels/:id/signatures`. | Implement `PATCH /api/v2/reels/:id/endorse` running the slide 30 lifecycle: insert the signature, then `$inc`. | Slide 19 names the PATCH route and requires 409 on E11000; only the slide 30 lifecycle satisfies both. |
| C2 | Slide 30 computes `voterHash = sha256(req.ip + req.user.uid)`, but no authentication exists until Homework 3, so `req.user` is undefined and the handler throws. | `voterHash = sha256(VOTER_SALT + ':' + voterId)`, where `voterId` is an anonymous UUID kept in localStorage and sent as the `X-Voter-Id` header (validated as a UUID). Homework 3 switches to the verified Firebase `uid`. | Works without auth; the salt keeps raw ids out of the database. `req.ip` is dropped because shared NAT (campus Wi-Fi) would merge different voters. Known limitation: an anonymous header can be forged, so this only deduplicates honest clients. |
| C3 | Slide 30 calls `calcZoneDelta`, which is never defined. | Replace it with a pure, tested `classifyFps(fps)`. | An undefined function throws a ReferenceError at runtime. |
| C4 | Slide 30 labels NOMINAL "59.4–60.0" and MARGINAL "55–59", leaving 59–59.4 unclassified. | `fps >= 59.4` → NOMINAL, `fps >= 55` → MARGINAL, otherwise DESYNC. | Matches the slide's code and closes the gap; boundary tests at 60, 59.4, 59.39, 55, 54.9. |
| C5 | Slide 25 relies on Express 5 forwarding rejected promises (no try/catch), while slide 30 requires HTTP 409 on E11000. | No try/catch-to-`next()` wrappers. Only the signature insert translates E11000 into `409 { error: 'Already endorsed' }`; every other error reaches a JSON error handler. | Keeps the slide 25 async contract and the slide 30 status code. |
| C6 | Slide 19 "Zero-Effect Derived Filtering ... with AbortController" mixes two concerns. | Filtering and pagination are derived during render (`useMemo`); `AbortController` is used only in the single fetch effect. | Filtering has no external system to synchronise with; an effect would add an extra render and a stale-state window. |
| C7 | The slide 23 sample is missing the `);` that closes both `useMemo(` calls. | Write the component from scratch; reproduce the syntax error for the audit. | Pasted verbatim, it fails to build. |
| C8 | The lab requires Mongoose 8, but `npm install mongoose` installs whatever the `latest` tag is. | Always install `mongoose@8`. | Prevents an unplanned major-version upgrade. |
| C9 | The signature insert and the counter increment are two writes with no transaction. | Order: check the reel exists (404) → insert the signature (E11000 → 409) → `$inc`. If `$inc` matches nothing, delete the just-inserted signature (compensation). | Transactions need a replica set; the test database is standalone. The residual risk is tracked in the audit, section (C). |
| C10 | The slide 23 state shape has a single `filterTag`; slide 19 filters by player and by tournament stage. | State `{ theme, reels, filterPlayer, filterStage, currentPage, pageSize, endorsedIds }`. | Two independent filter dimensions; `endorsedIds` drives the endorse button's `aria-pressed`. |
| C11 | The slide 25 schema lacks `player`, `stage`, `syncOffsetMs` and a capture time, which slides 19 and 30 need for filters, the HUD and the timeline. | Add `player` (enum Himass/TanVuu), `stage` (enum qualifier/group/final), `syncOffsetMs`, `capturedAt`; keep every slide 25 field and its index. | The HUD and filters cannot work without these fields. |
| C12 | Slide 24 mutes the video when autoplay is blocked but never retries `play()`, so the reel stays paused until it re-enters the viewport. | On rejection: mute, then retry `play()` once, still guarded with `.catch()`. | Browsers allow muted autoplay. |
| C13 | Slide 34 shows `TASK_DECOMPOSITION.md` and `AI_FAILURE_AUDIT.md` at the repository root and server code in `server/models`, `server/routes`, `server/middleware`; this repository delivers three homeworks on cumulative branches. | Per-homework docs in `docs/homework-N/`, with root index files linking to them; the server follows the slide 34 layout. | Graders find the files where slide 34 shows them, and each homework keeps its own evidence. |
| C14 | Slide 23 splits only state and dispatch; a theme toggle that reads `theme` from the state context still re-renders on every page change, failing the Sprint 1 Profiler check. | Add `AppThemeContext` carrying only the theme string, and wrap `ThemeToggle` in `memo`. | Proven by `tests/ThemeToggle.test.jsx` (React Profiler render count unchanged after two page changes). |

## 3. Requirements and acceptance criteria

| ID | Requirement | Acceptance criterion | Verification method |
|---|---|---|---|
| AC-01 | List reels | `GET /api/v2/reels` returns reels newest first; optional `player` and `stage` filters; an unknown enum value returns 400. | Server test (`node --test`) |
| AC-02 | First endorsement | `PATCH /api/v2/reels/:id/endorse` with a new voter returns `200 { reel, signed: true }` and `endorsements` increases by exactly 1. | Server test + `Invoke-RestMethod` |
| AC-03 | Idempotent repeat | The same voter again returns `409 { error: 'Already endorsed' }`; the counter does not change. | Server test + `Invoke-RestMethod` |
| AC-04 | Input validation | Malformed id → 400; missing or non-UUID `X-Voter-Id` → 400; unknown reel → 404. | Server test |
| AC-05 | Concurrency, distinct voters | 20 parallel requests from 20 voters → `endorsements === 20`. | Server test |
| AC-06 | Concurrency, same voter | 10 parallel requests from one voter → exactly one 200, nine 409, `endorsements === 1`. | Server test (slide 12 stress test) |
| AC-07 | Zero-effect derived filtering | Player and stage filters are `aria-pressed` button groups; the filtered and paged list is computed during render; the only data effect in the feed is the fetch; list keys are `_id`. | Component test + code review |
| AC-08 | Abortable fetch | The fetch effect uses `AbortController`, checks `res.ok`, ignores `AbortError`, and aborts on unmount. | Component test |
| AC-09 | Split context | State and dispatch live in separate contexts; the theme toggle does not render when the page changes; the theme is synced to `document.documentElement.dataset.theme` in an effect. | React DevTools Profiler screenshot |
| AC-10 | Viewport playback | A reel plays when at least 75% visible and pauses otherwise; `play()` is guarded with `.catch()`; on autoplay rejection the video is muted and retried once; a playback toggle `<button>` exposes `aria-pressed`; the observer disconnects on unmount. | Component test + manual fast-scroll check |
| AC-11 | Telemetry HUD | Shows fps, vertical recoil and sync offset; the badge uses text and colour; `classifyFps` passes the five boundary cases; the sample-data label is visible. | Unit test + screenshot |
| AC-12 | Motion | The marquee animates with `translate3d`; `prefers-reduced-motion: reduce` sets `animation: none`. | Code review + DevTools rendering emulation |
| AC-13 | Mobile layout | Feed uses `100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`; touch targets are at least 44×44 px; text contrast is at least 4.5:1. | DevTools device mode + contrast check |
| AC-14 | Case timeline | Includes the September 23, 2026 ban; only press-reported events, each with a working source URL; neutral wording. | Review of `src/data/caseTimeline.js` |
| AC-15 | Quality gates | Root: `npm test`, `npm run lint` (0 errors, 0 warnings), `npm run build` pass. Server: `npm --prefix server test` passes. | Terminal output |
| AC-16 | No secrets | No real keys or connection strings in the repository; `.env` files are ignored. | `git check-ignore` + `git grep` |
| AC-17 | Accessibility score | Lighthouse Accessibility score is at least 95 on the feed page. | Lighthouse report screenshot |

## 4. Tasks

| ID | Task | Depends on | Status | Evidence |
|---|---|---|---|---|
| T1 | Plan: decomposition, verification skeleton, audit skeleton, project rules, root index files, client env example | — | Done | `ba7f0eb` |
| T2 | Port split context, evidence grid and reel card from exercise branches; set up Vitest | T1 | Done | `ba2467e` |
| T3 | Express 5 server in `server/` (slide 34 layout), Mongoose 8 models, seed, `GET /api/v2/reels` | T1 | Done | `b39e0a4` |
| T4 | Idempotent atomic endorse endpoint with concurrency tests and audit reproductions | T3 | Done | `ec0d4db`; red evidence in `VERIFICATION.md` |
| T5 | Feed UI: HUD, derived filters, pagination, endorse control, case timeline, mobile CSS | T2, T4 | Done | `7eb8261` |
| T6 | Record real verification output and the AI failure audit | T5 | Done | Commit 6 |

## 5. Commit record

| Step | Hash | Message |
|---|---|---|
| 1 | `ba7f0eb` | docs: plan homework 1 tasks, contracts and verification |
| 2 | `ba2467e` | chore: port split context, evidence grid and reel card from exercises |
| 3 | `b39e0a4` | feat: express 5 server with mongoose 8 reel and signature models |
| 4 | `ec0d4db` | feat: idempotent atomic endorse endpoint |
| 5 | `7eb8261` | feat: telemetry reels feed with recoil hud, derived filters and endorse control |
| 6 | this commit (see `git log`) | docs: record homework 1 verification and ai failure audit |

## 6. Completion criteria

- AC-01 to AC-17 each have real evidence in `VERIFICATION.md`, or a `NOT RUN` entry with a reason.
- Every commit on `homework/1` passes its own checks; no commit was produced in one shot.
- `AI_FAILURE_AUDIT.md` lists only reproduced defects in (A), only real session failures in (B), and everything else in (C).
- The branch is pushed with `git push -u origin homework/1`.
