# Homework 1 — Verification

Rule: every "Actual result" cell holds output that was really produced and pasted from the terminal or browser. Anything not executed yet is marked `NOT RUN`.

## Environment

| Item | Value |
|---|---|
| OS / shell | Windows, PowerShell |
| Node.js (`node -v`) | `v26.12.1` |
| npm (`npm -v`) | `11.20.0` |
| Browser used for manual checks | NOT RUN |

## Automated checks

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Mongoose `latest` tag | `npm view mongoose version` | `9.13.4` (2026-12-11): a newer major than the required Mongoose 8 | C8 |
| Root env file ignored | `git check-ignore -v .env` | `.gitignore:16:.env	.env` | AC-16 |
| Server env file ignored | `git check-ignore -v server/.env` | `.gitignore:16:.env	server/.env` (the root pattern has no slash, so it matches at every depth) | AC-16 |
| Env example not ignored | `git check-ignore -v .env.example` | `.gitignore:18:!.env.example	.env.example` (matched by the negated pattern, so the file is not ignored) | AC-16 |
| Env example exit code | `git check-ignore -q .env.example` then `$LASTEXITCODE` (expect `1` = not ignored) | `1` | AC-16 |
| Client unit tests | `npm test` | NOT RUN | AC-07, AC-08, AC-10, AC-11 |
| Lint | `npm run lint` | NOT RUN | AC-15 |
| Production build | `npm run build` | NOT RUN | AC-15 |
| Server tests | `npm --prefix server test` | NOT RUN | AC-01 to AC-06 |
| Secret scan | `git grep -nE "AIza\|-----BEGIN\|mongodb\+srv://[^<]"` | NOT RUN | AC-16 |

## Manual checks

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Endorse 200 then 409 | `Invoke-RestMethod -Method Patch` twice with the same `X-Voter-Id` | NOT RUN | AC-02, AC-03 |
| Split context | React DevTools Profiler while changing page | NOT RUN | AC-09 |
| Viewport playback | Fast scroll through the feed | NOT RUN | AC-10 |
| Reduced motion | DevTools → Rendering → emulate `prefers-reduced-motion: reduce` | NOT RUN | AC-12 |
| Mobile layout, touch targets, contrast | DevTools device mode and contrast picker | NOT RUN | AC-13 |
| Case timeline sources | Open every URL in `src/data/caseTimeline.js` | NOT RUN | AC-14 |
| Lighthouse Accessibility | DevTools → Lighthouse → Accessibility | NOT RUN | AC-17 |

## Audit reproductions (red evidence)

| Defect | Injected change | Red output (pasted) | Reverted with | Green output after revert |
|---|---|---|---|---|
| — | NOT RUN | — | — | — |

## Not run

| Check | Reason |
|---|---|
| (filled at T6) | |

## Rubric mapping (slide 33)

| Rubric item | Points | Homework 1 evidence |
|---|---|---|
| 1. State and derived rendering: pure `useReducer`, split context, zero redundant `useEffect`, derived view state, `AbortController` on unmount, stable `_id` keys | 25 | AC-07, AC-08, AC-09 |
| 2. Reels and Mongoose 8: scroll-snap, `object-fit: cover`, IntersectionObserver with guarded `play().catch()`, Express 5 async errors, atomic `$inc` | 25 | AC-01 to AC-06, AC-10, AC-13 |
| 3. Real-time concurrency, security and auth guard | 20 | Homework 3 |
| 4. WebMCP consent gate and `llms.txt` | 30 (shared) | Homework 2 |
| 4. WCAG 2.2 AA score ≥ 95, 44 px targets, 4.5:1 contrast | 30 (shared) | AC-13, AC-17 |
| 4. `AI_FAILURE_AUDIT.md` hallucination log (15% of grade) | 30 (shared) | `AI_FAILURE_AUDIT.md` |
| Penalty: committed secrets (−20), unhandled Mongoose callback crashes, uncleaned WebSocket leaks | — | AC-16; no callbacks used |
