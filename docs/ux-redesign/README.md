# UX redesign

## Round 1 (rejected): `round1/`
Open the files in a browser.

- `index.html`: UX review. Findings with file:line refs, principles, option comparison, quick wins, sequence. The quick wins and the stale-banner goal bug have since shipped (commits bafab10, 6755219).
- `proto-a.html` (Refresh) and `proto-b.html` (Workspace): mock prototypes with illustrative numbers.

The verdict was that both looked bland and dropped most real functionality. The only piece kept is the one plan-status chip shown on every page.

## Round 2 (current): `src/lab/`, route `#/lab`
Wired to the real store (`usePlanStore`) and engine. Edits change the real saved plan.

| File | Role |
|---|---|
| `LabApp.tsx` | Shell: areas nav, status chip, look/theme switch, section rail, inspector host |
| `Sections.tsx` | Household (people, state, ACA tile), Accounts (tiles per person, TIPS), Assumptions |
| `Timeline.tsx` | Money in and out: income and expense bars, one-time pins, age markers, template add menus |
| `Inspector.tsx` | Every field of the selected item; plan checks when nothing is selected; field map |
| `ui.tsx` | Primitives (Field, Money, Pct, Int, Select, Seg, Check, Group, Panel, Growth/End controls) |
| `model.ts` | Selection type, age frame, labels and colours, `usePlanChecks` |
| `coverage.ts` | Checklist: every /inputs field and where it now lives |
| `lab.css` | Tokens for three looks × light/dark, scoped under `.lx` |

The chosen look is **Terminal** (the default). Swiss and Soft stay switchable for comparison.

To test with every feature in use, paste `stress-plan.js` into the console on `#/lab`. It overwrites the saved plan in that browser.

Resume with `lab-session-prompt.md`.
