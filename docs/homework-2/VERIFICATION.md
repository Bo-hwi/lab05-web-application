# Homework 2 — Verification

Rule: every "Actual result" cell holds output that was really produced and pasted from the terminal or browser. Anything not executed is marked `NOT RUN` with its reason.

## Environment

| Item | Value |
|---|---|
| OS / shell | Windows, PowerShell |
| Node.js / npm | `v26.12.1` / `11.20.0` |
| Zod | `4.6.7` (client and server) |
| MongoDB driver under Mongoose 8.24.13 | `6.22.0` (override, decision C11) |
| Chrome version (`chrome://version`) | NOT RUN |
| WebMCP available in that Chrome (Agent activity panel) | NOT RUN |

## Platform facts used for the decisions (checked 2026-12-11)

| Fact | Source |
|---|---|
| `navigator.modelContext` deprecated in Chrome 150, removed in Chrome 152; use `document.modelContext` | Chrome "WebMCP API updates" |
| `registerTool()` accepts an `AbortSignal` option from Chrome 148; `unregisterTool()` removed in Chrome 148 | Chrome "WebMCP API updates" |
| `registerTool()` returns a Promise from Chrome 151 | Chrome "WebMCP API updates" |
| `execute(inputObject, { signal })` from Chrome 153 | Chrome "WebMCP API updates" |
| `ToolAnnotations.untrustedContentHint` from Chrome 149, `consequentialHint` from Chrome 154 | Chrome "WebMCP API updates" |
| `requestUserInteraction` and a `client` argument are not described in the update log | Chrome "WebMCP API updates" |

## Automated checks (on commit `a8a3b04`)

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Slide package exists? | `npm view @webmcp/runtime` | `npm error 404 Not Found - GET https://registry.npmjs.org/@webmcp%2fruntime - Not found` | C1 |
| Server tests | `npm --prefix server test -- --test-reporter=tap` | `# pass 26` / `# fail 0` | AC-01 to AC-04 |
| Client tests | `npm test` | `Test Files 16 passed (16)` / `Tests 79 passed (79)` | AC-05 to AC-11, AC-13 |
| Lint | `npm run lint` | `> eslint .` with no findings | AC-14 |
| Build | `npm run build` | `✓ built in 197ms`; `dist/` contains `llms.txt` and `robots.txt` | AC-12, AC-14 |
| Client dependency audit | `npm audit fix` then `npm audit` | `found 0 vulnerabilities` (fixed `cross-spawn` critical and `minimatch` low in dev tooling) | — |
| Server dependency audit | `npm --prefix server audit` | Only `GHSA-qmhq-mh7j-xr7c` (SRV validation, `mongodb >=3.3.3 <7.8.0`) remains; GHSA-77w5 fixed by `mongodb@6.22.0` | C11 |
| Driver version | `npm --prefix server ls mongodb` | `mongoose@8.24.13` → `mongodb@6.22.0`; `mongodb-memory-server-core` → `mongodb@7.10.0` | C11 |

### Tests per acceptance criterion

