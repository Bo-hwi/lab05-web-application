# Homework 2 — Agentic WebMCP Evidence Copilot: Task Decomposition

## 1. Goal and scope

Extend the Homework 1 evidence archive into a dual-interface app: the same features serve human users through the UI and browser AI agents through three WebMCP tools, with a human-in-the-loop consent gate on every write.

Source: `Lab 5 Web.pdf`. Slide numbers use the printed "SLIDE N" label where a page has one; otherwise the PDF page number.

| Slide (PDF page) | Content used |
|---|---|
| 20 (p. 20) | Homework 2 specification: three tools, consent gate, `llms.txt` and `robots.txt`, injection defense, lifecycle and fallback guard |
| 27 (p. 26) | Sprint 3 code contract (part B): `useWebMcpChatTools` with `requestUserInteraction` and `unregisterTool` |
| 29 (p. 28) | Top 5 AI hallucinations, item 05: unguarded autonomous agent execution |
| 31 (p. 30) | Homework 2 code contract: `src/agent/webmcpRegistry.js` and `public/llms.txt` |
| 33 (p. 32) | Evaluation rubric, category 4 (WebMCP consent gate, `llms.txt`, WCAG, audit) |

Platform reference, checked on 2026-12-11: Chrome "WebMCP API updates" (developer.chrome.com/docs/ai/webmcp/updates) and "Imperative API" (developer.chrome.com/docs/ai/webmcp/imperative-api).

Out of scope: chat rooms, Pusher, Firebase auth and deployment (Homework 3).

Data integrity: telemetry stays sample data. The ban timeline uses only the three press-sourced events from Homework 1. An appeal draft is stored with status `staged`; nothing is published or sent anywhere.

## 2. Spec conflicts and decisions

| ID | Conflict | Decision | Rationale |
|---|---|---|---|
| C1 | Slide 31 imports `{ client }` from `@webmcp/runtime`. | No package import. WebMCP is a browser API on `document.modelContext`. | The package is expected not to exist on npm (`npm view @webmcp/runtime`, recorded in `VERIFICATION.md`). |
| C2 | Slides 27 and 31 call `navigator.modelContext`; slide 20 guards with `'modelContext' in navigator`. | `getModelContext()` returns `document.modelContext ?? navigator.modelContext ?? null`; every caller handles `null`. | `navigator.modelContext` was deprecated in Chrome 150 and removed in Chrome 152. |
| C3 | Slides 20 and 27 unregister with `unregisterTool(name)`. | Register with `registerTool(tool, { signal })` and unregister with `controller.abort()`; call `unregisterTool` only if a browser still exposes it. | `unregisterTool()` was removed in Chrome 148 in favour of the `AbortSignal` option. |
| C4 | Slide 31 puts `readOnlyHint` at the top level of the tool. | Hints go in `annotations: { readOnlyHint, untrustedContentHint, consequentialHint }`. | Chrome reads hints from `ToolAnnotations`; `consequentialHint` exists from Chrome 154. |
| C5 | Slide 27 declares `parameters`; slide 20 asks for "strict JSON/Zod inputSchema". | Define each input with Zod 4, publish `inputSchema` via `z.toJSONSchema()`, and validate with `safeParse` inside `execute`. | WebMCP takes JSON Schema; the browser does not validate input for the page. |
| C6 | Slides 20, 27, 29 and 31 require `client.requestUserInteraction({ reason })`, but `execute` receives `(input, { signal })` from Chrome 153 and the Chrome documentation does not describe `requestUserInteraction` or a `client` argument. | Two-layer consent gate: if the second argument provides `requestUserInteraction`, the page's own `<dialog>` runs inside it as a callback (the original WebMCP design, in which the browser pauses the agent while the page asks the user); otherwise the `<dialog>` opens directly. No write request happens before Approve. | Keeps the human-in-the-loop guarantee on browsers that do not provide the slide API. |
| C7 | Slide 20 compares "official server ban log timestamps"; no such log is public. | `compareBanTimeline` compares a clip's sample `capturedAt` with the press-sourced KRAFTON announcement dates and returns the sources. | Uses only verifiable dates; makes no claim about guilt or innocence. |
| C8 | Slides 27 and 31 call undefined helpers `api.post`, `fetchTelemetry`, `queryBanLog`, `stageAppealPayload`. | Explicit `fetch` helpers in `src/agent/api.js` with `res.ok` checks and the tool's `signal`. | Undefined identifiers throw ReferenceError. |
| C9 | Slide 31 `llms.txt` promises 100 req/min for read-only tools, but no code enforces it. | In-memory fixed-window limiter (100 requests per minute per client IP) on the tool endpoints, answering 429 with `Retry-After`. | A documented policy needs an enforced contract. |
| C10 | Slide 20 asks for injection defense "against untrusted chat streams"; chat arrives only in Homework 3. | Sanitize every free-text field a tool returns (titles, summaries): strip control characters, cap length, wrap as `{ untrusted: true, text }`; set `untrustedContentHint: true`. Homework 3 reuses the sanitizer for messages. | The boundary exists now for the data the tools already expose. |
| C11 | `npm audit` flags Mongoose 8.24.13 because it pins `mongodb ~6.20.0`, affected by GHSA-77w5 (fixed in 6.22.0) and GHSA-qmhq (SRV validation, fixed only in driver 7.8.0, which Mongoose 8 cannot use). | `overrides: { mongoose: { mongodb: '^6.22.0' } }` fixes GHSA-77w5. GHSA-qmhq is accepted as residual risk: it applies only to `mongodb+srv://` URIs, and this project uses the standard `mongodb://` seed-list string (`project-rules.md` §1). | The lab requires Mongoose 8; `npm audit fix --force` would install Mongoose 9. |

