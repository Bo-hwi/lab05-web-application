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
| C6 | Slides 20, 27, 29 and 31 require `client.requestUserInteraction()`, but `execute` receives `(input, { signal })` from Chrome 153 and the Chrome documentation does not describe `requestUserInteraction` or a `client` argument. | Two-layer consent gate: call `requestUserInteraction` if the second argument provides it; otherwise open an in-page `<dialog>` and wait for Approve or Deny. No write request happens before approval. | Keeps the human-in-the-loop guarantee on browsers that do not provide the slide API. |
| C7 | Slide 20 compares "official server ban log timestamps"; no such log is public. | `compareBanTimeline` compares a clip's sample `capturedAt` with the press-sourced KRAFTON announcement dates and returns the sources. | Uses only verifiable dates; makes no claim about guilt or innocence. |
| C8 | Slides 27 and 31 call undefined helpers `api.post`, `fetchTelemetry`, `queryBanLog`, `stageAppealPayload`. | Explicit `fetch` helpers in `src/agent/api.js` with `res.ok` checks and the tool's `signal`. | Undefined identifiers throw ReferenceError. |
| C9 | Slide 31 `llms.txt` promises 100 req/min for read-only tools, but no code enforces it. | In-memory fixed-window limiter (100 requests per minute per client IP) on the tool endpoints, answering 429 with `Retry-After`. | A documented policy needs an enforced contract. |
| C10 | Slide 20 asks for injection defense "against untrusted chat streams"; chat arrives only in Homework 3. | Sanitize every free-text field a tool returns (titles, summaries): strip control characters, cap length, wrap as `{ untrusted: true, text }`; set `untrustedContentHint: true`. Homework 3 reuses the sanitizer for messages. | The boundary exists now for the data the tools already expose. |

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
| T1 | Plan: decomposition, verification and audit skeletons, root index links | — | Done | Commit 1 |
| T2 | Server: telemetry, ban timeline and appeal draft endpoints, rate limit | T1 | Pending | Commit 2 |
| T3 | Read-only WebMCP tools with clean lifecycle and fallback guard | T2 | Pending | Commit 3 |
| T4 | Consent-gated `draftCommunityAppeal` tool and consent dialog | T3 | Pending | Commit 4 |
| T5 | `llms.txt`, `robots.txt`, sanitizer and Agent activity panel | T4 | Pending | Commit 5 |
| T6 | Record verification, audit and the two-column tool contract | T5 | Pending | Commit 6 |

## 5. Commit record

| Step | Hash | Message |
|---|---|---|
| 1 | pending | docs: plan homework 2 webmcp toolkit and safety contract |
| 2 | pending | feat: telemetry, ban timeline and appeal draft endpoints |
| 3 | pending | feat: register read-only webmcp tools with clean lifecycle |
| 4 | pending | feat: consent-gated draftCommunityAppeal tool |
| 5 | pending | feat: agent discovery files and prompt injection defenses |
| 6 | pending | docs: record homework 2 verification and ai failure audit |

## 6. Completion criteria

- AC-01 to AC-15 each have real evidence in `VERIFICATION.md`, or `NOT RUN` with a reason.
- Every commit on `homework/2` passes its own checks.
- `AI_FAILURE_AUDIT.md` lists only reproduced defects in (A), only real session failures in (B), and everything else in (C).
- The branch is pushed with `git push -u origin homework/2`.
