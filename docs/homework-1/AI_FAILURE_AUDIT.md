# Homework 1 — AI Failure Audit

Slides 18 and 29 require every broken AI-generated snippet to be logged with its failure prompt, root cause and the exact corrected code contract. This audit separates three things:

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
| B1 | T1 | Planning prompt for the AI assistant, written from notes before the slide PDF was attached | The first draft of this plan cited the `useMemo` syntax defect as "slide 22" and Express 5 async as "slides 14/24/33"; described the slide 25 route as ignoring E11000 although slide 30 specifies E11000 → 409; and gave "slide install commands" as the source of risk R1 although no slide contains an install command. | PDF page 22 is labelled "SLIDE 23"; Express 5 async appears on slides 25 and 33; slide 30 step 3 specifies HTTP 409 on code 11000; the PDF text contains no `npm install` command. The draft was caught before commit. | Claims transcribed from a second-hand summary without the source; printed slide labels on PDF pages 22–33 are one higher than the page numbers. | Wrong citations in graded documents, a spec conflict (C5) that misrepresented the slides, and a risk attributed to a non-existent slide. | Re-derived every citation from the PDF; rewrote C1 (bare `$inc` route is not idempotent) and C5 (Express 5 rejection forwarding plus E11000 → 409 on the signature insert only); corrected the source of R1. | Each citation in `TASK_DECOMPOSITION.md` and in this file checked against PDF pages 9–33. | Cite the printed slide label together with the PDF page; verify every slide claim against the PDF before writing it. |
| B2 | T1 | Assistant's Step 1 instructions after stashing exercise 2-2 | Listed five files as "unchanged from the previous revision" without restating their content, although none of them had been created on this branch. | `git status --short -uall` listed only `docs/homework-1/AI_FAILURE_AUDIT.md` and `docs/homework-1/VERIFICATION.md` (2 of 7 expected files). | The assistant assumed an earlier draft had been saved to disk and broke the rule to always give full file content. | Step 1 would have been committed without the decomposition, project rules, root index files and env example. | All seven files restated in full. | Re-run `git status --short -uall`; expect 7 files before committing. | Every step restates every file it touches in full (`project-rules.md` section 10). |
| B3 | T1 | Assistant's expected output for `git check-ignore -v .env.example` | Stated that a non-ignored path produces no output. | Actual output: `.gitignore:18:!.env.example	.env.example`. | With `-v`, `git check-ignore` also prints paths matched by a negated (`!`) pattern; such a match means the path is NOT ignored. | A correct result looked like a failure; the opposite misreading could hide a real leak. | Read a leading `!` in the matched pattern as "not ignored"; confirm with `git check-ignore -q .env.example` and `$LASTEXITCODE`. | `$LASTEXITCODE` returned `1` (not ignored), recorded in `VERIFICATION.md`. | State expected output only after checking the command's documented behaviour. |
| B4 | T1 | Assistant's "open with `code <file>` and paste" instructions for many similar files | Instructions relied on the student pasting several near-identical Markdown blocks into the right editor tabs, with no check of file content before commit. | Inspection of the working folder before commit: `docs/homework-1/TASK_DECOMPOSITION.md` held the 8-line root index instead of the decomposition; `docs/homework-1/AI_FAILURE_AUDIT.md` held only the text `AI_FAILURE_AUDIT.md` (19 bytes); `docs/homework-1/VERIFICATION.md` was the superseded version; the two root index files did not exist. | Copy-paste workflow across many files with only a file-count check (`git status`), which cannot detect wrong content. | Step 1 would have been committed with the decomposition and audit missing. | The assistant wrote the five affected files directly into the working folder; content verified by first-line and line-count checks. | First line and line count of each file checked before commit. | Verify file content (first heading and line count), not only file names, before every commit. |

## (C) Anticipated risks, not observed failures

| ID | Risk | Source | Planned reproduction or mitigation | Task |
|---|---|---|---|---|
| R1 | `npm install mongoose` without a version installs Mongoose 9, not the lab's Mongoose 8. | AI-generated install commands (no slide shows one); `npm view mongoose version` returned `9.13.4` on 2026-12-11 | Always install `mongoose@8`; confirm with `npm ls mongoose` in `server/`. Moves to (B) if an assistant suggests an unpinned install. | T3 |
| R2 | The unique index on `{ reelId, voterHash }` is not built when the first requests arrive, letting duplicate signatures through. | Slide 30 lifecycle has no index readiness step | Remove `await AppealSignature.init()`, run the same-voter parallel test, revert. | T4 |
| R3 | Read-modify-write (`findById` → `+= 1` → `save()`) loses updates under concurrency. | Forbidden by slide 25; common AI output for counters | Swap `$inc` for read-modify-write, run the 20-voter parallel test, revert. | T4 |
| R4 | Slide 23 `useMemo(` calls are missing their closing `);`. | Slide 23 (p. 22) | Paste verbatim into a scratch component, run `npm run build`, revert. | T5 |
| R5 | `req.user.uid` is undefined without auth, so the slide 30 handler throws. | Slide 30 | Run the slide expression without auth in a test, observe the TypeError, revert. | T4 |
| R6 | `calcZoneDelta` is called but never defined. | Slide 30 | Paste the slide HUD, run `npm run lint`, observe `no-undef`, revert. | T5 |
| R7 | The signature insert and `$inc` are not transactional; a failure between them leaves a signature without a count. | Slide 30 lifecycle | Mitigated by a compensation delete; residual risk if the process crashes between the two writes. | T4 |
| R8 | `X-Voter-Id` is client-generated and can be forged to endorse repeatedly. | Decision C2 | Accepted for Homework 1; replaced by the verified Firebase `uid` in Homework 3. | T4 |
| R9 | After an autoplay rejection the slide 24 handler mutes but never retries `play()`, leaving the reel paused. | Slide 24 (p. 23) | Component test with a `play()` mock that rejects once: assert a second `play()` call; run against the slide version, revert. | T5 |
| R10 | The slide 25 endorse route used verbatim lets the same voter endorse repeatedly (no 409). | Slide 25 (p. 24) | Run the "same voter twice → 409" test against the slide 25 route, observe 200 twice, revert. | T4 |
| R11 | Unsourced figures from the slides (for example the slide 12 viewership drop) leak into the UI as facts about real people. | Slide 12 (p. 12) | Excluded; the timeline accepts only events with a press source URL. | T5 |