| AC | Test |
|---|---|
| AC-01, AC-02 | `server/test/agent.test.js` › telemetry (200, 400, 404) and ban timeline (72 h, 3 sourced URLs, neutrality note) |
| AC-03 | `server/test/agent.test.js` › staged draft 201; short summary, bad id, `status: 'published'`, smuggled `verifiedData.instructions` → 400; unknown reel → 404 |
| AC-04 | `server/test/agent.test.js` › 4th request over a limit of 3 → 429 with `Retry-After`; `server/test/rateLimit.test.js` › window reset, per-IP counting |
| AC-05 | `tests/useEvidenceMcp.test.jsx` › "does nothing and throws nothing without WebMCP"; `tests/modelContext.test.js` |
| AC-06 | `tests/tools.test.js` › JSON Schema without `$schema`, `additionalProperties: false`, hints inside `annotations`; `tests/draftAppealTool.test.js` › consequential write annotations |
| AC-07 | `tests/useEvidenceMcp.test.jsx` › registers 3 tools with an AbortSignal; unmount leaves 0 live; legacy `unregisterTool` called; StrictMode leaves exactly 3 live |
| AC-08 | `tests/tools.test.js` › invalid input → no fetch; signal passed to `fetch`; output sanitized |
| AC-09 | `tests/draftAppealTool.test.js` › invalid input → no dialog, no request; Deny → `Action canceled by user`, 0 requests; Approve → exactly one POST with the validated body; POST starts only after approval; dialog runs inside `requestUserInteraction` |
| AC-10 | `tests/ConsentDialog.test.jsx` › payload shown, initial focus on Deny, Escape counts as Deny; `tests/consentBroker.test.js` › abort denies |
| AC-11 | `tests/AgentActivityPanel.test.jsx`, `tests/activityLog.test.js` |
| AC-13 | `tests/sanitize.test.js` › control characters stripped, length capped, injection text kept as data |

## Manual checks

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Discovery files served | `(Invoke-WebRequest http://localhost:5173/llms.txt -UseBasicParsing).Content` and `/robots.txt` StatusCode | `llms.txt` returned its full content starting `# UIT-S3T Lab 5 ...`; `robots.txt` → `200` | AC-12 |
| Consent dialog, keyboard only | Tab, Escape, Enter on the dialog in Chrome | NOT RUN — covered by `tests/ConsentDialog.test.jsx` | AC-10 |
| Live agent run | Model Context Tool Inspector → call each tool | NOT RUN — see "Not run" | AC-15 |

## Audit reproductions (red evidence, on commit `e494670`)

| Defect | Injected change | Red output (pasted) | Reverted with | Green output after revert |
|---|---|---|---|---|
| A2 (R4): consent gate removed | `Copy-Item dist/_repro/draftAppealTool.noconsent.js src/agent/draftAppealTool.js` | `not ok 3 ... Deny → "Action canceled by user" and zero network requests`; `not ok 4 ... Approve → exactly one POST with the validated payload`; `not ok 5 ... consent comes before the write: the POST starts only after approval`; `not ok 6 ... runs the page dialog inside requestUserInteraction`; `not ok 7 ... passes the agent signal to the dialog and to fetch` | `git restore src/agent/draftAppealTool.js` | `Tests 79 passed (79)` |
| A3 (R2, R3): slide 27 lifecycle (`navigator.modelContext.registerTool(tool)`, cleanup `unregisterTool(name)`) | `Copy-Item dist/_repro/useEvidenceMcp.slide27.js src/hooks/useEvidenceMcp.js` | `not ok 1 ... registers all three tools with an AbortSignal`; `not ok 2 ... aborts the signal on unmount`; `not ok 3 ... also calls the legacy unregisterTool`; `not ok 4 ... StrictMode`; `not ok 5 ... does nothing and throws nothing without WebMCP (fallback guard)`; `not ok 6 ... reports a rejected registration` | `git restore src/hooks/useEvidenceMcp.js` | `Tests 79 passed (79)` |
| A4 (R6): slide 27 hook transcribed | `Copy-Item dist/_repro/slide27Hook.jsx src/agent/slide27Hook.jsx`; `npx eslint src/agent/slide27Hook.jsx` | `14:16  error  'api' is not defined  no-undef` / `✖ 1 problem (1 error, 0 warnings)` | `Remove-Item src/agent/slide27Hook.jsx` | `git status --short` empty |

## Not run

| Check | Reason |
|---|---|
| Chrome version and WebMCP availability | Not reported in this session. |
| Live agent run with Model Context Tool Inspector | Requires a Chrome build with WebMCP enabled and the extension; not done in this session. Tool behaviour is covered by the mocked `document.modelContext` tests above. |
| Lighthouse after adding the consent dialog and activity panel | Not re-run; Homework 1 page scored 100 (desktop). |
