# Homework 2 — AI Failure Audit

Slides 18 and 29 require every broken AI-generated snippet to be logged with its failure prompt, root cause and the exact corrected code contract. Sections:

- (A) defects in the slide sample code that were actually reproduced;
- (B) failures of the AI assistant (or Copilot) observed during this session;
- (C) anticipated risks that have not been observed.

Red evidence for every (A) row is pasted in `VERIFICATION.md` → "Audit reproductions".

## (A) Defects in slide sample code

| ID | Task | Failure prompt or source | Incorrect suggestion or behavior | Observed evidence | Root cause | Impact | Fix | Retest | Prevention |
|---|---|---|---|---|---|---|---|---|---|
| A1 | T1 | Slide 31 (p. 30), `src/agent/webmcpRegistry.js` | `import { client } from '@webmcp/runtime'` | `npm view @webmcp/runtime` → `npm error 404 Not Found - GET https://registry.npmjs.org/@webmcp%2fruntime - Not found` | Hallucinated package: WebMCP is a browser API, not an npm runtime. | `npm install` fails; nothing can be built from the slide file. | No import; use `document.modelContext` through `getModelContext()` (`src/agent/modelContext.js`). | Build passes without the import. | Check every package with `npm view <name>` before installing it. |
| A2 | T4 | Slide 29 (p. 28) item 05, zero-consent mutation | A mutating tool that sends its write without asking the user. | Consent step removed from `draftAppealTool.js`: 5 `not ok`, including `Deny → "Action canceled by user" and zero network requests` and `consent comes before the write: the POST starts only after approval`. | The write path did not depend on a human decision. | An agent could stage appeals about real people with no human approval. | `execute`: `parseToolInput` → `obtainConsent(context, details, requestDialog)` → only if approved `postJson(...)`; otherwise `throw new Error('Action canceled by user')`. | `git restore` → `Tests 79 passed (79)`. | Tests that count network calls on Deny; `consequentialHint: true`. |
| A3 | T3 | Slide 27 (p. 26) `useWebMcpChatTools` and slide 20 lifecycle | `navigator.modelContext.registerTool(tool)` on mount and `navigator.modelContext.unregisterTool(name)` on cleanup, with no feature guard. | Slide-shaped hook: all 6 lifecycle tests `not ok`, including "registers all three tools", "StrictMode" and "does nothing and throws nothing without WebMCP (fallback guard)". | Outdated API: `navigator.modelContext` removed in Chrome 152, `unregisterTool` removed in Chrome 148; no null guard. | On current Chrome nothing registers; on browsers without WebMCP the app crashes. | `getModelContext()` with null guard; `registerTool(tool, { signal })`; cleanup `controller.abort()` plus legacy `unregisterTool` only if it exists. | `git restore` → `Tests 79 passed (79)`. | Read the platform change log before copying API calls; test with a mock that has only `document.modelContext`. |
| A4 | T4 | Slide 27 (p. 26) `execute` body | `return api.post('/chat', params)` with `api` never defined (and `parameters` instead of `inputSchema`). | Transcribed hook linted: `14:16  error  'api' is not defined  no-undef`. | Undefined helper in generated sample code. | ReferenceError at the moment the user approves. | `postJson(path, payload, signal)` in `src/agent/api.js` with `res.ok` checks. | File removed; lint clean. | ESLint `no-undef` blocks commits. |

## (B) Observed AI failures in this session

| ID | Task | Failure prompt or source | Incorrect suggestion or behavior | Observed evidence | Root cause | Impact | Fix | Retest | Prevention |
|---|---|---|---|---|---|---|---|---|---|
| B1 | T3 | Assistant-written `toInputSchema` in `src/agent/tools.js` | Removed `$schema` with `const { $schema: _ignored, ...jsonSchema } = ...`. | Local lint before delivery: `14:20  error  '_ignored' is assigned a value but never used  no-unused-vars`. | Assumed the underscore prefix is ignored; this ESLint config does not ignore it. | Lint gate fails. | `const jsonSchema = z.toJSONSchema(schema); delete jsonSchema.$schema`. | Lint clean; `Tests 48 passed (48)` at commit `c4da4b7`. | Run lint before delivering any file. |
| B2 | T4 | Assistant-written `ConsentDialog` | Used React `autoFocus` on Deny while the `<dialog>` was opened later in an effect. | Local test before delivery: `AssertionError: expected <body>…</body> to be <button …>` in "shows the tool, reason and exact payload, with focus on Deny". | React focuses `autoFocus` elements on mount, before `showModal()` makes the dialog content focusable. | Keyboard users would start outside the dialog. | Focus the Deny button through a ref right after `showModal()` in the same effect. | `Tests 64 passed (64)` at commit `9b1d6ed`. | Test initial focus for every modal. |
| B3 | T4 | Assistant's bulk edit of `tests/useEvidenceMcp.test.jsx` | A search-and-replace changed every `toHaveBeenCalledTimes(2)` to `3`, including the error-reporting test that registers only the two read-only tools. | Local run before delivery: `× reports a rejected registration instead of crashing`. | Pattern edit without checking each match. | A correct component would have looked broken. | Restored the expectation to 2 for that test only. | `Tests 64 passed (64)`. | Edit tests one assertion at a time. |
| B4 | T5b | Assistant's first dependency fix | Added a global npm override `"mongodb": "^6.22.0"`. | Local `npm ls`: `npm error code ELSPROBLEMS` / `invalid: mongodb@7.10.0 .../mongodb-memory-server-core/node_modules/mongodb`. | The override also forced the test database package, which needs driver 7.x. | The test database would have run with an incompatible driver. | Scoped override: `"overrides": { "mongoose": { "mongodb": "^6.22.0" } }`. | Student: `mongoose@8.24.13 → mongodb@6.22.0`, `mongodb-memory-server-core → mongodb@7.10.0`, `# pass 26`. | Scope overrides to the package that needs them. |

## (C) Anticipated risks, not observed failures

| ID | Risk | Source | Mitigation | Task |
|---|---|---|---|---|
| R5 | `readOnlyHint` at the top level (slide 31) is ignored by the browser, so an agent may misjudge which tools write. | Slide 31 | Hints live in `annotations`; `tests/tools.test.js` asserts `tool.readOnlyHint` is undefined. Cannot be observed without a WebMCP browser. | T3 |
| R7 | Text from users reaches an agent and is followed as instructions. | Slide 20 | `untrustedText()` wrapper, `untrustedContentHint: true`, strict input schemas; tested in `tests/sanitize.test.js`. | T5 |
| R9 | GHSA-qmhq (SRV validation) remains in the Mongoose 8 driver line. | `npm --prefix server audit` | Only `mongodb://` seed-list strings are used (`project-rules.md` §1); upgrade when the lab allows Mongoose 9. | T5b |
| R10 | Zod adds about 105 kB to the client bundle (225 kB → 330 kB minified). | Build output | Accepted for the lab; `zod/mini` is an option if size matters. | T3 |
| R11 | The live behaviour in a real WebMCP browser differs from the mocked `document.modelContext`. | AC-15 not run | Re-run with Chrome + Model Context Tool Inspector before the defense. | T6 |
