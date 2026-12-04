# Explanation audit

Each year of each stored scorecard result is measured by probing ±$1K of conversion, the cost change split by driver; a year **binds** when the next dollar costs ≥ 3¢ more than the last one saved (the largest jump names the driver). The conversion note the app shows for that year is read for the driver it claims. Mode-owned runs (a conversion mode sized it) are listed but not judged.

## v1

Runs 244; rebuilt faithfully 121 (owned 66); excluded 123.

| Verdict (owned years) | Converting years | Zero years | Runs with ≥ 1 |
|---|---|---|---|
| ok | 10 | 375 | 27 |
| wrong-driver | 77 | 4 | 24 |
| overclaim | 291 | 0 | 34 |
| missed | 203 | 567 | 56 |
| unverified-generic | 392 | 431 | 60 |

**What the measurement found, by driver** (owned years; binding = sized the conversion, zero-cost = largest non-bracket cost of converting in a year that converts nothing):

| Driver | Binding years | …explained | Zero-years cost driver | …explained |
|---|---|---|---|---|
| bracket | 29 | 4 | 0 | 0 |
| ss | 69 | 0 | 431 | 0 |
| ltcg | 137 | 0 | 107 | 0 |
| bonus | 4 | 0 | 3 | 0 |
| state | 10 | 0 | 0 | 0 |
| niit | 2 | 0 | 2 | 0 |
| aca | 0 | 0 | 23 | 23 |
| irmaa | 32 | 0 | 24 | 0 |
| balance | 4 | 3 | 0 | 0 |

Interior years (converting, nothing binds — a cross-year trade-off): 686.

**Rationale / insight statements contradicted by the plan** (all faithful runs):

| Issue | Runs | Examples |
|---|---|---|
| says convert before the filing switch; nothing converts before it | 33 | A · max-end-balance; C-owned · max-end-balance; I · max-end-balance |
| says RMDs push MAGI into IRMAA tiers; plan pays no IRMAA | 18 | A · max-end-balance; A · max-sustainable-spending; A-owned · max-sustainable-spending |
| two lifetime federal tax figures | 4 | B · min-retirement-age; D · max-end-balance; D · max-sustainable-spending |

**Examples**

- **wrong-driver** — A-owned · min-retirement-age, age 68, conv $87,562: measured binding ltcg (+10¢); note: “Age 68 — the bracket ceiling was the binding limit on this conversion. $126,812 of room remained below the $145,988 ceiling after $70,591 of other ordinary income, and $126,816 was converted — the full available headroom…”
- **wrong-driver** — A-owned · min-retirement-age, age 78, conv $326: measured binding ss (+9¢); note: “Age 78 — the bracket ceiling was the binding limit on this conversion. $419 of room remained below the $186,878 ceiling after $252,273 of other ordinary income, and $604 was converted — the full available headroom.”
- **wrong-driver** — A-owned · min-retirement-age, age 83, conv $42,436: measured binding ltcg (+8¢); note: “Age 83 — the bracket ceiling was the binding limit on this conversion. $88,518 of room remained below the $211,435 ceiling after $197,380 of other ordinary income, and $89,012 was converted — the full available headroom.”
- **wrong-driver** — B-owned · max-sustainable-spending, age 71, conv $12,377: measured binding irmaa (+174¢); note: “Age 71 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $157,214 ceiling after $204,381 of other ordinary income, and $19,304 was converted — the full available headroom.”
- **missed** — A-owned · max-end-balance, age 65, conv $14,368: measured binding ltcg (+19¢); note: “Age 65 — the optimizer set this year's conversion to $19,323, leaving $125,342 of the $144,665 available below the next bracket ceiling unused. The multi-year model determined that converting more here would reduce proje…”
- **missed** — A-owned · max-end-balance, age 66, conv $11,509: measured binding ltcg (+19¢); note: “Age 66 — the optimizer set this year's conversion to $15,865, leaving $132,184 of the $148,050 available below the next bracket ceiling unused. The multi-year model determined that converting more here would reduce proje…”
- **missed** — A-owned · max-end-balance, age 67, conv $0: measured zero year, cost driver ss; note: “Age 67 — no Roth conversion was made. The optimizer chose zero for this year as part of its multi-year schedule; see the optimization rationale for the trade-offs it weighed.”
- **missed** — A-owned · max-end-balance, age 68, conv $5,312: measured binding ltcg (+22¢); note: “Age 68 — the optimizer set this year's conversion to $7,693, leaving $110,036 of the $117,729 available below the next bracket ceiling unused. The multi-year model determined that converting more here would reduce projec…”
- **overclaim** — A-owned · max-end-balance, age 77, conv $15,336: measured interior; note: “Age 77 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $182,320 ceiling after $317,591 of other ordinary income, and $27,739 was converted — the full available headroom.”
- **overclaim** — A-owned · max-end-balance, age 78, conv $11,873: measured interior; note: “Age 78 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $186,878 ceiling after $326,498 of other ordinary income, and $22,012 was converted — the full available headroom.”
- **overclaim** — A-owned · max-end-balance, age 79, conv $7,026: measured interior; note: “Age 79 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $191,550 ceiling after $334,970 of other ordinary income, and $13,351 was converted — the full available headroom.”
- **overclaim** — A-owned · max-end-balance, age 80, conv $1,688: measured interior; note: “Age 80 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $196,338 ceiling after $343,454 of other ordinary income, and $3,288 was converted — the full available headroom.”

