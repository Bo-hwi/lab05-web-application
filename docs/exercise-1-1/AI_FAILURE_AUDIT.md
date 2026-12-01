# AI Failure Audit: Exercise 1.1

## Observed AI failures

| ID | Task | Incorrect suggestion or behavior | Observed evidence | Root cause | Impact | Fix | Retest | Prevention |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI-001 | T4 | Recommended the MDN flower sample video without confirming it had audible audio. | User reported that the video played without sound. After changing the source, the user confirmed the video was audible. | The media source was suggested without verifying its audio track. | Audio control appeared to work, but the initial sample did not provide audible sound in the user's check. | Changed the sample video source to the W3C Sintel trailer. | User confirmed sound was audible. | Verify sample media audio before recommending it for an audio-control exercise. |
| AI-002 | T5 | Recommended running `node --test tests/appReducer.test.js` on `exercise/1-1`. | Node reported `Could not find 'tests/appReducer.test.js'`. | The guidance overlooked that this branch was created from `main` and does not contain the reducer test from Exercise 0.1. | Wasted a verification attempt; no application test ran or failed. | Marked the command NOT_RUN and clarified that it does not apply to this branch. | No retest needed for the missing test; lint and build passed separately. | Check which test files exist on the current branch before recommending a test command. |
| AI-003 | T1 | Earlier file-placement guidance resulted in ReelCard JSX being placed in the data module. | Vite reported `Unexpected JSX expression` in `src/data/reels.js`. | The distinction between the data fixture and the JSX component was not sufficiently clear in the guidance. | The production build failed until the JSX was moved to the component file. | Kept reel data in `src/data/reels.js` and the JSX component in `src/components/ReelCard.jsx`. | A later production build passed and transformed 19 modules. | State the target path clearly for each complete file and keep JSX in component files. |

## Anticipated risks, not observed failures

| Risk | Control |
| --- | --- |
| Calling `play()` without handling its rejected promise | Catch the returned promise and record browser behavior |
| Leaving a video playing after it scrolls out of view | Pause it when it no longer meets the observer threshold |
| Forgetting observer cleanup | Disconnect the observer in the effect cleanup |
| Adding deprecated ticker or MUI packages | Use CSS keyframes and native HTML controls |
| Making controls inaccessible by keyboard | Use native buttons and verify keyboard operation |

## Update rule

Record an AI failure only when there is observable evidence. Include the task ID, evidence, cause, impact, correction, and retest result. Do not record ordinary risks as observed failures.

## Automated test follow-up

The earlier AI guidance error recommending the missing reducer test remains recorded above. A separate ReelCard test suite was added and passed with Vitest. No new AI failure was observed during this test setup.