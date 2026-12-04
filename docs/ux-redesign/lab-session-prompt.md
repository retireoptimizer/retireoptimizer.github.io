# UX redesign — lab session prompt

Paste the block below to resume.

```
Resume the FireOpt UX redesign (branch optimizer-v2). Read docs/ux-redesign/README.md first, then src/lab/.

Where we are:
- Round 1 (docs/ux-redesign/round1/: report + two mock prototypes) was rejected: bland, and it dropped most real functionality. The only piece kept is the single plan-status chip.
- Round 2 is the in-repo lab at #/lab (lazy route in src/App.tsx), wired to the real usePlanStore and engine. The Inputs screen is built at full complexity: Household cards → "Money in and out" timeline (bars per income/expense stream, pins for one-time events, age markers) → Accounts tiles (inline balance edit) → Assumptions, plus a right-hand inspector that holds every field of the selected item and lists plan checks. src/lab/coverage.ts maps every /inputs field to its new home.
- Visual direction chosen: TERMINAL (dense, IBM Plex Sans + Plex Mono numerals, amber accent, dark first; light variant exists). Swiss and Soft are still switchable but no longer the target.

Next, in order (confirm with me before starting each):
1. Polish the Inputs screen in Terminal. I think there is still more to do. Start by asking me what feels off, then review the screen yourself with the stress plan loaded (docs/ux-redesign/stress-plan.js, paste into the console on #/lab). Candidates:
   - attach plan checks to the items they're about
   - a denser, keyboard-first row list as an alternative to the timeline
   - drag the end of a bar to change its ages
   - restyle the embedded TIPS ladder editor
   - empty and first-run states
   - phone layout
2. Build the Strategy screen the same way: goal, optimizer settings (conversions, pay tax from brokerage, the 59½ rule, legacy target), manual draw order and blend windows, optimize → review (current vs proposed) → apply. Inventory StrategyChooser, StrategyCustomizeSheet, CustomBlendPanel, ConversionPills/ConversionDetail and OptimizerRationaleModal first.
3. Then Results (Dashboard, Projections, Taxes, Monte Carlo) at full complexity.

Rules:
- Design from the full feature inventory up. Stress-test with the rich plan.
- The lab writes to the real saved plan. Follow the optional-fields / absent-as-default conventions so optimizer keys don't move.
- Run `pnpm test:fast` and `pnpm exec tsc -b --force` before committing. Run eslint on src/lab.
- Only commit when I ask.
```
