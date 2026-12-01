# AI Failure Audit: Exercise 2.1

## Observed AI failures

No AI failures recorded.

Record an entry only when AI-generated guidance or code actually fails and there is observable evidence. Do not invent failures.

| ID | Task | Incorrect suggestion or behavior | Observed evidence | Root cause | Impact | Fix | Retest | Prevention |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| None | | | | | | | | |

## Anticipated risks, not observed failures

| Risk | Control |
| --- | --- |
| Reconnecting on every incoming message | Keep message state out of the effect dependency list and verify lifecycle behavior |
| Leaving a room subscription or socket active | Unbind events, unsubscribe, and disconnect during cleanup |
| Committing credentials | Use environment variables and review the staged diff |
| Mixing Firebase v8 namespace imports with modular APIs | Use Firebase v10+ modular imports consistently |
| Claiming live-service behavior without credentials | Record unavailable Pusher or Firebase integration as NOT_RUN |

## Update rule

Record an AI failure only after observing it. Include the task ID, evidence, cause, impact, correction, and retest result. Keep anticipated risks separate from observed failures.