## 3. Requirements and acceptance criteria

| ID | Requirement | Acceptance criterion | Verification method |
|---|---|---|---|
| AC-01 | Telemetry endpoint | `GET /api/v2/reels/:id/telemetry` returns fps, vertical recoil, sync offset, fps status and `sample: true`; malformed id → 400; unknown reel → 404. | Server test |
| AC-02 | Ban timeline endpoint | `GET /api/v2/reels/:id/ban-timeline` returns the clip capture time, the sourced events with URLs, and hours from capture to the ban announcement. | Server test |
| AC-03 | Appeal draft endpoint | `POST /api/v2/appeals/drafts` validates with Zod (reel id, summary 20–1000 characters, allowed keys only) and answers `201` with `status: 'staged'`; invalid body → 400; unknown reel → 404. | Server test |
| AC-04 | Rate limit | More than 100 tool requests per minute from one client → 429 with `Retry-After`. | Server test |
| AC-05 | Fallback guard | Without `modelContext` the app renders and works; nothing throws. | Component test |
| AC-06 | Tool registration | Exactly three tools register with JSON Schema `inputSchema` and the correct annotations. | Component test with a mocked `document.modelContext` |
| AC-07 | Clean lifecycle | Unmount aborts the registration signal; a legacy `unregisterTool` is called when present; StrictMode leaves no duplicate tools. | Component test |
| AC-08 | Read-only tools | Validate input with `safeParse`, pass the `signal` to `fetch`, return sanitized output. | Unit test |
| AC-09 | Consent gate | `draftCommunityAppeal`: invalid input → validation error and no dialog; Deny → `Action canceled by user` and zero network requests; Approve → exactly one `POST` with the validated body. | Unit and component tests |
| AC-10 | Accessible consent dialog | Native modal `<dialog>`, labelled, shows the exact payload, initial focus on Deny, Escape denies, buttons at least 44×44 px. | Component test + manual check |
| AC-11 | Dual interface | An `aria-live="polite"` "Agent activity" panel shows each tool call and its outcome to the human user. | Component test |
| AC-12 | Agent discovery | `public/llms.txt` (purpose, endpoints, tools, safety policies, rate limit) and `public/robots.txt` (allow `/llms.txt`, disallow `/api/`) are served. | `Invoke-WebRequest` on the dev server |
| AC-13 | Injection defense | The sanitizer strips control characters, caps length and marks text as untrusted; tool output never contains instructions to the agent. | Unit test |
| AC-14 | Quality gates | Client `npm test`, `npm run lint` (0 errors, 0 warnings), `npm run build`; `npm --prefix server test` all pass. | Terminal output |
| AC-15 | Live agent demo | Tools appear and run in Chrome with WebMCP enabled and the Model Context Tool Inspector extension; Chrome version recorded. | Screenshot, or `NOT RUN` with the reason |

## 4. Tasks

