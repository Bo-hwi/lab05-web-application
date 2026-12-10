# Project Rules — Lab 5 Web Application

These rules apply to every homework branch and to every AI assistant used on this repository.

## 1. Secrets

- Never commit real credentials. Only `.env.example` files are tracked; `.env` and `.env.*` are ignored at every depth.
- Client variables use the `VITE_` prefix and must be safe to expose in the browser bundle.
- Server secrets live only in `server/.env` locally and in the hosting provider's environment settings.
- Use the standard `mongodb://host1,host2,host3/...` connection string, not `mongodb+srv://`, while advisory GHSA-qmhq (SRV validation) is unpatched in the Mongoose 8 driver line.
- Before pushing, run `git grep -nE "AIza[0-9A-Za-z_-]{35}|-----BEGIN [A-Z ]*PRIVATE KEY|mongodb\+srv://[^<[:space:]]+:[^@[:space:]]+@"` and expect exit code 1 (no match). The pattern matches real key shapes only, so it does not match its own documentation. A committed secret costs 20 points (slide 33).

## 2. Pinned versions

Always install with an explicit major version:

- Client: `react@19`, `vite@8`, `vitest@5`, `@testing-library/react@16`, `@testing-library/dom@10`, `firebase@13`, `pusher-js@8`, `zod@4`.
- Server: `express@5`, `mongoose@8`, `pusher@5`, `firebase-admin@14`, `zod@4`, `supertest@7`, `mongodb-memory-server@12`.

## 3. React effects

- Derived state (filtering, sorting, pagination, counts) is computed during render, with `useMemo` where the computation is non-trivial. No effect copies props or state into other state.
- An effect exists only to synchronise with something outside React: network fetch, document attributes such as `dataset.theme`, IntersectionObserver, Pusher, WebMCP registration, Firebase listeners.
- Every effect that creates a resource returns a cleanup that aborts, disconnects, unsubscribes or unregisters it.
- Effect dependency arrays are complete; `eslint-plugin-react-hooks` warnings block a commit.

## 4. Lists and keys

- List items use the stable database `_id` as `key`. Array indexes are never used as keys.

## 5. State architecture

- Global state uses a pure reducer with split contexts: one for state, one for `dispatch`, so components that only dispatch do not re-render on state changes.

## 6. Server and data writes

- Layout follows slide 34: `server/models`, `server/routes`, `server/middleware`.
- Express 5 forwards rejected promises to the error handler; routes do not wrap themselves in try/catch just to call `next(err)`.
- No Mongoose callbacks and no legacy connection options (`useNewUrlParser`, `useUnifiedTopology`).
- Counters use atomic operators (`$inc`), never read-modify-write.
- Idempotency is enforced by a unique index, and a duplicate-key error (E11000) maps to HTTP 409.
- Every route validates input and returns JSON errors: 400 invalid input, 401 unauthenticated, 404 not found, 409 conflict.

## 7. Agent safety

- Any agent tool that changes data requires explicit user approval before the network write. Denial produces zero network requests.
- Tool input is validated inside `execute`; tool output never contains instructions to the agent.

## 8. Real people and data integrity

- Himass and TanVuu are real people. All telemetry is sample data and is labelled "Sample telemetry — not real match data".
- Case events come only from cited press sources, with the URL stored next to each event. Unsourced figures from the slides are not used. No claims of guilt or innocence.

## 9. Accessibility

- Touch targets are at least 44×44 px; text contrast is at least 4.5:1; toggles expose `aria-pressed` or `aria-expanded`.
- Status is never conveyed by colour alone.
- Animations respect `prefers-reduced-motion: reduce`.
- Lighthouse Accessibility score is at least 95.

## 10. Commits, documentation and AI usage

- Conventional Commits (`feat`, `fix`, `test`, `refactor`, `docs`, `chore`); several commits per homework, no one-shot generation.
- Stage files explicitly; never `git add .`.
- Every commit passes its own tests, lint and build, except a deliberate red `test:` commit.
- Documents cite slides by printed label and PDF page, for example "slide 23 (p. 22)".
- AI instructions restate every file a step touches in full, even when it is unchanged from an earlier draft.
- AI assistants never commit or push. AI output is accepted only after a test or command proves it.
- Every AI or slide-code failure is recorded in the homework's `AI_FAILURE_AUDIT.md` with the failure prompt, root cause, corrected code and reproduced evidence.