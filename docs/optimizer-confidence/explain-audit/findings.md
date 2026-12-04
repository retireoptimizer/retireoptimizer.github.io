# Explanation audit — findings (2026-12-04)

Run: `HEAVY=1 pnpm vitest run src/engine/__study__/explanationAudit.test.ts` (~15 s, no optimizer runs).
Method and full tables: `summary.md`. Code: `src/engine/audit/explanationAudit.ts`.

## Question

Do the explanations the app shows (per-year conversion notes, rationale, insights) name the driver the
optimizer actually priced? Measured on the stored full-scorecard results (`scorecard/v1-full.json`,
`v2-full.json`, 244 runs each), after the ACA fix `0108a99`.

## How a year is judged

Each stored result is rebuilt into a plan (one window per year, split refitted until the projection's
draws match the record) and each year probed with ±$1K of conversion. The cost change is split into
federal bracket, the rest of federal (taxable Social Security, gains pushed out of the 0% band, senior-bonus
phase-out), state, NIIT, ACA, and the IRMAA set two years later. A converting year **binds** when the next
dollar costs ≥ 3¢ more than the last one saved; the largest jump is the threshold that sized it. A year
that converts nothing gets its largest non-bracket cost of converting. The year's conversion note is read
for the driver it claims.

Coverage: rebuilt faithfully (every year but the last within $50, end within 0.1 %) v1 121/244, v2 138/244;
judged (optimizer-owned conversions) v1 66 runs, v2 80 runs. Excluded runs are mostly windows with a
`tradCap` or pre-59½ clamps the stored schedule cannot express (list in `summary.md`).

## Findings (v2, owned, faithful runs)

1. **The explanations almost never name what sized a conversion.** 2,877 judged years; of 636 converting
   years, 21 have a note that names the measured driver (55 more are interior with a generic note). Where a threshold binds, the note names it only for ACA (10/10, the `0108a99` fix)
   and the pre-tax balance (2/3).
2. **IRMAA is the most common binding threshold and is never explained**: 176 converting years bind on an
   IRMAA tier (the next $1K costs up to $2.30 per $), 91 zero years have IRMAA as the cost of converting.
3. **The top of the 0% capital-gains band binds 172 converting years** (conversion pushes gains into the
   15 % band, +15–30¢) and is never mentioned.
4. **Social Security taxability is the cost driver in 759 zero years** and 44 binding years; never named.
5. **A note bug produces most wrong / overclaimed drivers.** `buildYearDecisions` picks "the bracket
   ceiling was the binding limit … the full available headroom" when `conv ≥ headroom − 1`, which is always
   true when headroom is $0: 170 v2 years (198 v1) carry "$0 of room remained … $81,159 converted — the full
   available headroom", most of them actually bound by IRMAA.
6. **The bracket-ceiling note measures the conversion-mode setting**, which the optimizer ignores; even
   with real headroom it is right only 8/99 times.
7. **Rationale / insights contradicted by the plan's own rows**:
   - "Filing switches to Single … converting before then avoids the bracket compression" with no conversion
     before the switch: v2 34 runs, v1 33.
   - "RMDs would peak above $X … pushing MAGI into higher brackets and IRMAA tiers" in plans that pay no
     IRMAA (the peak is read from the with-conversion rows but labelled "without conversions"): v2 27, v1 18.
   - Two lifetime federal tax figures (outcome excludes the 10 % early-withdrawal / HSA penalty, the
     insight includes it): v1 4.

v1 shows the same pattern; it has far more interior years (686 vs 124), consistent with v2's LP solutions
sitting on kinks.

## What this means for the fix

The ACA patch was one row of a general gap: notes are written from the conversion-mode logic (bracket
ceiling, "multi-year" fallback), not from what the optimizer priced. The measurement in this audit is the
attribution engine itself: per year, the binding threshold or dominant cost by driver. Proposed next step
(your call): generate the optimizer-owned conversion notes from this attribution (IRMAA tier, 0 % LTCG top,
SS taxability, bracket top, ACA, NIIT, senior bonus, balance; "interior: a cross-year trade-off" otherwise),
fix the zero-headroom note bug and the three rationale statements, then make this audit a gate (0
wrong-driver / overclaim, missed ≤ an agreed share) and store policy windows in scorecard records so the
excluded runs can be judged.

## After attribution-driven notes (session 27, same day)

Optimizer-owned conversion notes are now written from `explain/attribution.ts` (the audit's measurement,
moved into the explain layer): each year names what set it (IRMAA tier with its threshold and the age it
applies to, 0 % LTCG top, SS taxability, bracket top, senior-deduction phase-out, NIIT, state, ACA,
remaining balance), or says no threshold sits at the amount (interior), with the next- and last-dollar cost.
Zero-headroom bug fixed (`conv-mode-amount` for a fixed-amount mode); filing-switch advice only when the plan
converts before the switch; the "without conversions" RMD sentence measured on the plan with conversions
zeroed (IRMAA named only when that plan pays it); one lifetime-tax figure.

| (faithful, owned years) | v1 | v2 |
|---|---|---|
| ok | 2,350 | 2,877 |
| wrong-driver / overclaim / missed / unverified-generic | 0 | 0 |
| contradicted rationale / insight statements | 0 | 0 |

Gate: `src/engine/audit/explanationGate.test.ts` (opt tier). Mutation-checked: dropping the attribution
from the notes, or renaming one driver's phrase, fails it. Caveat: notes and gate share the measurement, so
the gate proves the shown text and its wiring; the measurement itself is pinned by
`audit/explanationAudit.test.ts` on a plan with known drivers.
