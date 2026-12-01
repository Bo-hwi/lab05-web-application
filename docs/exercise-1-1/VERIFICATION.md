# Verification: Exercise 1.1

## Environment

| Item | Value or source | Evidence status |
| --- | --- | --- |
| Operating system | Windows and PowerShell, based on student terminal output | Observed |
| Node.js | v26.12.1, based on previous terminal output | Observed |
| npm | Version not recorded | NOT_VERIFIED |
| React | `^19.3.1` declared in package.json; installed version not checked | Partially verified |
| Vite | v8.4.0 observed in build output | Observed |
| Base commit | `0edb668` Vite starter on `main` | Branch created from this commit |
| Exercise branch | `exercise/1-1` | Observed |

## Verification matrix

| ID | Acceptance criteria | Command or action | Actual result | Status |
| --- | --- | --- | --- | --- |
| V-01 | AC-01, AC-02 | Review viewport and video CSS; inspect in browser | User reported the layout and reel presentation checks passed; user previously confirmed smooth scrolling. | PASS |
| V-02 | AC-03, AC-04 | Scroll between reels and inspect video states in browser Console | Before scroll, video 0 was playing. After scroll, video 0 was paused and video 1 was playing. | PASS |
| V-03 | AC-05 | Review observer cleanup and unsupported-browser handling | User reported the exercise checks passed. | PASS |
| V-04 | AC-06, AC-08 | Review package manifest and marquee CSS | User reported the exercise checks passed. | PASS |
| V-05 | AC-07, AC-09 | Operate controls by keyboard and inspect narrow layout | User reported the keyboard and responsive checks passed. Audio control also worked and the video was audible. | PASS |
| V-06 | Lint | `npm run lint` | ESLint completed with exit code 0. | PASS |
| V-07 | Build | `npm run build` | Vite v8.4.0 transformed 19 modules and completed the production build. | PASS |
| V-08 | Whitespace check | `git diff --check` | Command returned without reporting whitespace errors. | PASS |
| V-09 | Automated test attempt | `node --test tests/appReducer.test.js` | Node reported that the file could not be found. No tests ran. This reducer test file is not available on this exercise branch. | NOT_RUN |
| V-10 | Git completion | Review staged diff, commit, push branch, compare local and remote hashes | Not completed or reported yet. | NOT_RUN |

A mistyped `npm run linit` was attempted and did not execute lint. The correct `npm run lint` command was run afterward and passed.

## Test-driven development record

- RED: No RED evidence recorded.
- GREEN: No exercise-specific automated test evidence recorded.
- The attempted reducer test did not run because its file was absent on this branch.
- Lint and build results do not prove video playback, observer behavior, or keyboard accessibility.

## Current limitations

The user reported that the manual exercise checks passed. Lint, build, and whitespace checks passed. The automated test command did not run because its target file is absent from this branch. Commit, push, and remote hash comparison remain.

## Automated test follow-up (2026-12-01)

| ID | Scope | Command | Actual result | Status |
| --- | --- | --- | --- | --- |
| V-13 | ReelCard observer and audio behavior | `npm test` | Vitest v5.1.2 ran 1 test file. All 3 tests passed, 0 failed. Tests cover the 0.75 visibility threshold, play/pause behavior, observer cleanup on unmount, and audio mute toggling. | PASS |
| V-14 | Lint after adding test tooling | `npm run lint` | User reported exit code 0. | PASS |
| V-15 | Build after adding test tooling | `npm run build` | Vite v8.4.0 transformed 19 modules and completed with exit code 0. | PASS |

No RED evidence was observed. The tests passed on the first recorded run, so record the run as GREEN without claiming TDD RED evidence.

The earlier `node --test tests/appReducer.test.js` attempt remains NOT_RUN because that file is absent on this branch. It is separate from the ReelCard tests above. The Vitest tests use a mocked IntersectionObserver and mocked media methods; they do not replace the manual browser checks for actual audio output.