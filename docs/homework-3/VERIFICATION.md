# Homework 3 — Verification

Rule: every "Actual result" cell holds output that was really produced and pasted from the terminal or browser. Anything not executed is marked `NOT RUN` with its reason.

## Environment

| Item | Value |
|---|---|
| OS / shell | Windows, PowerShell |
| Node.js / npm | `v26.12.1` / `11.20.0` |
| Package versions on npm (2026-12-11) | `firebase` 13.5.0, `firebase-admin` 14.6.0, `pusher` 5.3.4, `pusher-js` 8.6.0 |
| Server env keys present (names only) | `PORT`, `CLIENT_ORIGIN`, `MONGODB_URI`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`, `VOTER_SALT` |
| Client `.env.local` | NOT RUN (file not created yet) |
| Atlas connectivity | Blocked: TLS alert 80 on 2 of 3 nodes (see Homework 1 verification) |

## Automated checks

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Server tests | `npm --prefix server test -- --test-reporter=tap` | NOT RUN | AC-01 to AC-04 |
| Client tests | `npm test` | NOT RUN | AC-05 to AC-08 |
| Lint / build | `npm run lint`, `npm run build` | NOT RUN | AC-13 |
| Env files ignored | `git check-ignore -v .env.local server/.env` | NOT RUN | AC-11 |
| Secret scan | strict `git grep` pattern (expect exit 1) | NOT RUN | AC-11 |
| History scan | `git log --all -p -S "PUSHER_SECRET="` shows only empty example values | NOT RUN | AC-11 |

## Manual and deployment checks

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| One WebSocket across 20 messages | DevTools → Network → WS | NOT RUN | AC-10 |
| Drawer at 600 px | Resize, check `aria-expanded` | NOT RUN | AC-08 |
| Lighthouse Accessibility | DevTools → Lighthouse | NOT RUN | AC-09 |
| Deployed URL | Vercel + Render | NOT RUN | AC-12 |

## Audit reproductions (red evidence)

| Defect | Injected change | Red output (pasted) | Reverted with | Green output after revert |
|---|---|---|---|---|
| — | NOT RUN | — | — | — |

## Not run

| Check | Reason |
|---|---|
| (filled at T6) | |
