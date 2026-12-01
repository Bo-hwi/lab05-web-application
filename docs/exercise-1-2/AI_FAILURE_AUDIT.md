# AI Failure Audit: Exercise 1.2

## Observed AI failures

No AI failures recorded.

Record an entry only when AI-generated guidance or code actually fails and there is observable evidence. Do not invent failures.

| ID | Task | Incorrect suggestion or behavior | Observed evidence | Root cause | Impact | Fix | Retest | Prevention |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| None | | | | | | | | |

## Anticipated risks, not observed failures

| Risk | Control |
| --- | --- |
| Using read-modify-write for endorsements | Verify that the route uses MongoDB `$inc` through `findByIdAndUpdate` |
| Committing a MongoDB URI or credential | Keep `.env` ignored and commit only a placeholder `.env.example` |
| Using deprecated Mongoose callbacks or connection options | Review the implementation against the installed Mongoose 8 API |
| Relying on a live external database for every automated test | Keep route-contract tests deterministic and record any database-dependent checks separately |

## Update rule

Record an AI failure only after observing it. Include the task ID, evidence, cause, impact, correction, and retest result. Keep anticipated risks separate from observed failures.