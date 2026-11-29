# UAT scenario pack (redesign-plan §9.2, P6.3)

One importable plan per persona, in the app's export format (header **Import** loads it). Every file is a scorecard
corpus scenario (`src/engine/__scorecard__/scenarios.ts`) saved with **Optimize for me** active and the first goal
selected; one (U7) has a minimal edit, noted below. Ages are those of the 2026 calendar (dates of birth are fixed, like
the corpus); from 2027 everyone is a year older.

Files are generated, never hand-edited: personas live in `src/engine/__scorecard__/uatPack.ts`, and
`UPDATE_UAT=1 pnpm vitest run src/engine/__scorecard__/uatPack.test.ts` rewrites them. The fast-tier test checks that the
directory holds exactly these files, that each matches the generator, imports through `importPlanFromJSON`, and gives the
optimizer the same input as its corpus scenario (`optimizerKey`), so Node scorecard numbers for that scenario apply.

## How to run a persona

1. RC build: `VITE_RELEASE_CANDIDATE=1 pnpm exec vite build`, then serve `dist/` (`fireopt-preview`, port 4173).
2. Import the file (header Import). Open `/inputs` → Optimization Goal; pick the goal.
3. Compare panel (end of Optimization Goal): **Run v1 and v2**. Record headline, Δ, runtime; **Verify** if in doubt.
4. **Apply v2** and inspect Dashboard / Taxes / Projections for the checklist line.
5. Fill the persona's rows in [signoff.md](signoff.md).

## Personas

Goals: ME = Max End Balance, MS = Max Sustainable Spending, ER = Earliest Retire. Goals follow `goalsFor` (ER only when
person A has not retired yet), plus any the checklist asks for.

| # | File | Persona | Corpus scenario | Edit | Goals | Checklist (good answer) |
|---|---|---|---|---|---|---|
| U1 | [U1.json](U1.json) | Your plan (zero-return single) | `Z65` | — | ME MS ER | Earliest Retire ≥ $598K at the solved age; year at 58 fills the 12% room with a conversion, no pre-tax draw |
| U2 | [U2.json](U2.json) | Early retiree, ACA gap | `M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned` | — | ME MS ER | Pre-65 MAGI kept under 400% FPL where it pays; no conversion that loses the subsidy |
| U3 | [U3.json](U3.json) | Large pre-tax, RMD at 75 | `F-owned` | — | ME MS ER | Conversions fill 22/24% before RMDs; RMD-age brackets lower than today |
| U4 | [U4.json](U4.json) | SS torpedo zone | `B-owned` | — | ME MS ER | No year parked in the 40%+ measured band when a cheaper year exists |
| U5 | [U5.json](U5.json) | Couple, death mid-plan | `H-owned` | — | ME MS ER | Conversions front-loaded before the single-filer years |
| U6 | [U6.json](U6.json) | IRMAA edge | `Q-owned` | — | ME MS | Years land below a tier top, not $1 above |
| U7 | [U7.json](U7.json) | Taxable-heavy, low basis | `D-owned` | taxable basis $400K → $160K (20% of $800K) | ME MS ER | 0% LTCG room used; gains harvested at the 0% top |
| U8 | [U8.json](U8.json) | Tight plan | `P-owned` | — | ME MS ER | Max Spending higher than v1; leftover ≈ 0; never runs out |
| U9 | [U9.json](U9.json) | Legacy target | `M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned` | — | ME MS ER | Spend maximized with after-tax legacy met exactly (within tolerance) |
| U10 | [U10.json](U10.json) | Mode-owned conversions (bracket-fill / manual) | `C` | — | ME MS ER | Your conversion setting untouched; only withdrawals change |
| U11a | [U11a.json](U11a.json) | HSA plan | `R` | — | ME MS | Feature behaviour unchanged; optimizer result not worse |
| U11b | [U11b.json](U11b.json) | TIPS plan | `S` | — | ME MS | Feature behaviour unchanged; optimizer result not worse |
| U11c | [U11c.json](U11c.json) | QCD plan | `T` | — | ME MS | Feature behaviour unchanged; optimizer result not worse |
| U12 | [U12.json](U12.json) | Already-optimized plan | `X-fireopt-optimized` | — | ME MS ER | Re-optimize twice → identical; nudge spending ±0.5% → schedule shape unchanged |
| U13 | [U13.json](U13.json) | MC-aware (fixed seed) | `A-owned` | — | ME MS ER + MC | Success rate and tail outcome not worse than v1 |
| U14 | [U14.json](U14.json) | Already retired, single | `M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned` | — | ME MS ER | All goals work; Earliest Retire reports the current-age floor correctly |

### Why these scenarios

- **U1** — you asked that no personal file be used without asking. `Z65` is the corpus scenario built from the committed
  `zero-return-single` export at its saved retirement age (65), without its stored result; `Z58` is the same plan at 58,
  but A retires this year there, so it has no ER goal. The age-58 checks apply to the ER result (or ME/MS after applying
  it).
- **U2** — the one pairwise matrix row with a clean ACA bridge: couple, retire at 60 (five subsidy years), no other
  feature, optimizer-owned conversions. `R` / `S` also model ACA but carry HSA / TIPS (U11).
- **U3** — $2.7M all pre-tax, A born 1973 (RMD at 75). **U4** — single, $1.4M pre-tax, $38K SS at 67: single-filer
  thresholds put pre-tax draws beside SS in the torpedo band. **U5** — B dies at 75 (MFJ → Single).
- **U6** — 74 / 72 couple with $2M pre-tax, both on Medicare from year 0: RMDs + SS put MAGI in IRMAA range, with QCDs and
  conversions as the levers.
- **U7** — closest corpus plan is `D-owned` (single FIRE, $800K taxable, Texas: no state tax on gains), but at 50% basis
  the gain harvest is small; the basis is cut to 20% so 0% LTCG room matters. No corpus run exists for the edit.
- **U8** — `P` with optimizer-owned conversions (the app default); `P` itself has conversions off.
- **U9** — matrix row with a 25% legacy target, no other feature, owned conversions.
- **U10** — `C` keeps bracket-fill conversions (mode-owned). There is no manual-schedule plan in the corpus; to check
  manual, switch U10's conversion mode to Manual in the app and re-run.
- **U11** — one file per feature (the §9.2 row covers three): `R` HSA, `S` TIPS ladder, `T` QCD edge cases, each as in
  the corpus (conversions off, as the golden plans are written).
- **U12** — a real export with an optimizer result; it imports as **out of date** (pre-v35 key), so the first
  Re-optimize refreshes it, then the twice-identical check applies.
- **U13** — the default couple with owned conversions and 6.5% returns. Monte Carlo page → MC-aware optimize with a
  fixed seed. **At Release N an MC-aware run on v2 falls back to v1 (D13)**: `?optimizer=v2` still runs v1, so the MC
  row records that fallback (engine reported = v1) rather than a v1 / v2 comparison. The ME / MS / ER rows use the
  compare panel as usual.
- **U14** — single, retired this year at 66, no feature, flat returns, 25% legacy target. ER is not a corpus goal here
  (`goalsFor` drops it once retired); the checklist asks that it reports the current age.
