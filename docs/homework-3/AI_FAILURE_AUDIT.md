# Homework 3 — AI Failure Audit

Slides 18 and 29 require every broken AI-generated snippet to be logged with its failure prompt, root cause and the exact corrected code contract. Sections:

- (A) defects in the slide sample code that were actually reproduced;
- (B) failures of the AI assistant (or Copilot) observed during this session;
- (C) anticipated risks that have not been observed.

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
| R1 | `[roomId, messages]` dependencies (slide 29 item 01) reconnect Pusher on every message. | Slide 29 | Add `messages` to the hook dependencies; the "20 messages → 1 connection" test turns red. | T4 |
| R2 | Missing cleanup leaks one socket per room switch. | Slide 13 | Remove `disconnect()` from cleanup; the room-switch test turns red. | T4 |
| R3 | Slide 26 event `new-message` never matches the server event `chat-message`. | Slides 14, 26 | Bind `new-message` in the hook; the "message arrives" test turns red. | T4 |
| R4 | Slide 27 stream watches the wrong collection and calls an undefined `reconnectChangeStream`. | Slide 27 | Lint the transcribed snippet (`no-undef`); stream test with the slide filter receives nothing. | T3 |
| R5 | Namespaced `admin.auth()` from slide 32 instead of modular imports. | Slide 32 | Note only: the namespaced API still exists in `firebase-admin` 14, so this is a style and tree-shaking risk, not a crash. | T2 |
| R6 | `senderName` taken from the request body allows impersonation. | Generic AI pattern | Test that a body `senderName` is ignored. | T2 |
| R7 | Firebase private key with literal `\n` fails to parse. | Env handling | Replace `\\n` with newlines; startup error message names the variable. | T2 |
| R8 | Atlas TLS rejection blocks Change Streams in deployment. | Homework 1 finding | Resolve before T6; tests use `MongoMemoryReplSet`. | T6 |
