# Explanation audit

Each year of each stored scorecard result is measured by probing ±$1K of conversion, the cost change split by driver; a year **binds** when the next dollar costs ≥ 3¢ more than the last one saved (the largest jump names the driver). The conversion note the app shows for that year is read for the driver it claims. Mode-owned runs (a conversion mode sized it) are listed but not judged.

## v1

Runs 244; rebuilt faithfully 122 (owned 67); excluded 122.

| Verdict (owned years) | Converting years | Zero years | Runs with ≥ 1 |
|---|---|---|---|
| ok | 987 | 1396 | 67 |
| wrong-driver | 0 | 0 | 0 |
| overclaim | 0 | 0 | 0 |
| missed | 0 | 0 | 0 |
| unverified-generic | 0 | 0 | 0 |

**What the measurement found, by driver** (owned years; binding = sized the conversion, zero-cost = largest non-bracket cost of converting in a year that converts nothing):

| Driver | Binding years | …explained | Zero-years cost driver | …explained |
|---|---|---|---|---|
| bracket | 38 | 38 | 0 | 0 |
| ss | 69 | 69 | 443 | 443 |
| ltcg | 129 | 129 | 92 | 92 |
| bonus | 4 | 4 | 3 | 3 |
| state | 10 | 10 | 0 | 0 |
| niit | 2 | 2 | 2 | 2 |
| aca | 0 | 0 | 23 | 23 |
| irmaa | 33 | 33 | 25 | 25 |
| balance | 4 | 4 | 0 | 0 |

Interior years (converting, nothing binds — a cross-year trade-off): 698.

**Rationale / insight statements contradicted by the plan** (all faithful runs):

None.

**Examples**


## v2

Runs 244; rebuilt faithfully 140 (owned 82); excluded 104.

| Verdict (owned years) | Converting years | Zero years | Runs with ≥ 1 |
|---|---|---|---|
| ok | 675 | 2283 | 82 |
| wrong-driver | 0 | 0 | 0 |
| overclaim | 0 | 0 | 0 |
| missed | 0 | 0 | 0 |
| unverified-generic | 0 | 0 | 0 |

**What the measurement found, by driver** (owned years; binding = sized the conversion, zero-cost = largest non-bracket cost of converting in a year that converts nothing):

| Driver | Binding years | …explained | Zero-years cost driver | …explained |
|---|---|---|---|---|
| bracket | 107 | 107 | 0 | 0 |
| ss | 55 | 55 | 778 | 778 |
| ltcg | 189 | 189 | 106 | 106 |
| bonus | 6 | 6 | 2 | 2 |
| state | 1 | 1 | 0 | 0 |
| niit | 1 | 1 | 7 | 7 |
| aca | 10 | 10 | 28 | 28 |
| irmaa | 176 | 176 | 98 | 98 |
| balance | 4 | 4 | 0 | 0 |

Interior years (converting, nothing binds — a cross-year trade-off): 126.

**Rationale / insight statements contradicted by the plan** (all faithful runs):

None.

**Examples**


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
- … 186 more
