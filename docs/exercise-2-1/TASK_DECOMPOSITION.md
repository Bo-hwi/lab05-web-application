# Exercise 2.1: Real-Time Frontend, WebSocket Cleanup, and Firebase v10+

## Goal and scope

Source: Lab 5 Web.pdf, page 13.

Build the Exercise 2.1 real-time frontend foundations: subscribe to a Pusher room, clean up the subscription when the room changes or the component unmounts, move browser configuration to Vite environment variables, and use Firebase v10+ modular authentication APIs.

The repository starts from the Vite React template and does not contain the Lab 4 messaging frontend. Implement a minimal demonstration interface and hook. Do not add a backend, real-time message persistence, or deployment unless required by the assignment.

## Requirements and acceptance criteria

| ID | Assignment requirement | Acceptance criterion | Verification method |
| --- | --- | --- | --- |
| AC-01 | Pusher room subscription | A real-time hook subscribes to the selected room and receives the configured message event | Code review and browser or test verification |
| AC-02 | WebSocket cleanup | The hook unbinds the event, unsubscribes from the room, and disconnects its Pusher client during cleanup | Code review and cleanup verification |
| AC-03 | Stable effect lifecycle | Room changes control subscription lifecycle; incoming messages do not recreate the connection | Code review and room/message interaction check |
| AC-04 | Client configuration | Browser config is read from `import.meta.env`; no live credentials are hardcoded or committed | Search source and review staged diff |
| AC-05 | Firebase v10+ modular auth | Firebase is initialized with modular imports such as `initializeApp`, `getAuth`, and `GoogleAuthProvider` or `signInWithPopup` where used | Code review and lint |
| AC-06 | Usable demonstration UI | The page exposes a room selection or equivalent control and displays received messages or connection state | Browser check |
| AC-07 | Responsive and accessible controls | Controls use semantic HTML, keyboard operation, and a narrow viewport layout | Manual keyboard and responsive checks |
| AC-08 | Project checks | Lint, automated tests if added, and production build pass | Run and record each check |

## Tasks

| ID | Task | Dependencies | Status | Evidence |
| --- | --- | --- | --- | --- |
| T0 | Confirm branch and repository baseline | None | DONE | Branch `exercise/2-1` tracks `origin/exercise/2-1`; working tree was clean |
| T1 | Create exercise docs and commit plan | T0 | IN_PROGRESS | Three documentation files pending initial commit |
| T2 | Add Pusher and Firebase dependencies and environment example | T1 | TODO | Dependency inspection and secret review |
| T3 | Add modular Firebase configuration | T2 | TODO | Code review and lint |
| T4 | Add real-time room hook with complete teardown | T2 | TODO | Room change and cleanup verification |
| T5 | Add a minimal responsive demonstration UI | T3, T4 | TODO | Browser and keyboard checks |
| T6 | Run final checks, update evidence, commit, and push | T5 | TODO | Lint, tests if added, build, staged diff, and remote hash |

Move tasks to DONE only after recording evidence in VERIFICATION.md.

## Commit plan

Use meaningful commits for implementation milestones. Do not create artificial commits to reach a target count.

1. `docs: plan exercise 2.1 acceptance criteria and verification`
2. `chore: add Pusher and Firebase client dependencies`
3. `feat: configure modular Firebase authentication`
4. `feat: add leak-free Pusher room hook`
5. `feat: add real-time room demonstration UI`
6. `docs: record exercise 2.1 verification and audit`

Adjust the plan to match actual work and verification.

## Completion criteria

- AC-01 through AC-08 have evidence or an explicit NOT_RUN status.
- Pusher subscription cleanup handles room changes and unmount.
- No real credentials are committed.
- Firebase uses modular v10+ APIs.
- Lint, build, and browser checks are recorded.
- Branch `exercise/2-1` is pushed and local HEAD matches its remote branch.
- The exercise branch is not merged into `main`.

# Exercise 2.1: Real-Time Frontend, WebSocket Cleanup, and Firebase v10+

## Goal and scope

Source: Lab 5 Web.pdf, page 13.

