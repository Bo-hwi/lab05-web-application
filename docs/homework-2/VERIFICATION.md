# Homework 2 — Verification

Rule: every "Actual result" cell holds output that was really produced and pasted from the terminal or browser. Anything not executed is marked `NOT RUN` with its reason.

## Environment

| Item | Value |
|---|---|
| OS / shell | Windows, PowerShell |
| Node.js / npm | `v26.12.1` / `11.20.0` (recorded in Homework 1) |
| Chrome version (`chrome://version`) | NOT RUN |
| WebMCP enabled in Chrome | NOT RUN |
| Model Context Tool Inspector extension | NOT RUN |

## Platform facts used for the decisions (checked 2026-12-11)

| Fact | Source |
|---|---|
| `navigator.modelContext` deprecated in Chrome 150, removed in Chrome 152; use `document.modelContext` | Chrome "WebMCP API updates" |
| `registerTool()` accepts an `AbortSignal` option from Chrome 148; `unregisterTool()` removed in Chrome 148 | Chrome "WebMCP API updates" |
| `registerTool()` returns a Promise from Chrome 151 | Chrome "WebMCP API updates" |
| `execute(inputObject, { signal })` from Chrome 153 | Chrome "WebMCP API updates" |
| `ToolAnnotations.untrustedContentHint` from Chrome 149, `consequentialHint` from Chrome 154 | Chrome "WebMCP API updates" |
| `requestUserInteraction` and a `client` argument are not described in the update log | Chrome "WebMCP API updates" |

## Automated checks

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Slide package exists? | `npm view @webmcp/runtime` | NOT RUN | C1 |
| Server tests | `npm --prefix server test -- --test-reporter=tap` | NOT RUN | AC-01 to AC-04 |
| Client tests | `npm test` | NOT RUN | AC-05 to AC-11, AC-13 |
| Lint | `npm run lint` | NOT RUN | AC-14 |
| Build | `npm run build` | NOT RUN | AC-14 |
| Secret scan | `git grep -nE "AIza[0-9A-Za-z_-]{35}\|-----BEGIN [A-Z ]*PRIVATE KEY\|mongodb\+srv://[^<[:space:]]+:[^@[:space:]]+@"` (expect exit 1) | NOT RUN | — |

## Manual checks

| Check | Command / action | Actual result (pasted) | AC |
|---|---|---|---|
| Discovery files served | `Invoke-WebRequest http://localhost:5173/llms.txt` and `/robots.txt` | NOT RUN | AC-12 |
| Consent dialog, keyboard only | Tab, Escape, Enter on the dialog | NOT RUN | AC-10 |
| Live agent run | Model Context Tool Inspector → call each tool | NOT RUN | AC-15 |
| Lighthouse Accessibility | DevTools → Lighthouse | NOT RUN | AC-10 |

## Audit reproductions (red evidence)

| Defect | Injected change | Red output (pasted) | Reverted with | Green output after revert |
|---|---|---|---|---|
| — | NOT RUN | — | — | — |

## Not run

| Check | Reason |
|---|---|
| (filled at T6) | |