| ID | Task | Depends on | Status | Evidence |
|---|---|---|---|---|
| T1 | Plan: decomposition, verification and audit skeletons, root index links | — | Done | `3ee7b62` |
| T2 | Server: telemetry, ban timeline and appeal draft endpoints, rate limit | T1 | Done | `8ad84ce` |
| T3 | Read-only WebMCP tools with clean lifecycle and fallback guard (sanitizer moved here from T5, because the read tools return it) | T2 | Done | `c4da4b7` |
| T4 | Consent-gated `draftCommunityAppeal` tool and consent dialog | T3 | Done | `9b1d6ed` |
| T5 | `llms.txt`, `robots.txt`, sanitizer tests and Agent activity panel | T4 | Done | `e494670` |
| T5b | Patch dependency advisories found by `npm audit` (decision C11) | T5 | Done | `a8a3b04` |
| T6 | Record verification, audit and the two-column tool contract | T5b | Done | Commit 7 |

## 5. Commit record

| Step | Hash | Message |
|---|---|---|
| 1 | `3ee7b62` | docs: plan homework 2 webmcp toolkit and safety contract |
| 2 | `8ad84ce` | feat: telemetry, ban timeline and appeal draft endpoints |
| 3 | `c4da4b7` | feat: register read-only webmcp tools with clean lifecycle |
| 4 | `9b1d6ed` | feat: consent-gated draftCommunityAppeal tool |
| 5 | `e494670` | feat: agent discovery files and prompt injection defenses |
| 6 | `a8a3b04` | chore(deps): patch mongodb driver and dev tooling advisories |
| 7 | this commit (see `git log`) | docs: record homework 2 verification and ai failure audit |

## 6. Two-column tool contract (slide 31 deliverable)

| Tool | Contract |
|---|---|
| `queryEvidenceTelemetry` | **Input:** `{ reelId }`, 24-hex ObjectId, no other keys (Zod `strictObject` → JSON Schema). **Annotations:** `readOnlyHint: true`, `untrustedContentHint: true`. **Effect:** `GET /api/v2/reels/{id}/telemetry` with the agent's `signal`; rate limited (100/min). **Output:** JSON string with `fps`, `fpsStatus` (NOMINAL ≥ 59.4, MARGINAL ≥ 55, else DESYNC), `verticalRecoilDeg`, `syncOffsetMs`, `sample: true`; free text wrapped as `{ untrusted: true, text }`. **Errors:** invalid input rejected before any request; HTTP errors surfaced as `"<error> (HTTP <status>)"`. |
| `compareBanTimeline` | **Input:** `{ reelId }` as above. **Annotations:** `readOnlyHint: true`, `untrustedContentHint: true`. **Effect:** `GET /api/v2/reels/{id}/ban-timeline`. **Output:** `clipCapturedAt` (sample), `banAnnouncedAt` (2026-09-23, press-sourced), `hoursBeforeBanAnnouncement`, the three sourced events with URLs, and a note that the comparison does not establish guilt or innocence. |
| `draftCommunityAppeal` | **Input:** `{ reelId, summary (20–1000 chars), verifiedData? { fps, verticalRecoilDeg, syncOffsetMs, hoursBeforeBanAnnouncement } }`, no other keys. **Annotations:** `readOnlyHint: false`, `consequentialHint: true`, `untrustedContentHint: true`. **Consent gate:** validate → in-page `<dialog>` showing the exact payload (inside `requestUserInteraction` when provided) → only on Approve `POST /api/v2/appeals/drafts`. Deny, Escape or an aborted signal → `Action canceled by user`, zero requests. **Output:** `draftId`, `status: "staged"`; nothing is published. |
| Lifecycle (all tools) | Registered on `document.modelContext` (fallback `navigator.modelContext`) inside one `useEffect` with one `AbortController`; cleanup aborts (and calls a legacy `unregisterTool` if present). Without WebMCP nothing registers and the app works normally. Every call is shown to the human in the "Agent activity" live region. |

## 7. Completion criteria

- AC-01 to AC-15 each have real evidence in `VERIFICATION.md`, or `NOT RUN` with a reason.
- Every commit on `homework/2` passes its own checks.
- `AI_FAILURE_AUDIT.md` lists only reproduced defects in (A), only real session failures in (B), and everything else in (C).
- The branch is pushed with `git push -u origin homework/2`.