Build the Exercise 2.1 real-time frontend foundations: subscribe to a Pusher room, clean up the subscription when the room changes or the component unmounts, move browser configuration to Vite environment variables, and use Firebase v10+ modular authentication APIs.

The repository starts from the Vite React template and does not contain the Lab 4 messaging frontend. Implement a minimal demonstration interface and hook. Do not add a backend, real-time message persistence, or deployment unless required by the assignment.

## Requirements and acceptance criteria

| ID | Assignment requirement | Acceptance criterion | Verification method |
| --- | --- | --- | --- |
| AC-01 | Pusher room subscription | A real-time hook subscribes to the selected room and receives the configured message event | Code review and browser or test verification |
| AC-02 | WebSocket cleanup | The hook unbinds the event, unsubscribes from the room, and disconnects its Pusher client during cleanup | Code review and cleanup verification |
| AC-03 | Stable effect lifecycle | Room changes control subscription lifecycle; incoming messages do not recreate the connection | Code review and room/message interaction check |
| AC-04 | Client configuration | Browser config is read from `import.meta.env`; no live credentials are hardcoded or committed | Search source and review staged diff |
| AC-05 | Firebase v10+ modular auth | Firebase is initialized with modular imports such as `initializeApp`, `getAuth`, and `GoogleAuthProvider` or `signInWithPopup` where used | Code review and lint |
| AC-06 | Usable demonstration UI | The page exposes a room selection or equivalent control and displays received messages or connection state | Browser check |
| AC-07 | Responsive and accessible controls | Controls use semantic HTML, keyboard operation, and a narrow viewport layout | Manual keyboard and responsive checks |
| AC-08 | Project checks | Lint, automated tests if added, and production build pass | Run and record each check |

## Tasks

| ID | Task | Dependencies | Status | Evidence |
| --- | --- | --- | --- | --- |
| T0 | Confirm branch and repository baseline | None | DONE | Branch `exercise/2-1` tracks `origin/exercise/2-1`; working tree was clean at the start |
| T1 | Create exercise docs and commit plan | T0 | DONE | Exercise documentation committed on `exercise/2-1` |
| T2 | Add Pusher and Firebase dependencies and environment example | T1 | DONE | `firebase@13.4.0`, `pusher-js@8.6.0`; `.env.example` uses placeholders; `.env.local` is ignored; `npm audit` found 0 vulnerabilities |
| T3 | Add modular Firebase configuration | T2 | DONE | `src/lib/firebase.js` uses modular Firebase imports and Vite environment variables; lint and build passed |
| T4 | Add real-time room hook with complete teardown | T2 | TODO | Pending Pusher room subscription, event handling, room-change cleanup, and unmount cleanup |
| T5 | Add a minimal responsive demonstration UI | T3, T4 | TODO | Pending room controls, message or connection-state display, browser, keyboard, and responsive checks |
| T6 | Run final checks, update evidence, commit, and push | T5 | TODO | Pending final lint, tests if added, build, staged diff, and remote hash verification |

Move tasks to DONE only after recording evidence in VERIFICATION.md. A successful build does not prove Firebase sign-in or Pusher messaging works.

## Commit plan

Use meaningful commits for implementation milestones. Do not create artificial commits to reach a target count.

1. `docs: plan exercise 2.1 acceptance criteria and verification` (completed)
2. `chore: add Pusher and Firebase client dependencies` (completed)
3. `feat: configure modular Firebase authentication` (current milestone)
4. `feat: add leak-free Pusher room hook`
5. `feat: add real-time room demonstration UI`
6. `docs: record exercise 2.1 verification and audit`

Adjust the plan to match actual work and verification.

## Completion criteria

- AC-01 through AC-08 have evidence or an explicit NOT_RUN status.
- Pusher subscription cleanup handles room changes and unmount.
- No real credentials are committed.
- Firebase uses modular v10+ APIs.
- Lint, build, and browser checks are recorded.
- Branch `exercise/2-1` is pushed and local HEAD matches its remote branch.
- The exercise branch is not merged into `main`.