## v2

Runs 244; rebuilt faithfully 138 (owned 80); excluded 106.

| Verdict (owned years) | Converting years | Zero years | Runs with ≥ 1 |
|---|---|---|---|
| ok | 21 | 570 | 41 |
| wrong-driver | 171 | 9 | 24 |
| overclaim | 68 | 0 | 21 |
| missed | 321 | 1003 | 67 |
| unverified-generic | 55 | 659 | 66 |

**What the measurement found, by driver** (owned years; binding = sized the conversion, zero-cost = largest non-bracket cost of converting in a year that converts nothing):

| Driver | Binding years | …explained | Zero-years cost driver | …explained |
|---|---|---|---|---|
| bracket | 99 | 8 | 0 | 0 |
| ss | 44 | 0 | 759 | 0 |
| ltcg | 172 | 0 | 144 | 0 |
| bonus | 6 | 0 | 2 | 0 |
| state | 1 | 0 | 0 | 0 |
| niit | 1 | 0 | 7 | 0 |
| aca | 10 | 10 | 28 | 28 |
| irmaa | 176 | 0 | 91 | 0 |
| balance | 3 | 2 | 0 | 0 |

Interior years (converting, nothing binds — a cross-year trade-off): 124.

**Rationale / insight statements contradicted by the plan** (all faithful runs):

| Issue | Runs | Examples |
|---|---|---|
| says convert before the filing switch; nothing converts before it | 34 | A · max-end-balance; G · min-retirement-age; G-owned · max-end-balance |
| says RMDs push MAGI into IRMAA tiers; plan pays no IRMAA | 27 | A · max-end-balance; A · max-sustainable-spending; A-owned · max-end-balance |

**Examples**

- **wrong-driver** — A-owned · max-end-balance, age 77, conv $44,871: measured binding irmaa (+230¢); note: “Age 77 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $182,320 ceiling after $332,659 of other ordinary income, and $81,159 was converted — the full available headroom.”
- **wrong-driver** — A-owned · max-end-balance, age 79, conv $42,596: measured binding irmaa (+230¢); note: “Age 79 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $191,550 ceiling after $354,035 of other ordinary income, and $80,945 was converted — the full available headroom.”
- **wrong-driver** — A-owned · max-end-balance, age 80, conv $41,380: measured binding irmaa (+230¢); note: “Age 80 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $196,338 ceiling after $365,261 of other ordinary income, and $80,600 was converted — the full available headroom.”
- **wrong-driver** — A-owned · max-end-balance, age 82, conv $38,871: measured binding irmaa (+230¢); note: “Age 82 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $206,278 ceiling after $388,900 of other ordinary income, and $79,546 was converted — the full available headroom.”
- **missed** — A-owned · max-end-balance, age 65, conv $17,842: measured binding ltcg (+29¢); note: “Age 65 — the optimizer set this year's conversion to $23,996, leaving $135,565 of the $159,560 available below the next bracket ceiling unused. The multi-year model determined that converting more here would reduce proje…”
- **missed** — A-owned · max-end-balance, age 66, conv $13,554: measured binding ltcg (+30¢); note: “Age 66 — the optimizer set this year's conversion to $18,684, leaving $138,954 of the $157,638 available below the next bracket ceiling unused. The multi-year model determined that converting more here would reduce proje…”
- **missed** — A-owned · max-end-balance, age 67, conv $8,301: measured binding ltcg (+22¢); note: “Age 67 — the optimizer set this year's conversion to $11,729, leaving $107,386 of the $119,115 available below the next bracket ceiling unused. The multi-year model determined that converting more here would reduce proje…”
- **missed** — A-owned · max-end-balance, age 68, conv $5,312: measured binding ltcg (+22¢); note: “Age 68 — the optimizer set this year's conversion to $7,693, leaving $110,072 of the $117,766 available below the next bracket ceiling unused. The multi-year model determined that converting more here would reduce projec…”
- **overclaim** — A-owned · max-end-balance, age 78, conv $25,674: measured interior; note: “Age 78 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $186,878 ceiling after $333,714 of other ordinary income, and $47,598 was converted — the full available headroom.”
- **overclaim** — A-owned · max-end-balance, age 81, conv $21,138: measured interior; note: “Age 81 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $201,247 ceiling after $366,178 of other ordinary income, and $42,202 was converted — the full available headroom.”
- **overclaim** — A-owned · max-end-balance, age 83, conv $53,385: measured interior; note: “Age 83 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $211,435 ceiling after $354,683 of other ordinary income, and $111,979 was converted — the full available headroom.”
- **overclaim** — A-owned · max-end-balance, age 88, conv $32,023: measured interior; note: “Age 88 — the bracket ceiling was the binding limit on this conversion. $0 of room remained below the $239,219 ceiling after $406,445 of other ordinary income, and $75,997 was converted — the full available headroom.”

