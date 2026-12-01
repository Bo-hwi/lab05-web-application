# Exercise 1.2: Express 5 and Mongoose 8 Atomic Increment

## Goal and scope

Source: Lab 5 Web.pdf, page 11, Exercise 1.2.

Add the Exercise 1.2 backend to the existing Vite repository without changing the frontend's purpose. Implement an Express 5 API using Mongoose 8 and an atomic `$inc` update for reel endorsements.

The repository currently has no backend or existing Lab 4 REST API. The implementation will add a minimal `server/` directory and reuse the root npm project. Authentication, real-time messaging, frontend integration, and deployment are out of scope unless the assignment explicitly requires them.

## Requirements and acceptance criteria

| ID | Assignment requirement | Acceptance criterion | Verification method |
| --- | --- | --- | --- |
| AC-01 | Express 5 and Mongoose 8 backend | Backend dependencies use the required major versions and the server starts using a documented npm script | Inspect package files and run server |
| AC-02 | Mongoose schema correction | Reel endorsements use `{ type: Number, default: 0, min: 0 }`; no string-based `likes` field remains in the new backend schema | Schema review and validation checks |
| AC-03 | Atomic endorsement update | `PATCH /api/v2/reels/:id/endorse` uses `findByIdAndUpdate` with `$inc: { endorsements: 1 }`, `{ new: true, runValidators: true }` | Route review and automated test |
| AC-04 | Existing and missing reel behavior | Existing reel returns the updated document; unknown ID returns HTTP 404 | Automated API tests |
| AC-05 | Modern async error handling | No deprecated Mongoose callbacks or obsolete connection options are used; request errors reach Express error handling | Code review and error-path test |
| AC-06 | Secret handling | MongoDB connection URI is read from an environment variable; real credentials are not committed | Inspect `.gitignore`, `.env.example`, and staged diff |
| AC-07 | Automated verification | Tests cover the atomic update contract, success response, and missing-reel response | Run the documented test command |
| AC-08 | Existing frontend remains buildable | Existing lint and Vite build commands still pass | Run lint and build |

## Tasks

| ID | Task | Dependencies | Status | Evidence |
| --- | --- | --- | --- | --- |
| T0 | Analyze the assignment, branch, and repository | None | DONE | Branch `exercise/1-2` was created from `main`; repo has Vite/React and no existing backend |
| T1 | Create exercise documentation and commit plan | T0 | IN_PROGRESS | Three documentation files are being prepared |
| T2 | Add Express server structure and environment configuration | T1 | TODO | Server starts without exposing secrets |
| T3 | Add Mongoose Reel schema with numeric endorsements | T2 | TODO | Schema validation checks |
| T4 | Add atomic endorsement route and error handling | T3 | TODO | Route uses `$inc`; API behavior verified |
| T5 | Add and run automated backend tests | T4 | TODO | Test command output recorded in VERIFICATION.md |
| T6 | Run final checks, update evidence, commit, and push | T5 | TODO | Lint, build, tests, staged diff, and remote hash verified |

Move a task to DONE only after its evidence is recorded in VERIFICATION.md.

## Commit plan

This is a focused backend exercise. Use meaningful commits for implementation milestones; do not create artificial commits to reach a target count.

1. `docs: plan exercise 1.2 acceptance criteria and verification`
2. `chore: add Express and Mongoose backend setup`
3. `feat: add Reel schema with numeric endorsements`
4. `feat: add atomic endorsement endpoint`
5. `test: cover atomic endorsement API behavior`
6. `docs: record exercise 1.2 verification and audit`

Adjust the plan to match the actual changes. Update relevant documentation with each milestone.

## Completion criteria

- AC-01 through AC-08 have evidence in VERIFICATION.md.
- The endpoint increments endorsements atomically and returns the updated Reel.
- A missing Reel returns HTTP 404.
- No secrets, deprecated callbacks, or obsolete connection options are committed.
- Automated tests, lint, and build results are recorded.
- The branch is pushed and local HEAD matches remote `exercise/1-2`.
- The exercise branch is not merged into `main`.