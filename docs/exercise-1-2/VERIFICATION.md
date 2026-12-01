# Verification: Exercise 1.2

## Environment

| Item | Value or source | Evidence status |
| --- | --- | --- |
| Operating system | Windows and PowerShell, based on terminal output | Observed |
| Node.js | v26.12.1, from prior project terminal output | Observed |
| npm | Version not recorded | NOT_VERIFIED |
| React | `^19.3.1` declared in the main project package | Observed |
| Vite | `^8.4.0` declared in the main project package | Observed |
| Express | Not installed at planning time | NOT_RUN |
| Mongoose | Not installed at planning time | NOT_RUN |
| Base commit | `main`, currently based on `0edb668` | Observed |
| Exercise branch | `exercise/1-2` | Created locally; initial push pending |

## Verification matrix

| ID | Acceptance criteria | Command or action | Actual result | Status |
| --- | --- | --- | --- | --- |
| V-01 | AC-01 | Inspect Express and Mongoose versions; start the API | Not run | NOT_RUN |
| V-02 | AC-02 | Inspect Reel schema and test defaults/minimum validation | Not run | NOT_RUN |
| V-03 | AC-03 | Review route and test the `$inc` update contract | Not run | NOT_RUN |
| V-04 | AC-04 | Test successful update and unknown Reel ID | Not run | NOT_RUN |
| V-05 | AC-05 | Review async error handling and test error responses | Not run | NOT_RUN |
| V-06 | AC-06 | Inspect environment handling and staged diff | Not run | NOT_RUN |
| V-07 | AC-07 | Run automated backend tests | Not run | NOT_RUN |
| V-08 | AC-08 | Run lint and production build | Not run | NOT_RUN |
| V-09 | Git completion | Review staged diff, commit, push, compare local and remote hashes | Not performed | NOT_RUN |

## Test-driven development record

- RED: No RED evidence recorded.
- GREEN: No GREEN evidence recorded.
- Record RED only if a test is run and fails before implementation. Do not claim RED evidence retroactively.
- Build and lint do not prove the API or database behavior.

## Current limitations

The repository had no backend when this exercise began. Express setup, MongoDB connection, API behavior, automated tests, lint/build after backend changes, commit, and push remain unverified.

## Dependency verification

| Check | Command | Observed result | Status |
| --- | --- | --- | --- |
| Express and Mongoose versions | `npm ls express mongoose` | Express 5.3.0; Mongoose 8.24.11 | PASS |
| Dependency security audit | `npm audit` | Found 0 vulnerabilities | PASS |

This audit covers the installed dependency tree represented by the current lockfile. It does not verify application behavior.