## Excluded (rebuild did not reproduce the stored schedule)

- v1 B-owned · max-end-balance: max year gap 2287, end gap 8000
- v1 C · max-sustainable-spending: max year gap 5638, end gap 6796
- v1 C · min-retirement-age: max year gap 26048, end gap 2636
- v1 D-owned · min-retirement-age: max year gap 53, end gap 24
- v1 F · max-end-balance: max year gap 134650, end gap 141431
- v1 F · max-sustainable-spending: max year gap 159679, end gap 15752
- v1 F · min-retirement-age: max year gap 123224, end gap 15914
- v1 F-owned · max-sustainable-spending: max year gap 2168, end gap 2747
- v1 G · max-sustainable-spending: max year gap 1379, end gap 3539
- v1 G · min-retirement-age: max year gap 62540, end gap 25982
- v1 G-owned · max-end-balance: max year gap 1146, end gap 1242
- v1 H · max-end-balance: max year gap 1033, end gap 1819
- v1 H-owned · max-end-balance: max year gap 1033, end gap 1819
- v1 I-owned · max-sustainable-spending: max year gap 2474, end gap 3002
- v1 M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-end-balance: max year gap 14014, end gap 0
- v1 M-couple-balanced-r50-ss67-flat-CA-hsa-L0-modeOwned · max-sustainable-spending: max year gap 19054, end gap 512
- v1 M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-end-balance: max year gap 2425, end gap 3517
- v1 M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · max-sustainable-spending: max year gap 1646, end gap 1345
- v1 M-couple-balanced-r55-ss62-high-CUSTOM-qcd-L25pct-owned · min-retirement-age: max year gap 778, end gap 517
- v1 M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-end-balance: max year gap 2379, end gap 1169
- v1 M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · max-sustainable-spending: max year gap 89960, end gap 79173
- v1 M-couple-balanced-r55-ss70-high-CUSTOM-pension-L25pct-owned · min-retirement-age: max year gap 1448, end gap 2463
- v1 M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-end-balance: max year gap 807, end gap 165
- v1 M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · max-sustainable-spending: max year gap 12744, end gap 2717
- v1 M-couple-balanced-r60-ss70-flat-IL-lumpSum-L0-owned · min-retirement-age: max year gap 68, end gap 0
- v1 M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-end-balance: max year gap 982, end gap 727
- v1 M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · max-sustainable-spending: max year gap 24521, end gap 1791
- v1 M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned · min-retirement-age: max year gap 966, end gap 4822
- v1 M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-end-balance: max year gap 936, end gap 3155
- v1 M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · max-sustainable-spending: max year gap 125, end gap 22
- v1 M-couple-balanced-r65-ss67-mid-NY-hsa-L25pct-modeOwned · min-retirement-age: max year gap 16197, end gap 1205
- v1 M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-end-balance: max year gap 3059, end gap 175
- v1 M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · max-sustainable-spending: max year gap 1789, end gap 564
- v1 M-couple-rothHeavy-r60-ss70-mid-IL-qcd-L25pct-modeOwned · min-retirement-age: max year gap 4087, end gap 179
- v1 M-couple-rothHeavy-r65-ssnone-high-NONE-tips-L25pct-owned · max-sustainable-spending: max year gap 20675, end gap 2207
- v1 M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-end-balance: max year gap 32082, end gap 5990
- v1 M-couple-rothHeavy-rretired-ssnone-high-CA-lumpSum-L25pct-modeOwned · max-sustainable-spending: max year gap 15001, end gap 2180
- v1 M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-end-balance: max year gap 6025, end gap 2540
- v1 M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · max-sustainable-spending: max year gap 2553, end gap 132
- v1 M-couple-taxableHeavy-r60-ss62-mid-IL-pension-L25pct-modeOwned · min-retirement-age: max year gap 1471, end gap 869
- … 189 more
