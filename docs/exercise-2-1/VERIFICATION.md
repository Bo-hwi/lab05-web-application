# Verification: Exercise 2.1

## Environment

| Item | Value or source | Evidence status |
| --- | --- | --- |
| Operating system | Windows and PowerShell | Observed |
| Node.js | v26.12.1, from previous project terminal output | Observed |
| npm | Version not recorded | NOT_VERIFIED |
| React | Version declared in the repository package manifest; verify on this branch | NOT_VERIFIED |
| Vite | Version declared in the repository package manifest; verify on this branch | NOT_VERIFIED |
| Exercise branch | `exercise/2-1` | Observed |
| Base branch | `main` | Branch was created from the main starter commit |
| Pusher and Firebase | Not yet installed or configured | NOT_RUN |

## Verification matrix

| ID | Acceptance criteria | Command or action | Actual result | Status |
| --- | --- | --- | --- | --- |
| V-01 | AC-01, AC-02, AC-03 | Review room subscription lifecycle and verify cleanup | Not run | NOT_RUN |
| V-02 | AC-04 | Search source and staged diff for hardcoded credentials | Not run | NOT_RUN |
| V-03 | AC-05 | Review Firebase imports and initialization | Not run | NOT_RUN |
| V-04 | AC-06, AC-07 | Inspect the demo in a browser, use keyboard, and check a narrow viewport | Not run | NOT_RUN |
| V-05 | AC-08 | Run lint, automated tests if added, and production build | Not run | NOT_RUN |
| V-06 | Git completion | Review staged diff, commit, push, compare local and remote hashes | Not performed | NOT_RUN |

## Test-driven development record

- RED: No RED evidence recorded.
- GREEN: No GREEN evidence recorded.
- Do not claim test results until the corresponding command or manual check has actually run.

## Current limitations

Exercise 2.1 implementation and verification have not started. The repository branch currently points to the main starter. Pusher and Firebase credentials or project configuration have not been provided.


## Dependency verification update

| Check | Command | Observed result | Status |
| --- | --- | --- | --- |
| Firebase and Pusher installation | `npm ls firebase pusher-js` | Firebase 13.4.0 and pusher-js 8.6.0 installed | PASS |
| gRPC dependency version | `npm ls @grpc/grpc-js` | `@grpc/grpc-js@1.14.7` installed under Firebase Firestore | PASS |
| Dependency security audit | `npm audit` | Found 0 vulnerabilities | PASS |

`npm install` reported that install scripts for `@firebase/util` and `protobufjs` are not yet approved. They were not approved during this check.


Dependency installation and baseline checks are now complete. `npm audit` found 0 vulnerabilities, `npm run lint` completed successfully, and `npm run build` completed successfully. These checks do not verify Exercise 2.1 functionality, which has not been implemented yet.


## Firebase configuration verification

| Check | Command or action | Actual result | Status |
| --- | --- | --- | --- |
| Environment example | Reviewed `.env.example` | Contains placeholder Firebase and Pusher values only | PASS |
| Local environment protection | `git check-ignore -v .env.local` | `.env.local` is ignored by `.gitignore` rule `.env.*` | PASS |
| Firebase modular configuration | Reviewed `src/lib/firebase.js` | Uses modular `initializeApp`, `getApps`, `getApp`, `getAuth`, and `GoogleAuthProvider`; reads values from `import.meta.env` | PASS |
| Lint after Firebase configuration | `npm run lint` | Completed without reported errors | PASS |
| Production build after Firebase configuration | `npm run build` | Vite 8.4.0 build completed successfully | PASS |
| Live Firebase sign-in | Browser sign-in with a configured Firebase project | Not performed; no live project configuration or sign-in UI verified | NOT_RUN |

The lint and build checks verify code quality and bundling. They do not prove that Firebase authentication works against a live project.