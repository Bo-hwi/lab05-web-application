# Homework 3 — Multi-Room Real-Time Chat and Production Deploy: Task Decomposition

## 1. Goal and scope

Add two real-time chat rooms to the evidence archive, guarded by Firebase sign-in, streamed from MongoDB Change Streams through Pusher, laid out with a container-query drawer, and deploy the full stack.

Rooms:
- `appeal-hub` — "Community Appeal Hub (#JusticeForHimassTanVuu)", evidence verification.
- `hen-ho-nhung-khong-yeu` — "Hen Ho Nhung Khong Yeu (Khiem & Huong Giang)", tactical room.

Source: `Lab 5 Web.pdf`. Slide numbers use the printed "SLIDE N" label where a page has one; otherwise the PDF page number.

| Slide (PDF page) | Content used |
|---|---|
| 13 (p. 13) | Exercise 2.1: leak-free `useRealtimeRoom`, `VITE_PUSHER_*` env, Firebase v10+ modular SDK |
| 14 (p. 14) | Exercise 2.2: Message schema (roomId, senderUid, senderName, role, timestamps), Change Stream → Pusher |
| 18 (p. 18) | Live defense: DevTools must show one WebSocket across 15 messages |
| 21 (p. 21) | Homework 3 specification |
| 26 (p. 25) | Sprint 3 contract (part A): `useRealtimeRoom` with `[roomId, dispatch]`, modular `lib/firebase.js` |
| 27 (p. 26) | Sprint 3 contract (part B): server Change Stream to Pusher |
| 29 (p. 28) | Hallucinations 01 (`[messages]` dependency) and 02 (Firebase v8 namespaces) |
| 32 (p. 31) | Homework 3 code contract: `verifyFirebaseToken` and `ChatWorkspace.css` |
| 33 (p. 32) | Rubric: real-time concurrency, auth guard, WCAG, secrets penalty |

Out of scope: changes to the WebMCP tools (Homework 2).

## 2. Spec conflicts and decisions

| ID | Conflict | Decision | Rationale |
|---|---|---|---|
| C1 | Event name: `chat-message` (slides 13, 14) vs `new-message` (slide 26). | Channel `room-${roomId}`, event `chat-message` on both ends. | Two of three slides; one constant shared by server and client. |
| C2 | Hook dependencies: `[roomId]` (slide 13) vs `[roomId, dispatch]` (slide 26). | `[roomId, dispatch]`. `dispatch` from `useReducer` is stable, so it never causes a reconnect. | Satisfies the exhaustive-deps lint rule without reconnects. |
| C3 | Slide 27 watches `evidenceCollection` but triggers on `fullDocument.roomId`, and calls an undefined `reconnectChangeStream(err)`. | Watch the `messages` collection with `$match: { operationType: 'insert', 'fullDocument.roomId': { $in: ROOM_IDS } }`; keep the last resume token; on `error`, close and reopen with `resumeAfter` and exponential backoff (1 s → 30 s). | Evidence documents have no `roomId`; the recovery function must exist. |
| C4 | Slide 32 uses `import admin from 'firebase-admin'` and `admin.auth()` (namespaced API). | `initializeApp`/`cert` from `firebase-admin/app` and `getAuth` from `firebase-admin/auth`; `verifyIdToken` is injectable for tests. | Modular imports, mirroring slide 29 item 02 for the client SDK. |
| C5 | Slide 32 says the middleware "intercepts WebSocket handshakes". Pusher sockets connect the browser to Pusher, not to this server. | The guard protects REST writes (`POST` message → 401 without a valid token). Channels are public and only carry messages that already passed the guard and validation. | A REST middleware cannot see a third-party WebSocket. |
| C6 | The slide 14 broadcast payload omits `roomId` and `role`, which the schema and UI need. | Payload `{ _id, roomId, text, senderName, role, createdAt }`; `_id` as a string for stable React keys. | The client files messages by room and renders the role badge. |
| C7 | Sender identity: a client could send `senderName` in the body. | `senderUid` and `senderName` come only from the verified token; `role` from a custom claim, default `member`. | Prevents impersonation. |
| C8 | Earlier plan used `FIREBASE_SERVICE_ACCOUNT_BASE64`; the existing `server/.env` holds `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`. | Keep the three existing variables; restore newlines with `replace(/\\n/g, '\n')`. | No secret has to be re-created or re-encoded. |
| C9 | A message sent by this tab also arrives back through Pusher. | `APPEND_MESSAGE` ignores an `_id` that is already in the room. | No duplicate bubbles. |
| C10 | Homework 1 endorsement used an anonymous `X-Voter-Id` (risk R8). | When a valid Firebase token is present, `voterHash` uses the token `uid`; the anonymous id stays as the fallback. | Closes the forgery gap for signed-in users without breaking Homework 1. |
| C11 | Deployment target. | Frontend on Vercel; API on a Render web service (long-running process for the Change Stream); MongoDB Atlas replica set. | Serverless functions cannot hold a Change Stream open. |

