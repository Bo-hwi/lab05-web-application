# Homework 2 — AI Failure Audit

Slides 18 and 29 require every broken AI-generated snippet to be logged with its failure prompt, root cause and the exact corrected code contract. Sections:

- (A) defects in the slide sample code that were actually reproduced;
- (B) failures of the AI assistant (or Copilot) observed during this session;
- (C) anticipated risks that have not been observed.

An item moves from (C) to (A) or (B) only with pasted evidence in `VERIFICATION.md`.

## (A) Defects in slide sample code

| ID | Task | Failure prompt or source | Incorrect suggestion or behavior | Observed evidence | Root cause | Impact | Fix | Retest | Prevention |
|---|---|---|---|---|---|---|---|---|---|
| — | — | — | No entries yet. Candidates are tracked in (C) until reproduced. | — | — | — | — | — | — |

## (B) Observed AI failures in this session

| ID | Task | Failure prompt or source | Incorrect suggestion or behavior | Observed evidence | Root cause | Impact | Fix | Retest | Prevention |
|---|---|---|---|---|---|---|---|---|---|
| — | — | — | None observed as of T1. | — | — | — | — | — | — |

## (C) Anticipated risks, not observed failures

| ID | Risk | Source | Planned reproduction or mitigation | Task |
|---|---|---|---|---|
| R1 | `import { client } from '@webmcp/runtime'` fails because the package does not exist. | Slide 31 (p. 30) | `npm view @webmcp/runtime`; expect E404. | T1 |
| R2 | `navigator.modelContext` is undefined on current Chrome, so slide code registers nothing. | Slides 27, 31 | Unit test with only `document.modelContext` mocked: slide-style registration registers zero tools. | T3 |
| R3 | Cleanup calls `unregisterTool`, which current Chrome no longer has, so it throws on unmount and the tool leaks. | Slides 20, 27 | Unit test with a `modelContext` mock without `unregisterTool`: slide cleanup throws TypeError. | T3 |
| R4 | A mutating tool runs its write without consent (slide 29, item 05). | Slide 29 | Remove the consent call from `draftCommunityAppeal`; the "Deny makes zero requests" test turns red. | T4 |
| R5 | `readOnlyHint` at the top level is ignored by the browser, so agents treat read tools as consequential or the reverse. | Slide 31 | Cannot be observed without a WebMCP browser; checked by test that hints sit in `annotations`. | T3 |
| R6 | `api.post` is undefined. | Slide 27 | Paste the slide hook, run `npm run lint`, expect `no-undef`. | T4 |
| R7 | Tool output carries text from users (titles, summaries) that an agent might follow as instructions. | Slide 20 injection requirement | Sanitizer with tests; `untrustedContentHint: true`. | T5 |
| R8 | The consent dialog traps keyboard users or cannot be dismissed. | Accessibility rubric | Component test for Escape = deny and initial focus. | T4 |