## 3. Requirements and acceptance criteria

| ID | Requirement | Acceptance criterion | Verification method |
|---|---|---|---|
| AC-01 | Token guard | `POST /api/v2/rooms/:roomId/messages` without `Authorization: Bearer` → 401 `Missing token`; invalid token → 401 `Unauthorized`; valid → passes. | Server test with injected verifier |
| AC-02 | Message API | Unknown room → 404; empty or >500-character text → 400; valid → 201 with sender from the token; `GET` returns the 50 newest messages, oldest first. | Server test |
| AC-03 | Scoped Change Stream | An insert in a known room triggers `pusher.trigger('room-<id>', 'chat-message', payload)` exactly once; inserts in other rooms or other collections trigger nothing. | Server test on `MongoMemoryReplSet` with a fake Pusher |
| AC-04 | Stream recovery | After a stream error the broadcaster reopens with the last resume token and keeps delivering. | Server test |
| AC-05 | Leak-free hook | 20 incoming messages → `new Pusher()` called exactly once; switching rooms → one disconnect and one new connection; unmount → `unbind_all`, `unsubscribe`, `disconnect`. | Client test with mocked `pusher-js` |
| AC-06 | Dedupe and ordering | Duplicate `_id` ignored; messages keyed by `_id`. | Reducer test |
| AC-07 | Google sign-in | Modular Firebase v10+ (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `onAuthStateChanged` with cleanup). Signed-out users can read, not send. | Component test + manual check |
| AC-08 | Container-query drawer | `container-type: inline-size`; at `max-width: 600px` the room list becomes a drawer toggled by a button with `aria-expanded` and `aria-controls`. | Component test + manual resize |
| AC-09 | WCAG 2.2 AA | Targets ≥ 44×44 px, bubble `#161F30` / `#F8FAFC` (≥ 4.5:1), visible focus, `aria-live="polite"` message list; Lighthouse Accessibility ≥ 95. | Lighthouse report |
| AC-10 | One WebSocket in production | DevTools Network → WS shows exactly one Pusher socket while 20 messages arrive. | Screenshot |
| AC-11 | No secrets | `.env` files ignored; `.env.example` files list every variable without values; strict secret scan exits 1; no key in git history. | `git check-ignore`, `git grep`, `git log -S` |
| AC-12 | Deployment | Public Vercel URL works with the Render API; Firebase authorized domain set; `CLIENT_ORIGIN` restricted to the Vercel URL. | Deployed URL + screenshots |
| AC-13 | Quality gates | Client tests, lint (0/0), build; server tests all pass. | Terminal output |

## 4. Tasks

| ID | Task | Depends on | Status | Evidence |
|---|---|---|---|---|
| T1 | Plan, env examples for client and server | — | Done | Commit 1 |
| T2 | Firebase token guard, Message model, room message API | T1 | Pending | Commit 2 |
| T3 | Scoped Change Stream broadcaster with recovery | T2 | Pending | Commit 3 |
| T4 | Firebase client auth and leak-free realtime room hook | T1 | Pending | Commit 4 |
| T5 | Chat workspace UI with container-query drawer | T3, T4 | Pending | Commit 5 |
| T6 | Deploy configuration, live verification and audit | T5 | Pending | Commit 6+ |

## 5. Commit record

| Step | Hash | Message |
|---|---|---|
| 1 | pending | docs: plan homework 3 realtime chat, auth guard and deploy |

## 6. Completion criteria

- AC-01 to AC-13 each have real evidence in `VERIFICATION.md`, or `NOT RUN` with a reason.
- Every commit on `homework/3` passes its own checks.
- `AI_FAILURE_AUDIT.md` lists only reproduced defects in (A), only real session failures in (B), and everything else in (C).
- The branch is pushed with `git push -u origin homework/3`.
