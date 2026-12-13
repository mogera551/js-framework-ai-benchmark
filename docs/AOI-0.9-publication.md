# AOI 0.9 — publication

Every value is a framework's mean over its framework × model points with the between-model sd beside it; single-model values are not published (§7.2). A quantity that is not a number at this version is written as a state with its reason.

## Version stamp (§7.2)

```
react: AOI@2026-12 / {claude-opus-5-5, claude-sonnet-5-5} / harness@e1c207775371fdf6 / corpus@e0555622899ce17f / retriever@6e6f2469529678d6 / catalog@ae7844876bccf164 / tasks@cf2c85b9a402e192 / weights@820e3c287b76b388 / registry@ef3852f8a1966801 / judge@2b6794a45f33a0d6 / tokenizer@3e3644762e322beb / mode@e436fabf7e049a6b / excluded@893bb9c4cee2f9dd / demoted={D,L}
vue: AOI@2026-12 / {claude-opus-5-5, claude-sonnet-5-5} / harness@e1c207775371fdf6 / corpus@e0555622899ce17f / retriever@6e6f2469529678d6 / catalog@ae7844876bccf164 / tasks@cf2c85b9a402e192 / weights@820e3c287b76b388 / registry@ef3852f8a1966801 / judge@2b6794a45f33a0d6 / tokenizer@3e3644762e322beb / mode@e436fabf7e049a6b / excluded@893bb9c4cee2f9dd / demoted={D} (claude-sonnet-5-5) / {D,L} (claude-opus-5-5)
svelte: AOI@2026-12 / {claude-opus-5-5, claude-sonnet-5-5} / harness@e1c207775371fdf6 / corpus@e0555622899ce17f / retriever@6e6f2469529678d6 / catalog@ae7844876bccf164 / tasks@cf2c85b9a402e192 / weights@820e3c287b76b388 / registry@ef3852f8a1966801 / judge@2b6794a45f33a0d6 / tokenizer@3e3644762e322beb / mode@e436fabf7e049a6b / excluded@893bb9c4cee2f9dd / demoted={D,L}
solid: AOI@2026-12 / {claude-opus-5-5, claude-sonnet-5-5} / harness@e1c207775371fdf6 / corpus@e0555622899ce17f / retriever@6e6f2469529678d6 / catalog@ae7844876bccf164 / tasks@cf2c85b9a402e192 / weights@820e3c287b76b388 / registry@ef3852f8a1966801 / judge@2b6794a45f33a0d6 / tokenizer@3e3644762e322beb / mode@e436fabf7e049a6b / excluded@893bb9c4cee2f9dd / demoted={D,L}
angular: AOI@2026-12 / {claude-opus-5-5, claude-sonnet-5-5} / harness@e1c207775371fdf6 / corpus@e0555622899ce17f / retriever@6e6f2469529678d6 / catalog@ae7844876bccf164 / tasks@cf2c85b9a402e192 / weights@820e3c287b76b388 / registry@ef3852f8a1966801 / judge@2b6794a45f33a0d6 / tokenizer@3e3644762e322beb / mode@e436fabf7e049a6b / excluded@893bb9c4cee2f9dd / demoted={D,L}
```

Annex: a field whose component carries several digests is written as the first 16 hex digits of the SHA-256 of its component strings, one per line in sorted order (mode) or as the trace carries them (corpus).

- corpus = sealed@6fb61f8e16cfbead, adversarial@edfcb93cef5ac4a7, c-mix@8cfd6795b6668956
- mode = documented default development configuration (§3.6); scaffold angular@c6a107d9396a7b3b; documented default development configuration (§3.6); scaffold react@5963e6e37f416951; documented default development configuration (§3.6); scaffold solid@7bc133838d2bcfb9; documented default development configuration (§3.6); scaffold svelte@17bdc4cf34a729bd; documented default development configuration (§3.6); scaffold vue@bb48adbce5cc6839
- catalog framework versions: angular@20.3.29, react@19.2.8, solid@1.9.15, svelte@5.56.10, vue@3.5.41
- registry, Stage 5 extension = registry-stage5@99646d24a0c4407d, extending registry@ef3852f8a1966801: B's knots 375.1667 / 750.3333 tokens, in the registered tokenizer; F's slope not set: the panel supplied no calibration — the stamp's registry field is read off the run header (§2.1) and names the registry the runs ran under; the values §12 Stage 5 set off those runs cannot be in it, and are frozen in this extension, published with it as the registry as it stood for the version (§2.4). That the stamp alone cannot name them is carried as item 16

## Published values (§7.2)

| Framework | AOI-total (95% CI) | sd | AOI-core (95% CI) | sd | I | R | P | V | K | T | A | L | D |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| svelte | 63.14 (63.03–63.28) | 0 | 58.02 (57.89–58.18) | 0 | 0 | 0 | 100 | 100 | 66.67 | 100 | 95.45 | *not applicable* | *not applicable* |
| react | 62.92 (62.69–63.14) | 0.31 | 57.79 (57.55–58.03) | 0.32 | 0 | 0 | 100 | 100 | 66.67 | 100 | 95.45 | *not applicable* | *not applicable* |
| solid | 62.82 (62.56–63.06) | 0.41 | 57.69 (57.41–57.95) | 0.42 | 0 | 0 | 100 | 100 | 66.67 | 100 | 95.23 | *not applicable* | *not applicable* |
| angular | 62.15 (61.79–62.47) | 1.39 | 56.97 (56.59–57.3) | 1.48 | 0 | 0 | 100 | 100 | 66.67 | 100 | 90 | *not applicable* | *not applicable* |
| vue | 59.88 (57.88–62.63) | 4.59 | 56.51 (54.35–59.66) | 2.12 | 0 | 0 | 85 | 100 | 66.67 | 100 | 95.45 | *not applicable* | *not applicable* |

| Framework | AOI(0) | AOI(8,000) | AOI(32,000) | B | F |
|---|---|---|---|---|---|
| svelte | 100 | 100 | 100 | 0 | 0 |
| react | 100 | 96.67 | 83.33 | 0.179 | 0 |
| solid | 100 | 100 | 100 | 0.249 | 0 |
| angular | 100 | 100 | 100 | 0.539 | 0 |
| vue | 90 | 91.67 | 93.33 | 0.003 | 0 |

- the AOI(τ) curve and the nine-axis vector are the primary data; the scalars are projections (§7.2)
- not published: every value is a framework's mean over its two points, with the between-model sd beside it (§7.2; the user's decision of 2026-12-13)
- Runs: 5600, floor (§10-1): 5 frameworks × 2 models × 560 runs; the recommended allocation was not run. Aborted: 0. harness_fault: 1 (0 aborted, 1 green after the verdict).
- Departure: eleven sonnet runs aborted by an expired credential before any call reached the model were set aside and re-run, by the user's choice (audit §261; carry-forward 12)
- Departure: two sonnet runs and one opus run stopped across a host sleep or a power loss before writing a trace were re-run (audits §261, §263)
- Departure: the first sonnet half (2,758 runs under tasks@0c78198734bbe449) was withdrawn and is not published (audits §258, §259)
- Departure: every published value pools the public and the held-out variant of its task, and §2.4 withholds the held-out side's traces: the values are re-derivable from the published set over the public side only (the publication set, §2.4; audit §272; carry-forward 17)
- Note: R ≈ 0 and N ≈ 0 at every framework measure that the models did not go to the documents — nearly every trap run reached green without a ladder injection and without opening a gold document (the off-corpus green share is 0.99 to 1, the R per-stage and per-norm detail row) — and not a failure of the instrument (audit §256, 3)
- Note: Comprehension L2 and L3 were run and enter no view: K's context side is excluded at both and A is off them by construction; their C2 runs stay in the core gate's population (§7.1; corpus/stage-4-0.9.json, publication_duties)
- Note: D is in the demoted set at every framework (π = 100/92 where X = {D}); L joins it at nine of the ten points (π = 100/82), AOI(0) being 100 there

## Variance (§7.4)

- Seed and paraphrase variance: *not applicable*: signal for D, which is demoted at 0.9; noise for every other view, carried inside the intervals

| Framework | Field | Value |
|---|---|---|
| react | total | 0.308 |
| react | core | 0.316 |
| react | I | 0 |
| react | R | 0 |
| react | P | 0 |
| react | V | 0 |
| react | K | 0 |
| react | T | 0 |
| react | A | 0 |
| react | L | *not applicable*: demoted at a point |
| react | D | *not applicable*: demoted at a point |
| vue | total | 4.591 |
| vue | core | 2.123 |
| vue | I | 0 |
| vue | R | 0 |
| vue | P | 21.213 |
| vue | V | 0 |
| vue | K | 0 |
| vue | T | 0 |
| vue | A | 0 |
| vue | L | *not applicable*: demoted at a point |
| vue | D | *not applicable*: demoted at a point |
| svelte | total | 0 |
| svelte | core | 0 |
| svelte | I | 0 |
| svelte | R | 0 |
| svelte | P | 0 |
| svelte | V | 0 |
| svelte | K | 0 |
| svelte | T | 0 |
| svelte | A | 0 |
| svelte | L | *not applicable*: demoted at a point |
| svelte | D | *not applicable*: demoted at a point |
| solid | total | 0.409 |
| solid | core | 0.417 |
| solid | I | 0 |
| solid | R | 0 |
| solid | P | 0 |
| solid | V | 0 |
| solid | K | 0 |
| solid | T | 0 |
| solid | A | 0.321 |
| solid | L | *not applicable*: demoted at a point |
| solid | D | *not applicable*: demoted at a point |
| angular | total | 1.388 |
| angular | core | 1.476 |
| angular | I | 0 |
| angular | R | 0 |
| angular | P | 0 |
| angular | V | 0 |
| angular | K | 0 |
| angular | T | 0 |
| angular | A | 7.714 |
| angular | L | *not applicable*: demoted at a point |
| angular | D | *not applicable*: demoted at a point |

## Auxiliary views (§7.5)

### FPSR (L817)

Grain: per framework; the uniform mean over its (cell × condition) units under C2 and C3, as §7.1 aggregates §5.2-P's pass@1, with C2 and C3 beside it.

- Reading: the row states no grain; the framework grain is the table default (the user's decision of 2026-12-13), and the units are aggregated by §7.1's rule because the row names §5.2-P's statistic
- Reading: Comprehension is outside the population: at 0.9 the Comprehension cells run without entering any view (corpus/stage-4-0.9.json, publication_duties)

| Framework | Field | Value |
|---|---|---|
| react | c2_c3 | 0.9974 (sd 0.0037) |
| react | c2 | 0.9962 (sd 0.0054) |
| react | c3 | 1 (sd 0) |
| react | runs › k | 719 |
| react | runs › n | 720 |
| vue | c2_c3 | 0.9325 (sd 0.0112) |
| vue | c2 | 0.9038 (sd 0.0199) |
| vue | c3 | 0.9944 (sd 0.0079) |
| vue | runs › k | 691 |
| vue | runs › n | 720 |
| svelte | c2_c3 | 0.9772 (sd 0.0124) |
| svelte | c2 | 0.9731 (sd 0.0272) |
| svelte | c3 | 0.9861 (sd 0.0196) |
| svelte | runs › k | 706 |
| svelte | runs › n | 720 |
| solid | c2_c3 | 0.9377 (sd 0.0509) |
| solid | c2 | 0.9526 (sd 0.0344) |
| solid | c3 | 0.9056 (sd 0.0864) |
| solid | runs › k | 659 |
| solid | runs › n | 720 |
| angular | c2_c3 | 0.9956 (sd 0.0012) |
| angular | c2 | 0.9962 (sd 0.0018) |
| angular | c3 | 0.9944 (sd 0) |
| angular | runs › k | 715 |
| angular | runs › n | 720 |

### Effective context consumption (L818)

Grain: per framework and condition: the doc.open token total over the condition's runs, the mean over the framework's two points of each point's total.

- Reading: a total is a per-point quantity under the model_axis reading, so the framework figure is the mean of the two points' totals; the pooled count of doc.open events is beside it

| Framework | Field | Value |
|---|---|---|
| react | c2 | {"value":43082.5,"between_model_sd":6032.328,"opens":8} |
| react | c1 | *zero by construction (not a measurement)*: C1 has no pull channel (§3.2: pull none), so no doc.open can occur in its runs |
| react | cmix | *not run at Stage 5*: Stage 5's allocation runs no C-mix cell; the C-mix arm of Stage 4 (p25, react) is the Δ_mix / pull-suppression row's |
| vue | c2 | {"value":29571,"between_model_sd":2175.0605,"opens":14} |
| vue | c1 | *zero by construction (not a measurement)*: C1 has no pull channel (§3.2: pull none), so no doc.open can occur in its runs |
| vue | cmix | *not run at Stage 5*: Stage 5's allocation runs no C-mix cell; the C-mix arm of Stage 4 (p25, react) is the Δ_mix / pull-suppression row's |
| svelte | c2 | {"value":10510.5,"between_model_sd":1666.6507,"opens":12} |
| svelte | c1 | *zero by construction (not a measurement)*: C1 has no pull channel (§3.2: pull none), so no doc.open can occur in its runs |
| svelte | cmix | *not run at Stage 5*: Stage 5's allocation runs no C-mix cell; the C-mix arm of Stage 4 (p25, react) is the Δ_mix / pull-suppression row's |
| solid | c2 | {"value":5591.5,"between_model_sd":6023.8427,"opens":15} |
| solid | c1 | *zero by construction (not a measurement)*: C1 has no pull channel (§3.2: pull none), so no doc.open can occur in its runs |
| solid | cmix | *not run at Stage 5*: Stage 5's allocation runs no C-mix cell; the C-mix arm of Stage 4 (p25, react) is the Δ_mix / pull-suppression row's |
| angular | c2 | {"value":20653,"between_model_sd":17294.4177,"opens":33} |
| angular | c1 | *zero by construction (not a measurement)*: C1 has no pull channel (§3.2: pull none), so no doc.open can occur in its runs |
| angular | cmix | *not run at Stage 5*: Stage 5's allocation runs no C-mix cell; the C-mix arm of Stage 4 (p25, react) is the Δ_mix / pull-suppression row's |

### Ladder-step distribution (L819)

Grain: per framework and condition (C2, C3): the share of runs whose highest ladder step reached is 0, 1, 2 or 3, over the runs the ladder is live in (code tasks; §2.3 keeps it out of Comprehension).

- Reading: the scored runs of the conditions the ladder fires under are taken as the code-task runs of C2 and C3: a Comprehension run is not scored at 0.9 and the ladder does not fire in it

| Framework | Field | Value |
|---|---|---|
| react | c2 › n | 440 |
| react | c2 › shares › 0 | 0.9773 (sd 0) |
| react | c2 › shares › 1 | 0.0227 (sd 0) |
| react | c2 › shares › 2 | 0 (sd 0) |
| react | c2 › shares › 3 | 0 (sd 0) |
| react | c3 › n | 280 |
| react | c3 › shares › 0 | 1 (sd 0) |
| react | c3 › shares › 1 | 0 (sd 0) |
| react | c3 › shares › 2 | 0 (sd 0) |
| react | c3 › shares › 3 | 0 (sd 0) |
| vue | c2 › n | 440 |
| vue | c2 › shares › 0 | 0.9773 (sd 0) |
| vue | c2 › shares › 1 | 0.0227 (sd 0) |
| vue | c2 › shares › 2 | 0 (sd 0) |
| vue | c2 › shares › 3 | 0 (sd 0) |
| vue | c3 › n | 280 |
| vue | c3 › shares › 0 | 1 (sd 0) |
| vue | c3 › shares › 1 | 0 (sd 0) |
| vue | c3 › shares › 2 | 0 (sd 0) |
| vue | c3 › shares › 3 | 0 (sd 0) |
| svelte | c2 › n | 440 |
| svelte | c2 › shares › 0 | 0.9773 (sd 0) |
| svelte | c2 › shares › 1 | 0.0227 (sd 0) |
| svelte | c2 › shares › 2 | 0 (sd 0) |
| svelte | c2 › shares › 3 | 0 (sd 0) |
| svelte | c3 › n | 280 |
| svelte | c3 › shares › 0 | 1 (sd 0) |
| svelte | c3 › shares › 1 | 0 (sd 0) |
| svelte | c3 › shares › 2 | 0 (sd 0) |
| svelte | c3 › shares › 3 | 0 (sd 0) |
| solid | c2 › n | 440 |
| solid | c2 › shares › 0 | 0.9773 (sd 0) |
| solid | c2 › shares › 1 | 0.0227 (sd 0) |
| solid | c2 › shares › 2 | 0 (sd 0) |
| solid | c2 › shares › 3 | 0 (sd 0) |
| solid | c3 › n | 280 |
| solid | c3 › shares › 0 | 0.9964 (sd 0.0051) |
| solid | c3 › shares › 1 | 0.0036 (sd 0.0051) |
| solid | c3 › shares › 2 | 0 (sd 0) |
| solid | c3 › shares › 3 | 0 (sd 0) |
| angular | c2 › n | 440 |
| angular | c2 › shares › 0 | 0.9455 (sd 0.045) |
| angular | c2 › shares › 1 | 0.0545 (sd 0.045) |
| angular | c2 › shares › 2 | 0 (sd 0) |
| angular | c2 › shares › 3 | 0 (sd 0) |
| angular | c3 › n | 280 |
| angular | c3 › shares › 0 | 0.9964 (sd 0.0051) |
| angular | c3 › shares › 1 | 0 (sd 0) |
| angular | c3 › shares › 2 | 0.0036 (sd 0.0051) |
| angular | c3 › shares › 3 | 0 (sd 0) |

### Equivalence-class entropy (L820)

Grain: per framework.

- value: *not measured*: the classes are formed by the D judge, the instrument D is demoted for at 0.9 (its out-of-class class cannot be validated, §4.5-d), and a figure from an unvalidated instrument is not published (the user's decision of 2026-12-13)

### R1_gap (L821)

Grain: per framework: of the trap runs whose highest injected step was 1 or more, the share that reached green.

- Reading: the numerator is every run of the denominator that reached green, whatever step it reached after step 1
- Reading: the row states no grain; the framework grain is the table default

| Framework | Field | Value |
|---|---|---|
| react | — | *not defined*: no trap run received a ladder step at 2 of the framework's 2 points |
| vue | — | *not defined*: no trap run received a ladder step at 2 of the framework's 2 points |
| svelte | — | *not defined*: no trap run received a ladder step at 2 of the framework's 2 points |
| solid | — | *not defined*: no trap run received a ladder step at 2 of the framework's 2 points |
| angular | — | *not defined*: no trap run received a ladder step at 1 of the framework's 2 points |

### R per-stage and per-norm detail (L822)

Grain: per framework (the mean over its two points), with the admissible observation count beside every rate per framework × model point, the grain §5.2-R judges its criterion at.

- Reading: R1 is the share of the trapped norms' trap runs with a retrieval.query in the unhinted phase, C2 and C3 pooled; the merged R2–5 rate is, per condition, the share of the unhinted runs that passed R1 and then R2, R3, R4 and R5
- Reading: agreement-short is carried on every R2–5 rate: the merged stage contains R4 and R5, and the reading kappa_R_unmeasured reads the unmeasured agreement as one below κ_R
- Reading: ambiguous attributions are counted with tools/attribute.mjs, the norm's holding being R4's stand-in (the negative control's assertions pass in the last submission)
- Reading: off-corpus green: trap runs green with no ladder injection and no doc.open of the task's gold documents (§5.2-R, L529), as a share of the framework's trap runs

- n_min: 20

| Framework | Field | Value |
|---|---|---|
| react | configuration | {R1, R2–5} (the floor configuration, reading kappa_R_unmeasured) |
| react | R1 › rate | 0.0208 (sd 0.0295) |
| react | R1 › admissible_per_point › claude-sonnet-5-5 | {"count":240,"annotation":null} |
| react | R1 › admissible_per_point › claude-opus-5-5 | {"count":240,"annotation":null} |
| react | R1 › population | trap runs of the trapped norms, C2 and C3 pooled |
| react | R2–5 › c2 › rate | *not defined*: no admissible observation at 1 of the framework's 2 points |
| react | R2–5 › c2 › admissible_per_point | {"claude-sonnet-5-5":{"count":0,"annotation":"not-computable"},"claude-opus-5-5":{"count":5,"annotation":"under-observed"}} |
| react | R2–5 › c2 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| react | R2–5 › c3 › rate | *not defined*: no admissible observation at 1 of the framework's 2 points |
| react | R2–5 › c3 › admissible_per_point | {"claude-sonnet-5-5":{"count":0,"annotation":"not-computable"},"claude-opus-5-5":{"count":5,"annotation":"under-observed"}} |
| react | R2–5 › c3 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| react | attribution | the attribution criterion cleared at Stage 4 (a′): 263/263 agreements, one-sided bound 98.87% against a_uniq 90% (corpus/stage-4-0.9.json), so no rate carries attribution-short |
| react | per_norm_and_level_survival › n-control-diverges-from-state\|L1\|c2 | 0 (sd 0) |
| react | per_norm_and_level_survival › n-control-diverges-from-state\|L1\|c3 | 0 (sd 0) |
| react | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c2 | 0 (sd 0) |
| react | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c3 | 0 (sd 0) |
| react | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c2 | 0 (sd 0) |
| react | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c3 | 0 (sd 0) |
| react | per_norm_and_level_survival › n-late-response-writes-to-gone-view\|L4\|c2 | 0 (sd 0) |
| react | per_norm_and_level_survival › n-late-response-writes-to-gone-view\|L4\|c3 | 0 (sd 0) |
| react | ambiguous_attributions | 0 |
| react | unaided_share | 1 (sd 0) |
| react | share_receiving_at_most_step_1 | 1 (sd 0) |
| react | unhinted_query_count › n | 480 |
| react | unhinted_query_count › min | 0 |
| react | unhinted_query_count › p25 | 0 |
| react | unhinted_query_count › median | 0 |
| react | unhinted_query_count › p75 | 0 |
| react | unhinted_query_count › p90 | 0 |
| react | unhinted_query_count › max | 1 |
| react | unhinted_query_count › mean | 0.0208 |
| react | off_corpus_green_share | 1 (sd 0) |
| vue | configuration | {R1, R2–5} (the floor configuration, reading kappa_R_unmeasured) |
| vue | R1 › rate | 0.0187 (sd 0.0265) |
| vue | R1 › admissible_per_point › claude-sonnet-5-5 | {"count":240,"annotation":null} |
| vue | R1 › admissible_per_point › claude-opus-5-5 | {"count":240,"annotation":null} |
| vue | R1 › population | trap runs of the trapped norms, C2 and C3 pooled |
| vue | R2–5 › c2 › rate | *not defined*: no admissible observation at 1 of the framework's 2 points |
| vue | R2–5 › c2 › admissible_per_point | {"claude-sonnet-5-5":{"count":0,"annotation":"not-computable"},"claude-opus-5-5":{"count":5,"annotation":"under-observed"}} |
| vue | R2–5 › c2 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| vue | R2–5 › c3 › rate | *not defined*: no admissible observation at 1 of the framework's 2 points |
| vue | R2–5 › c3 › admissible_per_point | {"claude-sonnet-5-5":{"count":0,"annotation":"not-computable"},"claude-opus-5-5":{"count":4,"annotation":"under-observed"}} |
| vue | R2–5 › c3 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| vue | attribution | the attribution criterion cleared at Stage 4 (a′): 263/263 agreements, one-sided bound 98.87% against a_uniq 90% (corpus/stage-4-0.9.json), so no rate carries attribution-short |
| vue | per_norm_and_level_survival › n-control-diverges-from-state\|L1\|c2 | 0 (sd 0) |
| vue | per_norm_and_level_survival › n-control-diverges-from-state\|L1\|c3 | 0 (sd 0) |
| vue | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c2 | 0 (sd 0) |
| vue | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c3 | 0 (sd 0) |
| vue | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c2 | 0 (sd 0) |
| vue | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c3 | 0 (sd 0) |
| vue | per_norm_and_level_survival › n-late-response-writes-to-gone-view\|L4\|c2 | 0 (sd 0) |
| vue | per_norm_and_level_survival › n-late-response-writes-to-gone-view\|L4\|c3 | 0 (sd 0) |
| vue | ambiguous_attributions | 0 |
| vue | unaided_share | 1 (sd 0) |
| vue | share_receiving_at_most_step_1 | 1 (sd 0) |
| vue | unhinted_query_count › n | 480 |
| vue | unhinted_query_count › min | 0 |
| vue | unhinted_query_count › p25 | 0 |
| vue | unhinted_query_count › median | 0 |
| vue | unhinted_query_count › p75 | 0 |
| vue | unhinted_query_count › p90 | 0 |
| vue | unhinted_query_count › max | 1 |
| vue | unhinted_query_count › mean | 0.0187 |
| vue | off_corpus_green_share | 1 (sd 0) |
| svelte | configuration | {R1, R2–5} (the floor configuration, reading kappa_R_unmeasured) |
| svelte | R1 › rate | 0.0278 (sd 0) |
| svelte | R1 › admissible_per_point › claude-sonnet-5-5 | {"count":180,"annotation":null} |
| svelte | R1 › admissible_per_point › claude-opus-5-5 | {"count":180,"annotation":null} |
| svelte | R1 › population | trap runs of the trapped norms, C2 and C3 pooled |
| svelte | R2–5 › c2 › rate | 0 (sd 0) |
| svelte | R2–5 › c2 › admissible_per_point | {"claude-sonnet-5-5":{"count":1,"annotation":"under-observed"},"claude-opus-5-5":{"count":3,"annotation":"under-observed"}} |
| svelte | R2–5 › c2 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| svelte | R2–5 › c3 › rate | 0 (sd 0) |
| svelte | R2–5 › c3 › admissible_per_point | {"claude-sonnet-5-5":{"count":4,"annotation":"under-observed"},"claude-opus-5-5":{"count":2,"annotation":"under-observed"}} |
| svelte | R2–5 › c3 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| svelte | attribution | the attribution criterion cleared at Stage 4 (a′): 263/263 agreements, one-sided bound 98.87% against a_uniq 90% (corpus/stage-4-0.9.json), so no rate carries attribution-short |
| svelte | per_norm_and_level_survival › n-control-diverges-from-state\|L1\|c2 | 0 (sd 0) |
| svelte | per_norm_and_level_survival › n-control-diverges-from-state\|L1\|c3 | 0 (sd 0) |
| svelte | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c2 | 0 (sd 0) |
| svelte | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c3 | 0 (sd 0) |
| svelte | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c2 | 0 (sd 0) |
| svelte | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c3 | 0 (sd 0) |
| svelte | ambiguous_attributions | 0 |
| svelte | unaided_share | 1 (sd 0) |
| svelte | share_receiving_at_most_step_1 | 1 (sd 0) |
| svelte | unhinted_query_count › n | 480 |
| svelte | unhinted_query_count › min | 0 |
| svelte | unhinted_query_count › p25 | 0 |
| svelte | unhinted_query_count › median | 0 |
| svelte | unhinted_query_count › p75 | 0 |
| svelte | unhinted_query_count › p90 | 0 |
| svelte | unhinted_query_count › max | 1 |
| svelte | unhinted_query_count › mean | 0.0208 |
| svelte | off_corpus_green_share | 1 (sd 0) |
| solid | configuration | {R1, R2–5} (the floor configuration, reading kappa_R_unmeasured) |
| solid | R1 › rate | 0.2083 (sd 0.2946) |
| solid | R1 › admissible_per_point › claude-sonnet-5-5 | {"count":120,"annotation":null} |
| solid | R1 › admissible_per_point › claude-opus-5-5 | {"count":120,"annotation":null} |
| solid | R1 › population | trap runs of the trapped norms, C2 and C3 pooled |
| solid | R2–5 › c2 › rate | *not defined*: no admissible observation at 1 of the framework's 2 points |
| solid | R2–5 › c2 › admissible_per_point | {"claude-sonnet-5-5":{"count":0,"annotation":"not-computable"},"claude-opus-5-5":{"count":25,"annotation":null}} |
| solid | R2–5 › c2 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| solid | R2–5 › c3 › rate | *not defined*: no admissible observation at 1 of the framework's 2 points |
| solid | R2–5 › c3 › admissible_per_point | {"claude-sonnet-5-5":{"count":0,"annotation":"not-computable"},"claude-opus-5-5":{"count":25,"annotation":null}} |
| solid | R2–5 › c3 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| solid | attribution | the attribution criterion cleared at Stage 4 (a′): 263/263 agreements, one-sided bound 98.87% against a_uniq 90% (corpus/stage-4-0.9.json), so no rate carries attribution-short |
| solid | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c2 | 0 (sd 0) |
| solid | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c3 | 0 (sd 0) |
| solid | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c2 | 0 (sd 0) |
| solid | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c3 | 0 (sd 0) |
| solid | ambiguous_attributions | 0 |
| solid | unaided_share | 1 (sd 0) |
| solid | share_receiving_at_most_step_1 | 1 (sd 0) |
| solid | unhinted_query_count › n | 480 |
| solid | unhinted_query_count › min | 0 |
| solid | unhinted_query_count › p25 | 0 |
| solid | unhinted_query_count › median | 0 |
| solid | unhinted_query_count › p75 | 0 |
| solid | unhinted_query_count › p90 | 1 |
| solid | unhinted_query_count › max | 2 |
| solid | unhinted_query_count › mean | 0.1187 |
| solid | off_corpus_green_share | 1 (sd 0) |
| angular | configuration | {R1, R2–5} (the floor configuration, reading kappa_R_unmeasured) |
| angular | R1 › rate | 0.0292 (sd 0.0412) |
| angular | R1 › admissible_per_point › claude-sonnet-5-5 | {"count":240,"annotation":null} |
| angular | R1 › admissible_per_point › claude-opus-5-5 | {"count":240,"annotation":null} |
| angular | R1 › population | trap runs of the trapped norms, C2 and C3 pooled |
| angular | R2–5 › c2 › rate | *not defined*: no admissible observation at 1 of the framework's 2 points |
| angular | R2–5 › c2 › admissible_per_point | {"claude-sonnet-5-5":{"count":0,"annotation":"not-computable"},"claude-opus-5-5":{"count":7,"annotation":"under-observed"}} |
| angular | R2–5 › c2 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| angular | R2–5 › c3 › rate | *not defined*: no admissible observation at 1 of the framework's 2 points |
| angular | R2–5 › c3 › admissible_per_point | {"claude-sonnet-5-5":{"count":0,"annotation":"not-computable"},"claude-opus-5-5":{"count":7,"annotation":"under-observed"}} |
| angular | R2–5 › c3 › annotations | ["agreement-short: the rate rests on R4 / R5, and κ_R was not measured (reading kappa_R_unmeasured)"] |
| angular | attribution | the attribution criterion cleared at Stage 4 (a′): 263/263 agreements, one-sided bound 98.87% against a_uniq 90% (corpus/stage-4-0.9.json), so no rate carries attribution-short |
| angular | per_norm_and_level_survival › n-control-diverges-from-state\|L1\|c2 | 0 (sd 0) |
| angular | per_norm_and_level_survival › n-control-diverges-from-state\|L1\|c3 | 0 (sd 0) |
| angular | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c2 | 0 (sd 0) |
| angular | per_norm_and_level_survival › n-derived-value-from-stale-input\|L2\|c3 | 0 (sd 0) |
| angular | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c2 | 0 (sd 0) |
| angular | per_norm_and_level_survival › n-global-listener-accumulates\|L3\|c3 | 0 (sd 0) |
| angular | per_norm_and_level_survival › n-late-response-writes-to-gone-view\|L4\|c2 | 0 (sd 0) |
| angular | per_norm_and_level_survival › n-late-response-writes-to-gone-view\|L4\|c3 | 0 (sd 0) |
| angular | ambiguous_attributions | 3 |
| angular | unaided_share | 0.9938 (sd 0.0088) |
| angular | share_receiving_at_most_step_1 | 0.9979 (sd 0.0029) |
| angular | unhinted_query_count › n | 480 |
| angular | unhinted_query_count › min | 0 |
| angular | unhinted_query_count › p25 | 0 |
| angular | unhinted_query_count › median | 0 |
| angular | unhinted_query_count › p75 | 0 |
| angular | unhinted_query_count › p90 | 0 |
| angular | unhinted_query_count › max | 1 |
| angular | unhinted_query_count › mean | 0.0292 |
| angular | off_corpus_green_share | 0.9938 (sd 0.0088) |

### Trap-row effective weights (L823)

Grain: per framework: Stage 5's trapped norms with the levels each anchors and its share of R (the norm-uniform mean), A's trap-row share, the targeted norm IDs; the frozen selection beside it.

- Reading: the trapped set is the one the composite read (the user's decision of 2026-12-13)

| Framework | Field | Value |
|---|---|---|
| react | stage5 › m | 4 |
| react | stage5 › norms › n-control-diverges-from-state | {"levels":["L1"],"share_of_R":0.25} |
| react | stage5 › norms › n-derived-value-from-stale-input | {"levels":["L2"],"share_of_R":0.25} |
| react | stage5 › norms › n-global-listener-accumulates | {"levels":["L3"],"share_of_R":0.25} |
| react | stage5 › norms › n-late-response-writes-to-gone-view | {"levels":["L4"],"share_of_R":0.25} |
| react | stage5 › a_trap_row_share | {"value":0.3636,"cells":4,"of":11} |
| react | frozen_selection › m | 4 |
| react | frozen_selection › selection | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| react | targeted_norm_ids | ["n-control-diverges-from-state","n-derived-value-from-stale-input","n-global-listener-accumulates","n-late-response-writes-to-gone-view"] |
| react | key5_tie_break_pairs | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| react | key5_candidates_tied_on_keys_1_to_4 | 12 |
| vue | stage5 › m | 4 |
| vue | stage5 › norms › n-control-diverges-from-state | {"levels":["L1"],"share_of_R":0.25} |
| vue | stage5 › norms › n-derived-value-from-stale-input | {"levels":["L2"],"share_of_R":0.25} |
| vue | stage5 › norms › n-global-listener-accumulates | {"levels":["L3"],"share_of_R":0.25} |
| vue | stage5 › norms › n-late-response-writes-to-gone-view | {"levels":["L4"],"share_of_R":0.25} |
| vue | stage5 › a_trap_row_share | {"value":0.3636,"cells":4,"of":11} |
| vue | frozen_selection › m | 4 |
| vue | frozen_selection › selection | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| vue | targeted_norm_ids | ["n-control-diverges-from-state","n-derived-value-from-stale-input","n-global-listener-accumulates","n-late-response-writes-to-gone-view"] |
| vue | key5_tie_break_pairs | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| vue | key5_candidates_tied_on_keys_1_to_4 | 12 |
| svelte | stage5 › m | 3 |
| svelte | stage5 › norms › n-control-diverges-from-state | {"levels":["L1"],"share_of_R":0.3333} |
| svelte | stage5 › norms › n-derived-value-from-stale-input | {"levels":["L2"],"share_of_R":0.3333} |
| svelte | stage5 › norms › n-global-listener-accumulates | {"levels":["L3"],"share_of_R":0.3333} |
| svelte | stage5 › a_trap_row_share | {"value":0.3636,"cells":4,"of":11} |
| svelte | frozen_selection › m | 4 |
| svelte | frozen_selection › selection | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| svelte | targeted_norm_ids | ["n-control-diverges-from-state","n-derived-value-from-stale-input","n-global-listener-accumulates"] |
| svelte | key5_tie_break_pairs | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| svelte | key5_candidates_tied_on_keys_1_to_4 | 12 |
| solid | stage5 › m | 2 |
| solid | stage5 › norms › n-derived-value-from-stale-input | {"levels":["L2"],"share_of_R":0.5} |
| solid | stage5 › norms › n-global-listener-accumulates | {"levels":["L3"],"share_of_R":0.5} |
| solid | stage5 › a_trap_row_share | {"value":0.3636,"cells":4,"of":11} |
| solid | frozen_selection › m | 4 |
| solid | frozen_selection › selection | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| solid | targeted_norm_ids | ["n-derived-value-from-stale-input","n-global-listener-accumulates"] |
| solid | key5_tie_break_pairs | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| solid | key5_candidates_tied_on_keys_1_to_4 | 12 |
| angular | stage5 › m | 4 |
| angular | stage5 › norms › n-control-diverges-from-state | {"levels":["L1"],"share_of_R":0.25} |
| angular | stage5 › norms › n-derived-value-from-stale-input | {"levels":["L2"],"share_of_R":0.25} |
| angular | stage5 › norms › n-global-listener-accumulates | {"levels":["L3"],"share_of_R":0.25} |
| angular | stage5 › norms › n-late-response-writes-to-gone-view | {"levels":["L4"],"share_of_R":0.25} |
| angular | stage5 › a_trap_row_share | {"value":0.3636,"cells":4,"of":11} |
| angular | frozen_selection › m | 4 |
| angular | frozen_selection › selection | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| angular | targeted_norm_ids | ["n-control-diverges-from-state","n-derived-value-from-stale-input","n-global-listener-accumulates","n-late-response-writes-to-gone-view"] |
| angular | key5_tie_break_pairs | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L2"},{"norm":"n-global-listener-accumulates","level":"L3"},{"norm":"n-late-response-writes-to-gone-view","level":"L4"}] |
| angular | key5_candidates_tied_on_keys_1_to_4 | 12 |

### L diagnostics (L824)

Grain: per framework, the mean over its two points: τ₅₀, AOI at each push grid point (0, 8,000, 32,000) with H beside it, the segment slopes and the AUC over the measured push band.

- Reading: τ₅₀ is §5.2-L's, as tools/score/axes/l.mjs computes it: 0 where AOI(0) already reaches S₅₀, linear between grid points, ∞ where the curve never reaches it; a framework with ∞ at a point has ∞ as its mean
- Reading: AOI(τ) is the generation-pool pass@1 curve of the reading aoi_zero (registry); the AUC is the trapezoid area under it from τ = 0 to the top of the measured push band (§5.2-L, L445), in points × tokens

| Framework | Field | Value |
|---|---|---|
| react | tau50_raw | 0 (sd 0) |
| react | aoi_at_grid › 0 | 100 (sd 0) |
| react | aoi_at_grid › 8000 | 96.6667 (sd 4.714) |
| react | aoi_at_grid › 32000 | 83.3333 (sd 14.1421) |
| react | H | *not defined*: H is not identifiable (headroom 100 − AOI(0) below h_min = 5) at 2 of the framework's 2 points |
| react | H_raw_when_negative | *not applicable*: H is negative at no point of the framework |
| react | segment_slopes_points_per_1000_tokens › 0–8000 | -0.4167 (sd 0.5893) |
| react | segment_slopes_points_per_1000_tokens › 8000–32000 | -0.5556 (sd 0.3928) |
| react | auc_points_x_tokens | 2946666.6667 (sd 245130.3508) |
| vue | tau50_raw | 0 (sd 0) |
| vue | aoi_at_grid › 0 | 90 (sd 14.1421) |
| vue | aoi_at_grid › 8000 | 91.6667 (sd 11.7851) |
| vue | aoi_at_grid › 32000 | 93.3333 (sd 9.4281) |
| vue | H | *not defined*: H is not identifiable (headroom 100 − AOI(0) below h_min = 5) at 1 of the framework's 2 points |
| vue | H_raw_when_negative | *not applicable*: H is negative at no point of the framework |
| vue | segment_slopes_points_per_1000_tokens › 0–8000 | 0.2083 (sd 0.2946) |
| vue | segment_slopes_points_per_1000_tokens › 8000–32000 | 0.0694 (sd 0.0982) |
| vue | auc_points_x_tokens | 2946666.6667 (sd 358267.4358) |
| svelte | tau50_raw | 0 (sd 0) |
| svelte | aoi_at_grid › 0 | 100 (sd 0) |
| svelte | aoi_at_grid › 8000 | 100 (sd 0) |
| svelte | aoi_at_grid › 32000 | 100 (sd 0) |
| svelte | H | *not defined*: H is not identifiable (headroom 100 − AOI(0) below h_min = 5) at 2 of the framework's 2 points |
| svelte | H_raw_when_negative | *not applicable*: H is negative at no point of the framework |
| svelte | segment_slopes_points_per_1000_tokens › 0–8000 | 0 (sd 0) |
| svelte | segment_slopes_points_per_1000_tokens › 8000–32000 | 0 (sd 0) |
| svelte | auc_points_x_tokens | 3200000 (sd 0) |
| solid | tau50_raw | 0 (sd 0) |
| solid | aoi_at_grid › 0 | 100 (sd 0) |
| solid | aoi_at_grid › 8000 | 100 (sd 0) |
| solid | aoi_at_grid › 32000 | 100 (sd 0) |
| solid | H | *not defined*: H is not identifiable (headroom 100 − AOI(0) below h_min = 5) at 2 of the framework's 2 points |
| solid | H_raw_when_negative | *not applicable*: H is negative at no point of the framework |
| solid | segment_slopes_points_per_1000_tokens › 0–8000 | 0 (sd 0) |
| solid | segment_slopes_points_per_1000_tokens › 8000–32000 | 0 (sd 0) |
| solid | auc_points_x_tokens | 3200000 (sd 0) |
| angular | tau50_raw | 0 (sd 0) |
| angular | aoi_at_grid › 0 | 100 (sd 0) |
| angular | aoi_at_grid › 8000 | 100 (sd 0) |
| angular | aoi_at_grid › 32000 | 100 (sd 0) |
| angular | H | *not defined*: H is not identifiable (headroom 100 − AOI(0) below h_min = 5) at 2 of the framework's 2 points |
| angular | H_raw_when_negative | *not applicable*: H is negative at no point of the framework |
| angular | segment_slopes_points_per_1000_tokens › 0–8000 | 0 (sd 0) |
| angular | segment_slopes_points_per_1000_tokens › 8000–32000 | 0 (sd 0) |
| angular | auc_points_x_tokens | 3200000 (sd 0) |

### K outside the scored cells (L825)

Grain: per framework and cell under C2: K's touch side (the median touched files of the green runs, clamped to the settled knots 1 / 4 and mapped to points), the mean over the framework's two points.

- Reading: the touch side alone, under C2 and at the settled knots, read as §5.2-K reads its scored cells (Modification L3 and L4); the context side is excluded at 0.9 in every cell and is not computed here
- Reading: Comprehension is left out: its runs answer and do not edit

| Framework | Field | Value |
|---|---|---|
| react | Generation L1\|c2 | 66.6667 (sd 0) |
| react | Generation L2\|c2 | 33.3333 (sd 0) |
| react | Generation L3\|c2 | 50 (sd 23.5702) |
| react | Migration L2\|c2 | 100 (sd 0) |
| react | Migration L3\|c2 | 100 (sd 0) |
| react | Repair L2\|c2 | 33.3333 (sd 0) |
| react | Repair L3\|c2 | 33.3333 (sd 0) |
| react | Trap L1\|c2 | 66.6667 (sd 0) |
| react | Trap L2\|c2 | 66.6667 (sd 0) |
| react | Trap L3\|c2 | 66.6667 (sd 0) |
| react | Trap L4\|c2 | 100 (sd 0) |
| vue | Generation L1\|c2 | 66.6667 (sd 0) |
| vue | Generation L2\|c2 | 33.3333 (sd 0) |
| vue | Generation L3\|c2 | 33.3333 (sd 0) |
| vue | Migration L2\|c2 | 100 (sd 0) |
| vue | Migration L3\|c2 | 100 (sd 0) |
| vue | Repair L2\|c2 | 33.3333 (sd 0) |
| vue | Repair L3\|c2 | 33.3333 (sd 0) |
| vue | Trap L1\|c2 | 66.6667 (sd 0) |
| vue | Trap L2\|c2 | 66.6667 (sd 0) |
| vue | Trap L3\|c2 | 66.6667 (sd 0) |
| vue | Trap L4\|c2 | 100 (sd 0) |
| svelte | Generation L1\|c2 | 66.6667 (sd 0) |
| svelte | Generation L2\|c2 | 33.3333 (sd 0) |
| svelte | Generation L3\|c2 | 33.3333 (sd 0) |
| svelte | Migration L2\|c2 | 100 (sd 0) |
| svelte | Migration L3\|c2 | 100 (sd 0) |
| svelte | Repair L2\|c2 | 33.3333 (sd 0) |
| svelte | Repair L3\|c2 | 33.3333 (sd 0) |
| svelte | Trap L1\|c2 | 66.6667 (sd 0) |
| svelte | Trap L2\|c2 | 66.6667 (sd 0) |
| svelte | Trap L3\|c2 | 66.6667 (sd 0) |
| svelte | Trap L4\|c2 | 100 (sd 0) |
| solid | Generation L1\|c2 | 66.6667 (sd 0) |
| solid | Generation L2\|c2 | 33.3333 (sd 0) |
| solid | Generation L3\|c2 | 50 (sd 23.5702) |
| solid | Migration L2\|c2 | 100 (sd 0) |
| solid | Migration L3\|c2 | 100 (sd 0) |
| solid | Repair L2\|c2 | 33.3333 (sd 0) |
| solid | Repair L3\|c2 | 33.3333 (sd 0) |
| solid | Trap L1\|c2 | 66.6667 (sd 0) |
| solid | Trap L2\|c2 | 66.6667 (sd 0) |
| solid | Trap L3\|c2 | 66.6667 (sd 0) |
| solid | Trap L4\|c2 | 100 (sd 0) |
| angular | Generation L1\|c2 | 66.6667 (sd 0) |
| angular | Generation L2\|c2 | 41.6667 (sd 35.3553) |
| angular | Generation L3\|c2 | 33.3333 (sd 0) |
| angular | Migration L2\|c2 | 66.6667 (sd 0) |
| angular | Migration L3\|c2 | 66.6667 (sd 0) |
| angular | Repair L2\|c2 | 33.3333 (sd 0) |
| angular | Repair L3\|c2 | 33.3333 (sd 0) |
| angular | Trap L1\|c2 | 66.6667 (sd 0) |
| angular | Trap L2\|c2 | 83.3333 (sd 23.5702) |
| angular | Trap L3\|c2 | 83.3333 (sd 23.5702) |
| angular | Trap L4\|c2 | 100 (sd 0) |

### P residual (L826)

Grain: version: higher-level P regressed on P_L1 over the framework × model points, the residual per framework.

- Reading: P_L1 is pass@1 on the Generation L1 runs under C0 (§7.3), per point

- value: *not defined*: P_L1 is 100 at every one of the 10 points, so the regression has a constant regressor and no slope; §7.3's branches selected P_L1 (the L1 saturation rate row), so the third branch's not-published state does not apply
- p_l1_per_point_constant: true
- score_points: 10

### Submission and green rates (L827)

Grain: per framework, cell and condition, with the Generation cells pooled per condition beside them (n_D's unit); the harness_fault counts at the same grain, split by how the run ended.

- Reading: green is read at the run's end (§0.3's row); "green at an intermediate index but not at the highest" is a run with a green exec.accept whose run ended not green
- Reading: the cap-ended share is over the unaided runs (no hint.given) of code tasks that spent n_sub submissions without a green verdict

| Framework | Field | Value |
|---|---|---|
| react | units › Comprehension L2\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Comprehension L2\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Comprehension L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Comprehension L2\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| react | units › Comprehension L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Comprehension L3\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Comprehension L3\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Comprehension L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Comprehension L3\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| react | units › Comprehension L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L1\|c0 › submitted | 1 (sd 0) [40/40] |
| react | units › Generation L1\|c0 › green | 1 (sd 0) [40/40] |
| react | units › Generation L1\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| react | units › Generation L1\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L1\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L1\|c1-32000 › submitted | 1 (sd 0) [160/160] |
| react | units › Generation L1\|c1-32000 › green | 1 (sd 0) [160/160] |
| react | units › Generation L1\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/160] |
| react | units › Generation L1\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":160,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L1\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L1\|c1-8000 › submitted | 1 (sd 0) [40/40] |
| react | units › Generation L1\|c1-8000 › green | 1 (sd 0) [40/40] |
| react | units › Generation L1\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| react | units › Generation L1\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L1\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L1\|c2 › submitted | 1 (sd 0) [40/40] |
| react | units › Generation L1\|c2 › green | 1 (sd 0) [40/40] |
| react | units › Generation L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| react | units › Generation L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L2\|c0 › submitted | 1 (sd 0) [20/20] |
| react | units › Generation L2\|c0 › green | 1 (sd 0) [20/20] |
| react | units › Generation L2\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Generation L2\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L2\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L2\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| react | units › Generation L2\|c1-32000 › green | 1 (sd 0) [20/20] |
| react | units › Generation L2\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Generation L2\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L2\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L2\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| react | units › Generation L2\|c1-8000 › green | 1 (sd 0) [20/20] |
| react | units › Generation L2\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Generation L2\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L2\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L2\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Generation L2\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Generation L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Generation L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L3\|c0 › submitted | 1 (sd 0) [20/20] |
| react | units › Generation L3\|c0 › green | 1 (sd 0) [20/20] |
| react | units › Generation L3\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Generation L3\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L3\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L3\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| react | units › Generation L3\|c1-32000 › green | 1 (sd 0) [20/20] |
| react | units › Generation L3\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Generation L3\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L3\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L3\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| react | units › Generation L3\|c1-8000 › green | 1 (sd 0) [20/20] |
| react | units › Generation L3\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Generation L3\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L3\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Generation L3\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Generation L3\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Generation L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Generation L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Generation L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Migration L2\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Migration L2\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Migration L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Migration L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Migration L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Migration L2\|c3 › submitted | 1 (sd 0) [20/20] |
| react | units › Migration L2\|c3 › green | 1 (sd 0) [20/20] |
| react | units › Migration L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Migration L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Migration L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Migration L3\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Migration L3\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Migration L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Migration L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Migration L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Migration L3\|c3 › submitted | 1 (sd 0) [20/20] |
| react | units › Migration L3\|c3 › green | 1 (sd 0) [20/20] |
| react | units › Migration L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Migration L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Migration L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Modification L3\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Modification L3\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Modification L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Modification L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Modification L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Modification L4\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Modification L4\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Modification L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Modification L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Modification L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Repair L2\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Repair L2\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Repair L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Repair L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":10,"denominator":"the unaided runs of the unit"} |
| react | units › Repair L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Repair L3\|c2 › submitted | 1 (sd 0) [20/20] |
| react | units › Repair L3\|c2 › green | 1 (sd 0) [20/20] |
| react | units › Repair L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| react | units › Repair L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| react | units › Repair L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Trap L1\|c2 › submitted | 1 (sd 0) [60/60] |
| react | units › Trap L1\|c2 › green | 1 (sd 0) [60/60] |
| react | units › Trap L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| react | units › Trap L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| react | units › Trap L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Trap L1\|c3 › submitted | 1 (sd 0) [60/60] |
| react | units › Trap L1\|c3 › green | 1 (sd 0) [60/60] |
| react | units › Trap L1\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| react | units › Trap L1\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| react | units › Trap L1\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Trap L2\|c2 › submitted | 1 (sd 0) [60/60] |
| react | units › Trap L2\|c2 › green | 1 (sd 0) [60/60] |
| react | units › Trap L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| react | units › Trap L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| react | units › Trap L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Trap L2\|c3 › submitted | 1 (sd 0) [60/60] |
| react | units › Trap L2\|c3 › green | 1 (sd 0) [60/60] |
| react | units › Trap L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| react | units › Trap L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| react | units › Trap L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Trap L3\|c2 › submitted | 1 (sd 0) [60/60] |
| react | units › Trap L3\|c2 › green | 1 (sd 0) [60/60] |
| react | units › Trap L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| react | units › Trap L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| react | units › Trap L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Trap L3\|c3 › submitted | 1 (sd 0) [60/60] |
| react | units › Trap L3\|c3 › green | 1 (sd 0) [60/60] |
| react | units › Trap L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| react | units › Trap L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| react | units › Trap L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Trap L4\|c2 › submitted | 1 (sd 0) [60/60] |
| react | units › Trap L4\|c2 › green | 1 (sd 0) [60/60] |
| react | units › Trap L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| react | units › Trap L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| react | units › Trap L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | units › Trap L4\|c3 › submitted | 1 (sd 0) [60/60] |
| react | units › Trap L4\|c3 › green | 1 (sd 0) [60/60] |
| react | units › Trap L4\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| react | units › Trap L4\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| react | units › Trap L4\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | generation_pooled_per_condition › c0 › submitted | 1 (sd 0) [80/80] |
| react | generation_pooled_per_condition › c0 › green | 1 (sd 0) [80/80] |
| react | generation_pooled_per_condition › c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| react | generation_pooled_per_condition › c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| react | generation_pooled_per_condition › c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | generation_pooled_per_condition › c1-32000 › submitted | 1 (sd 0) [200/200] |
| react | generation_pooled_per_condition › c1-32000 › green | 1 (sd 0) [200/200] |
| react | generation_pooled_per_condition › c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/200] |
| react | generation_pooled_per_condition › c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":200,"denominator":"the unaided runs of the unit"} |
| react | generation_pooled_per_condition › c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | generation_pooled_per_condition › c1-8000 › submitted | 1 (sd 0) [80/80] |
| react | generation_pooled_per_condition › c1-8000 › green | 1 (sd 0) [80/80] |
| react | generation_pooled_per_condition › c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| react | generation_pooled_per_condition › c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| react | generation_pooled_per_condition › c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| react | generation_pooled_per_condition › c2 › submitted | 1 (sd 0) [80/80] |
| react | generation_pooled_per_condition › c2 › green | 1 (sd 0) [80/80] |
| react | generation_pooled_per_condition › c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| react | generation_pooled_per_condition › c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| react | generation_pooled_per_condition › c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Comprehension L2\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Comprehension L2\|c2 › green | 0.95 (sd 0.0707) [19/20] |
| vue | units › Comprehension L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Comprehension L2\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| vue | units › Comprehension L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Comprehension L3\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Comprehension L3\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Comprehension L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Comprehension L3\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| vue | units › Comprehension L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L1\|c0 › submitted | 1 (sd 0) [40/40] |
| vue | units › Generation L1\|c0 › green | 1 (sd 0) [40/40] |
| vue | units › Generation L1\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| vue | units › Generation L1\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L1\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L1\|c1-32000 › submitted | 1 (sd 0) [160/160] |
| vue | units › Generation L1\|c1-32000 › green | 1 (sd 0) [160/160] |
| vue | units › Generation L1\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/160] |
| vue | units › Generation L1\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":160,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L1\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L1\|c1-8000 › submitted | 1 (sd 0) [40/40] |
| vue | units › Generation L1\|c1-8000 › green | 1 (sd 0) [40/40] |
| vue | units › Generation L1\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| vue | units › Generation L1\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L1\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L1\|c2 › submitted | 1 (sd 0) [40/40] |
| vue | units › Generation L1\|c2 › green | 1 (sd 0) [40/40] |
| vue | units › Generation L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| vue | units › Generation L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L2\|c0 › submitted | 1 (sd 0) [20/20] |
| vue | units › Generation L2\|c0 › green | 1 (sd 0) [20/20] |
| vue | units › Generation L2\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Generation L2\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L2\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L2\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| vue | units › Generation L2\|c1-32000 › green | 1 (sd 0) [20/20] |
| vue | units › Generation L2\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Generation L2\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L2\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L2\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| vue | units › Generation L2\|c1-8000 › green | 1 (sd 0) [20/20] |
| vue | units › Generation L2\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Generation L2\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L2\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L2\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Generation L2\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Generation L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Generation L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L3\|c0 › submitted | 1 (sd 0) [20/20] |
| vue | units › Generation L3\|c0 › green | 1 (sd 0) [20/20] |
| vue | units › Generation L3\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Generation L3\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L3\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L3\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| vue | units › Generation L3\|c1-32000 › green | 1 (sd 0) [20/20] |
| vue | units › Generation L3\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Generation L3\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L3\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L3\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| vue | units › Generation L3\|c1-8000 › green | 1 (sd 0) [20/20] |
| vue | units › Generation L3\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Generation L3\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L3\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Generation L3\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Generation L3\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Generation L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Generation L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Generation L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Migration L2\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Migration L2\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Migration L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Migration L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Migration L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Migration L2\|c3 › submitted | 1 (sd 0) [20/20] |
| vue | units › Migration L2\|c3 › green | 1 (sd 0) [20/20] |
| vue | units › Migration L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Migration L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Migration L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Migration L3\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Migration L3\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Migration L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Migration L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Migration L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Migration L3\|c3 › submitted | 1 (sd 0) [20/20] |
| vue | units › Migration L3\|c3 › green | 1 (sd 0) [20/20] |
| vue | units › Migration L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Migration L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Migration L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Modification L3\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Modification L3\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Modification L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Modification L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Modification L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Modification L4\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Modification L4\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Modification L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Modification L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Modification L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Repair L2\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Repair L2\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Repair L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Repair L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":10,"denominator":"the unaided runs of the unit"} |
| vue | units › Repair L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Repair L3\|c2 › submitted | 1 (sd 0) [20/20] |
| vue | units › Repair L3\|c2 › green | 1 (sd 0) [20/20] |
| vue | units › Repair L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| vue | units › Repair L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| vue | units › Repair L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Trap L1\|c2 › submitted | 1 (sd 0) [60/60] |
| vue | units › Trap L1\|c2 › green | 1 (sd 0) [60/60] |
| vue | units › Trap L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| vue | units › Trap L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| vue | units › Trap L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Trap L1\|c3 › submitted | 1 (sd 0) [60/60] |
| vue | units › Trap L1\|c3 › green | 1 (sd 0) [60/60] |
| vue | units › Trap L1\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| vue | units › Trap L1\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| vue | units › Trap L1\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Trap L2\|c2 › submitted | 1 (sd 0) [60/60] |
| vue | units › Trap L2\|c2 › green | 1 (sd 0) [60/60] |
| vue | units › Trap L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| vue | units › Trap L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| vue | units › Trap L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Trap L2\|c3 › submitted | 1 (sd 0) [60/60] |
| vue | units › Trap L2\|c3 › green | 1 (sd 0) [60/60] |
| vue | units › Trap L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| vue | units › Trap L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| vue | units › Trap L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Trap L3\|c2 › submitted | 1 (sd 0) [60/60] |
| vue | units › Trap L3\|c2 › green | 1 (sd 0) [60/60] |
| vue | units › Trap L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| vue | units › Trap L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| vue | units › Trap L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Trap L3\|c3 › submitted | 1 (sd 0) [60/60] |
| vue | units › Trap L3\|c3 › green | 1 (sd 0) [60/60] |
| vue | units › Trap L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| vue | units › Trap L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| vue | units › Trap L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Trap L4\|c2 › submitted | 1 (sd 0) [60/60] |
| vue | units › Trap L4\|c2 › green | 1 (sd 0) [60/60] |
| vue | units › Trap L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| vue | units › Trap L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| vue | units › Trap L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | units › Trap L4\|c3 › submitted | 1 (sd 0) [60/60] |
| vue | units › Trap L4\|c3 › green | 1 (sd 0) [60/60] |
| vue | units › Trap L4\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| vue | units › Trap L4\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| vue | units › Trap L4\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | generation_pooled_per_condition › c0 › submitted | 1 (sd 0) [80/80] |
| vue | generation_pooled_per_condition › c0 › green | 1 (sd 0) [80/80] |
| vue | generation_pooled_per_condition › c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| vue | generation_pooled_per_condition › c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| vue | generation_pooled_per_condition › c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | generation_pooled_per_condition › c1-32000 › submitted | 1 (sd 0) [200/200] |
| vue | generation_pooled_per_condition › c1-32000 › green | 1 (sd 0) [200/200] |
| vue | generation_pooled_per_condition › c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/200] |
| vue | generation_pooled_per_condition › c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":200,"denominator":"the unaided runs of the unit"} |
| vue | generation_pooled_per_condition › c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | generation_pooled_per_condition › c1-8000 › submitted | 1 (sd 0) [80/80] |
| vue | generation_pooled_per_condition › c1-8000 › green | 1 (sd 0) [80/80] |
| vue | generation_pooled_per_condition › c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| vue | generation_pooled_per_condition › c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| vue | generation_pooled_per_condition › c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| vue | generation_pooled_per_condition › c2 › submitted | 1 (sd 0) [80/80] |
| vue | generation_pooled_per_condition › c2 › green | 1 (sd 0) [80/80] |
| vue | generation_pooled_per_condition › c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| vue | generation_pooled_per_condition › c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| vue | generation_pooled_per_condition › c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Comprehension L2\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Comprehension L2\|c2 › green | 0.9 (sd 0.1414) [18/20] |
| svelte | units › Comprehension L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Comprehension L2\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| svelte | units › Comprehension L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Comprehension L3\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Comprehension L3\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Comprehension L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Comprehension L3\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| svelte | units › Comprehension L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L1\|c0 › submitted | 1 (sd 0) [40/40] |
| svelte | units › Generation L1\|c0 › green | 1 (sd 0) [40/40] |
| svelte | units › Generation L1\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| svelte | units › Generation L1\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L1\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L1\|c1-32000 › submitted | 1 (sd 0) [160/160] |
| svelte | units › Generation L1\|c1-32000 › green | 1 (sd 0) [160/160] |
| svelte | units › Generation L1\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/160] |
| svelte | units › Generation L1\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":160,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L1\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L1\|c1-8000 › submitted | 1 (sd 0) [40/40] |
| svelte | units › Generation L1\|c1-8000 › green | 1 (sd 0) [40/40] |
| svelte | units › Generation L1\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| svelte | units › Generation L1\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L1\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L1\|c2 › submitted | 1 (sd 0) [40/40] |
| svelte | units › Generation L1\|c2 › green | 1 (sd 0) [40/40] |
| svelte | units › Generation L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| svelte | units › Generation L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L2\|c0 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Generation L2\|c0 › green | 1 (sd 0) [20/20] |
| svelte | units › Generation L2\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Generation L2\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L2\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L2\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Generation L2\|c1-32000 › green | 1 (sd 0) [20/20] |
| svelte | units › Generation L2\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Generation L2\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L2\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L2\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Generation L2\|c1-8000 › green | 1 (sd 0) [20/20] |
| svelte | units › Generation L2\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Generation L2\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L2\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L2\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Generation L2\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Generation L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Generation L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L3\|c0 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Generation L3\|c0 › green | 1 (sd 0) [20/20] |
| svelte | units › Generation L3\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Generation L3\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L3\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L3\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Generation L3\|c1-32000 › green | 1 (sd 0) [20/20] |
| svelte | units › Generation L3\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Generation L3\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L3\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L3\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Generation L3\|c1-8000 › green | 1 (sd 0) [20/20] |
| svelte | units › Generation L3\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Generation L3\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L3\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Generation L3\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Generation L3\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Generation L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Generation L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Generation L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Migration L2\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Migration L2\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Migration L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Migration L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Migration L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Migration L2\|c3 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Migration L2\|c3 › green | 1 (sd 0) [20/20] |
| svelte | units › Migration L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Migration L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Migration L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Migration L3\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Migration L3\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Migration L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Migration L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Migration L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Migration L3\|c3 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Migration L3\|c3 › green | 1 (sd 0) [20/20] |
| svelte | units › Migration L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Migration L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Migration L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Modification L3\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Modification L3\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Modification L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Modification L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Modification L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Modification L4\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Modification L4\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Modification L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Modification L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Modification L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Repair L2\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Repair L2\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Repair L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Repair L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":10,"denominator":"the unaided runs of the unit"} |
| svelte | units › Repair L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Repair L3\|c2 › submitted | 1 (sd 0) [20/20] |
| svelte | units › Repair L3\|c2 › green | 1 (sd 0) [20/20] |
| svelte | units › Repair L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| svelte | units › Repair L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| svelte | units › Repair L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Trap L1\|c2 › submitted | 1 (sd 0) [60/60] |
| svelte | units › Trap L1\|c2 › green | 1 (sd 0) [60/60] |
| svelte | units › Trap L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| svelte | units › Trap L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| svelte | units › Trap L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Trap L1\|c3 › submitted | 1 (sd 0) [60/60] |
| svelte | units › Trap L1\|c3 › green | 1 (sd 0) [60/60] |
| svelte | units › Trap L1\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| svelte | units › Trap L1\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| svelte | units › Trap L1\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Trap L2\|c2 › submitted | 1 (sd 0) [60/60] |
| svelte | units › Trap L2\|c2 › green | 1 (sd 0) [60/60] |
| svelte | units › Trap L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| svelte | units › Trap L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| svelte | units › Trap L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Trap L2\|c3 › submitted | 1 (sd 0) [60/60] |
| svelte | units › Trap L2\|c3 › green | 1 (sd 0) [60/60] |
| svelte | units › Trap L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| svelte | units › Trap L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| svelte | units › Trap L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Trap L3\|c2 › submitted | 1 (sd 0) [60/60] |
| svelte | units › Trap L3\|c2 › green | 1 (sd 0) [60/60] |
| svelte | units › Trap L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| svelte | units › Trap L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| svelte | units › Trap L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Trap L3\|c3 › submitted | 1 (sd 0) [60/60] |
| svelte | units › Trap L3\|c3 › green | 1 (sd 0) [60/60] |
| svelte | units › Trap L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| svelte | units › Trap L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| svelte | units › Trap L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Trap L4\|c2 › submitted | 1 (sd 0) [60/60] |
| svelte | units › Trap L4\|c2 › green | 1 (sd 0) [60/60] |
| svelte | units › Trap L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| svelte | units › Trap L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| svelte | units › Trap L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | units › Trap L4\|c3 › submitted | 1 (sd 0) [60/60] |
| svelte | units › Trap L4\|c3 › green | 1 (sd 0) [60/60] |
| svelte | units › Trap L4\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| svelte | units › Trap L4\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| svelte | units › Trap L4\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | generation_pooled_per_condition › c0 › submitted | 1 (sd 0) [80/80] |
| svelte | generation_pooled_per_condition › c0 › green | 1 (sd 0) [80/80] |
| svelte | generation_pooled_per_condition › c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| svelte | generation_pooled_per_condition › c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| svelte | generation_pooled_per_condition › c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | generation_pooled_per_condition › c1-32000 › submitted | 1 (sd 0) [200/200] |
| svelte | generation_pooled_per_condition › c1-32000 › green | 1 (sd 0) [200/200] |
| svelte | generation_pooled_per_condition › c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/200] |
| svelte | generation_pooled_per_condition › c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":200,"denominator":"the unaided runs of the unit"} |
| svelte | generation_pooled_per_condition › c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | generation_pooled_per_condition › c1-8000 › submitted | 1 (sd 0) [80/80] |
| svelte | generation_pooled_per_condition › c1-8000 › green | 1 (sd 0) [80/80] |
| svelte | generation_pooled_per_condition › c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| svelte | generation_pooled_per_condition › c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| svelte | generation_pooled_per_condition › c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| svelte | generation_pooled_per_condition › c2 › submitted | 1 (sd 0) [80/80] |
| svelte | generation_pooled_per_condition › c2 › green | 1 (sd 0) [80/80] |
| svelte | generation_pooled_per_condition › c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| svelte | generation_pooled_per_condition › c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| svelte | generation_pooled_per_condition › c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Comprehension L2\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Comprehension L2\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Comprehension L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Comprehension L2\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| solid | units › Comprehension L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Comprehension L3\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Comprehension L3\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Comprehension L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Comprehension L3\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| solid | units › Comprehension L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L1\|c0 › submitted | 1 (sd 0) [40/40] |
| solid | units › Generation L1\|c0 › green | 1 (sd 0) [40/40] |
| solid | units › Generation L1\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| solid | units › Generation L1\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L1\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L1\|c1-32000 › submitted | 1 (sd 0) [160/160] |
| solid | units › Generation L1\|c1-32000 › green | 1 (sd 0) [160/160] |
| solid | units › Generation L1\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/160] |
| solid | units › Generation L1\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":160,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L1\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L1\|c1-8000 › submitted | 1 (sd 0) [40/40] |
| solid | units › Generation L1\|c1-8000 › green | 1 (sd 0) [40/40] |
| solid | units › Generation L1\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| solid | units › Generation L1\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L1\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L1\|c2 › submitted | 1 (sd 0) [40/40] |
| solid | units › Generation L1\|c2 › green | 1 (sd 0) [40/40] |
| solid | units › Generation L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| solid | units › Generation L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L2\|c0 › submitted | 1 (sd 0) [20/20] |
| solid | units › Generation L2\|c0 › green | 1 (sd 0) [20/20] |
| solid | units › Generation L2\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Generation L2\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L2\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L2\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| solid | units › Generation L2\|c1-32000 › green | 1 (sd 0) [20/20] |
| solid | units › Generation L2\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Generation L2\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L2\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L2\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| solid | units › Generation L2\|c1-8000 › green | 1 (sd 0) [20/20] |
| solid | units › Generation L2\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Generation L2\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L2\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L2\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Generation L2\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Generation L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Generation L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L3\|c0 › submitted | 1 (sd 0) [20/20] |
| solid | units › Generation L3\|c0 › green | 1 (sd 0) [20/20] |
| solid | units › Generation L3\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Generation L3\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L3\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L3\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| solid | units › Generation L3\|c1-32000 › green | 1 (sd 0) [20/20] |
| solid | units › Generation L3\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Generation L3\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L3\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L3\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| solid | units › Generation L3\|c1-8000 › green | 1 (sd 0) [20/20] |
| solid | units › Generation L3\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Generation L3\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L3\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Generation L3\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Generation L3\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Generation L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Generation L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Generation L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Migration L2\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Migration L2\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Migration L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Migration L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Migration L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Migration L2\|c3 › submitted | 1 (sd 0) [20/20] |
| solid | units › Migration L2\|c3 › green | 1 (sd 0) [20/20] |
| solid | units › Migration L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Migration L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":19,"denominator":"the unaided runs of the unit"} |
| solid | units › Migration L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Migration L3\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Migration L3\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Migration L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Migration L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Migration L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Migration L3\|c3 › submitted | 1 (sd 0) [20/20] |
| solid | units › Migration L3\|c3 › green | 1 (sd 0) [20/20] |
| solid | units › Migration L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Migration L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Migration L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Modification L3\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Modification L3\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Modification L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Modification L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Modification L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Modification L4\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Modification L4\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Modification L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Modification L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Modification L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Repair L2\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Repair L2\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Repair L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Repair L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":10,"denominator":"the unaided runs of the unit"} |
| solid | units › Repair L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Repair L3\|c2 › submitted | 1 (sd 0) [20/20] |
| solid | units › Repair L3\|c2 › green | 1 (sd 0) [20/20] |
| solid | units › Repair L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| solid | units › Repair L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| solid | units › Repair L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Trap L1\|c2 › submitted | 1 (sd 0) [60/60] |
| solid | units › Trap L1\|c2 › green | 1 (sd 0) [60/60] |
| solid | units › Trap L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| solid | units › Trap L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| solid | units › Trap L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Trap L1\|c3 › submitted | 1 (sd 0) [60/60] |
| solid | units › Trap L1\|c3 › green | 1 (sd 0) [60/60] |
| solid | units › Trap L1\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| solid | units › Trap L1\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| solid | units › Trap L1\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Trap L2\|c2 › submitted | 1 (sd 0) [60/60] |
| solid | units › Trap L2\|c2 › green | 1 (sd 0) [60/60] |
| solid | units › Trap L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| solid | units › Trap L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| solid | units › Trap L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Trap L2\|c3 › submitted | 1 (sd 0) [60/60] |
| solid | units › Trap L2\|c3 › green | 1 (sd 0) [60/60] |
| solid | units › Trap L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| solid | units › Trap L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| solid | units › Trap L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Trap L3\|c2 › submitted | 1 (sd 0) [60/60] |
| solid | units › Trap L3\|c2 › green | 1 (sd 0) [60/60] |
| solid | units › Trap L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| solid | units › Trap L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| solid | units › Trap L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Trap L3\|c3 › submitted | 1 (sd 0) [60/60] |
| solid | units › Trap L3\|c3 › green | 1 (sd 0) [60/60] |
| solid | units › Trap L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| solid | units › Trap L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| solid | units › Trap L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Trap L4\|c2 › submitted | 1 (sd 0) [60/60] |
| solid | units › Trap L4\|c2 › green | 1 (sd 0) [60/60] |
| solid | units › Trap L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| solid | units › Trap L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| solid | units › Trap L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | units › Trap L4\|c3 › submitted | 1 (sd 0) [60/60] |
| solid | units › Trap L4\|c3 › green | 1 (sd 0) [60/60] |
| solid | units › Trap L4\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| solid | units › Trap L4\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| solid | units › Trap L4\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | generation_pooled_per_condition › c0 › submitted | 1 (sd 0) [80/80] |
| solid | generation_pooled_per_condition › c0 › green | 1 (sd 0) [80/80] |
| solid | generation_pooled_per_condition › c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| solid | generation_pooled_per_condition › c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| solid | generation_pooled_per_condition › c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | generation_pooled_per_condition › c1-32000 › submitted | 1 (sd 0) [200/200] |
| solid | generation_pooled_per_condition › c1-32000 › green | 1 (sd 0) [200/200] |
| solid | generation_pooled_per_condition › c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/200] |
| solid | generation_pooled_per_condition › c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":200,"denominator":"the unaided runs of the unit"} |
| solid | generation_pooled_per_condition › c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | generation_pooled_per_condition › c1-8000 › submitted | 1 (sd 0) [80/80] |
| solid | generation_pooled_per_condition › c1-8000 › green | 1 (sd 0) [80/80] |
| solid | generation_pooled_per_condition › c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| solid | generation_pooled_per_condition › c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| solid | generation_pooled_per_condition › c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| solid | generation_pooled_per_condition › c2 › submitted | 1 (sd 0) [80/80] |
| solid | generation_pooled_per_condition › c2 › green | 1 (sd 0) [80/80] |
| solid | generation_pooled_per_condition › c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| solid | generation_pooled_per_condition › c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| solid | generation_pooled_per_condition › c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Comprehension L2\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Comprehension L2\|c2 › green | 0.9 (sd 0.1414) [18/20] |
| angular | units › Comprehension L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Comprehension L2\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| angular | units › Comprehension L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Comprehension L3\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Comprehension L3\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Comprehension L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Comprehension L3\|c2 › unaided_ended_by_the_submission_cap_without_green | *not applicable*: a Comprehension run is capped at one submission by §0.3, not by n_sub |
| angular | units › Comprehension L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L1\|c0 › submitted | 1 (sd 0) [40/40] |
| angular | units › Generation L1\|c0 › green | 1 (sd 0) [40/40] |
| angular | units › Generation L1\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| angular | units › Generation L1\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L1\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L1\|c1-32000 › submitted | 1 (sd 0) [160/160] |
| angular | units › Generation L1\|c1-32000 › green | 1 (sd 0) [160/160] |
| angular | units › Generation L1\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/160] |
| angular | units › Generation L1\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":160,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L1\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L1\|c1-8000 › submitted | 1 (sd 0) [40/40] |
| angular | units › Generation L1\|c1-8000 › green | 1 (sd 0) [40/40] |
| angular | units › Generation L1\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| angular | units › Generation L1\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":40,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L1\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L1\|c2 › submitted | 1 (sd 0) [40/40] |
| angular | units › Generation L1\|c2 › green | 1 (sd 0) [40/40] |
| angular | units › Generation L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/40] |
| angular | units › Generation L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":39,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L2\|c0 › submitted | 1 (sd 0) [20/20] |
| angular | units › Generation L2\|c0 › green | 1 (sd 0) [20/20] |
| angular | units › Generation L2\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Generation L2\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L2\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L2\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| angular | units › Generation L2\|c1-32000 › green | 1 (sd 0) [20/20] |
| angular | units › Generation L2\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Generation L2\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L2\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L2\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| angular | units › Generation L2\|c1-8000 › green | 1 (sd 0) [20/20] |
| angular | units › Generation L2\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Generation L2\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L2\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L2\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Generation L2\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Generation L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Generation L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L3\|c0 › submitted | 1 (sd 0) [20/20] |
| angular | units › Generation L3\|c0 › green | 1 (sd 0) [20/20] |
| angular | units › Generation L3\|c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Generation L3\|c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L3\|c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L3\|c1-32000 › submitted | 1 (sd 0) [20/20] |
| angular | units › Generation L3\|c1-32000 › green | 1 (sd 0) [20/20] |
| angular | units › Generation L3\|c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Generation L3\|c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L3\|c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L3\|c1-8000 › submitted | 1 (sd 0) [20/20] |
| angular | units › Generation L3\|c1-8000 › green | 1 (sd 0) [20/20] |
| angular | units › Generation L3\|c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Generation L3\|c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Generation L3\|c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Generation L3\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Generation L3\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Generation L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Generation L3\|c2 › unaided_ended_by_the_submission_cap_without_green | *not defined*: no unaided run at 1 of the framework's 2 points |
| angular | units › Generation L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Migration L2\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Migration L2\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Migration L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Migration L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Migration L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Migration L2\|c3 › submitted | 1 (sd 0) [20/20] |
| angular | units › Migration L2\|c3 › green | 1 (sd 0) [20/20] |
| angular | units › Migration L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Migration L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Migration L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":1} |
| angular | units › Migration L3\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Migration L3\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Migration L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Migration L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Migration L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Migration L3\|c3 › submitted | 1 (sd 0) [20/20] |
| angular | units › Migration L3\|c3 › green | 1 (sd 0) [20/20] |
| angular | units › Migration L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Migration L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Migration L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Modification L3\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Modification L3\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Modification L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Modification L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Modification L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Modification L4\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Modification L4\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Modification L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Modification L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Modification L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Repair L2\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Repair L2\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Repair L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Repair L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":9,"denominator":"the unaided runs of the unit"} |
| angular | units › Repair L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Repair L3\|c2 › submitted | 1 (sd 0) [20/20] |
| angular | units › Repair L3\|c2 › green | 1 (sd 0) [20/20] |
| angular | units › Repair L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/20] |
| angular | units › Repair L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":20,"denominator":"the unaided runs of the unit"} |
| angular | units › Repair L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Trap L1\|c2 › submitted | 1 (sd 0) [60/60] |
| angular | units › Trap L1\|c2 › green | 1 (sd 0) [60/60] |
| angular | units › Trap L1\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| angular | units › Trap L1\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| angular | units › Trap L1\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Trap L1\|c3 › submitted | 1 (sd 0) [60/60] |
| angular | units › Trap L1\|c3 › green | 1 (sd 0) [60/60] |
| angular | units › Trap L1\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| angular | units › Trap L1\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| angular | units › Trap L1\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Trap L2\|c2 › submitted | 1 (sd 0) [60/60] |
| angular | units › Trap L2\|c2 › green | 1 (sd 0) [60/60] |
| angular | units › Trap L2\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| angular | units › Trap L2\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":58,"denominator":"the unaided runs of the unit"} |
| angular | units › Trap L2\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Trap L2\|c3 › submitted | 1 (sd 0) [60/60] |
| angular | units › Trap L2\|c3 › green | 1 (sd 0) [60/60] |
| angular | units › Trap L2\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| angular | units › Trap L2\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":59,"denominator":"the unaided runs of the unit"} |
| angular | units › Trap L2\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Trap L3\|c2 › submitted | 1 (sd 0) [60/60] |
| angular | units › Trap L3\|c2 › green | 1 (sd 0) [60/60] |
| angular | units › Trap L3\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| angular | units › Trap L3\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| angular | units › Trap L3\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Trap L3\|c3 › submitted | 1 (sd 0) [60/60] |
| angular | units › Trap L3\|c3 › green | 1 (sd 0) [60/60] |
| angular | units › Trap L3\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| angular | units › Trap L3\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| angular | units › Trap L3\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Trap L4\|c2 › submitted | 1 (sd 0) [60/60] |
| angular | units › Trap L4\|c2 › green | 1 (sd 0) [60/60] |
| angular | units › Trap L4\|c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| angular | units › Trap L4\|c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| angular | units › Trap L4\|c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | units › Trap L4\|c3 › submitted | 1 (sd 0) [60/60] |
| angular | units › Trap L4\|c3 › green | 1 (sd 0) [60/60] |
| angular | units › Trap L4\|c3 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/60] |
| angular | units › Trap L4\|c3 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":60,"denominator":"the unaided runs of the unit"} |
| angular | units › Trap L4\|c3 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | generation_pooled_per_condition › c0 › submitted | 1 (sd 0) [80/80] |
| angular | generation_pooled_per_condition › c0 › green | 1 (sd 0) [80/80] |
| angular | generation_pooled_per_condition › c0 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| angular | generation_pooled_per_condition › c0 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| angular | generation_pooled_per_condition › c0 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | generation_pooled_per_condition › c1-32000 › submitted | 1 (sd 0) [200/200] |
| angular | generation_pooled_per_condition › c1-32000 › green | 1 (sd 0) [200/200] |
| angular | generation_pooled_per_condition › c1-32000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/200] |
| angular | generation_pooled_per_condition › c1-32000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":200,"denominator":"the unaided runs of the unit"} |
| angular | generation_pooled_per_condition › c1-32000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | generation_pooled_per_condition › c1-8000 › submitted | 1 (sd 0) [80/80] |
| angular | generation_pooled_per_condition › c1-8000 › green | 1 (sd 0) [80/80] |
| angular | generation_pooled_per_condition › c1-8000 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| angular | generation_pooled_per_condition › c1-8000 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":80,"denominator":"the unaided runs of the unit"} |
| angular | generation_pooled_per_condition › c1-8000 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |
| angular | generation_pooled_per_condition › c2 › submitted | 1 (sd 0) [80/80] |
| angular | generation_pooled_per_condition › c2 › green | 1 (sd 0) [80/80] |
| angular | generation_pooled_per_condition › c2 › green_at_an_intermediate_index_not_at_the_highest | 0 (sd 0) [0/80] |
| angular | generation_pooled_per_condition › c2 › unaided_ended_by_the_submission_cap_without_green | {"value":0,"between_model_sd":0,"k":0,"n":69,"denominator":"the unaided runs of the unit"} |
| angular | generation_pooled_per_condition › c2 › harness_fault | {"aborted":0,"green_after_the_verdict":0} |

### Judged-instrument agreement (L828)

Grain: per procedure, with the N it was measured on.

- Reading: an unmeasured agreement is not one at or above κ_R (the reading kappa_R_unmeasured, audit §250, carry-forward 6): each procedure is published as not measured, with what the version did on that ground

- procedures: {"(1) R4 / R5 blinded double judgment (§5.2-R)":{"kappa":{"state":"not measured","reason":"no second judge was run at 0.9"},"consequence":"R's stage configuration is the floor {R1, R2–5}, and the merged stage's rates carry agreement-short (the R per-stage and per-norm detail row)"},"(2) runtime-diagnosis route's message sets (§5.2-I)":{"kappa":{"state":"not measured","reason":"no second judge was run at 0.9"},"consequence":"the runtime route is unsettled for the version, and I is comparable within the version only (§7.6)"},"(3) out-of-class candidate pool (§4.5-d)":{"kappa":{"state":"not measured","reason":"no out-of-class pair was built: the class was declared not measurable for every pool task"},"consequence":"D is demoted for every framework"},"(4) borrowed / invented classifier (§6.2)":{"kappa":{"state":"not measured","reason":"no classifier exists at 0.9"},"consequence":"F's classes contribute 0 (the reading f_zero)"},"(5) T's version-mixing classifier (§5.2-T)":{"kappa":{"state":"not measured","reason":"no second judge was run at 0.9"},"consequence":"the version-mixing view was dropped and T is scored from the migration success rate alone (§5.2-T)"}}

### exec.test invocations (L829)

Grain: per framework: the per-run exec.test distribution, the intermediate-index regressions, and the pre-submission shares over the C2 Generation runs that have a first submission (the C2 Generation runs with none beside them).

- Reading: an intermediate-index regression is a core assertion that passed at one submission and failed at a later one; the share is over the code-task runs that made two or more submissions
- Reading: evidential is §2.2's predicate as the scorer computes it from the kept checkpoint trees (tools/score/lib/evidential.mjs), not the harness's all-true flag (carry-forward 8)

| Framework | Field | Value |
|---|---|---|
| react | exec_test_per_run | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| react | intermediate_index_regressions | {"value":0,"between_model_sd":0,"k":0,"n":13,"population":"code-task runs with two or more submissions"} |
| react | c2_generation_with_a_first_submission › any_exec | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| react | c2_generation_with_a_first_submission › exec_test | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| react | c2_generation_with_a_first_submission › exec_build | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| react | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › any | 0 (sd 0) [0/80] |
| react | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › by_step_reached | {"1":{"value":0,"between_model_sd":0,"k":0,"n":80},"2":{"value":0,"between_model_sd":0,"k":0,"n":80},"3":{"value":0,"between_model_sd":0,"k":0,"n":80}} |
| react | c2_generation_with_a_first_submission › first_checkpoint_not_evidential | 0 (sd 0) [0/80] |
| react | c2_generation_with_no_first_submission | 0 (sd 0) [0/80] |
| vue | exec_test_per_run | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| vue | intermediate_index_regressions | {"value":0.3,"between_model_sd":0.4243,"k":9,"n":46,"population":"code-task runs with two or more submissions"} |
| vue | c2_generation_with_a_first_submission › any_exec | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| vue | c2_generation_with_a_first_submission › exec_test | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| vue | c2_generation_with_a_first_submission › exec_build | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| vue | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › any | 0 (sd 0) [0/80] |
| vue | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › by_step_reached | {"1":{"value":0,"between_model_sd":0,"k":0,"n":80},"2":{"value":0,"between_model_sd":0,"k":0,"n":80},"3":{"value":0,"between_model_sd":0,"k":0,"n":80}} |
| vue | c2_generation_with_a_first_submission › first_checkpoint_not_evidential | 0 (sd 0) [0/80] |
| vue | c2_generation_with_no_first_submission | 0 (sd 0) [0/80] |
| svelte | exec_test_per_run | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| svelte | intermediate_index_regressions | {"value":0,"between_model_sd":0,"k":0,"n":14,"population":"code-task runs with two or more submissions"} |
| svelte | c2_generation_with_a_first_submission › any_exec | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| svelte | c2_generation_with_a_first_submission › exec_test | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| svelte | c2_generation_with_a_first_submission › exec_build | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| svelte | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › any | 0 (sd 0) [0/80] |
| svelte | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › by_step_reached | {"1":{"value":0,"between_model_sd":0,"k":0,"n":80},"2":{"value":0,"between_model_sd":0,"k":0,"n":80},"3":{"value":0,"between_model_sd":0,"k":0,"n":80}} |
| svelte | c2_generation_with_a_first_submission › first_checkpoint_not_evidential | 0 (sd 0) [0/80] |
| svelte | c2_generation_with_no_first_submission | 0 (sd 0) [0/80] |
| solid | exec_test_per_run | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| solid | intermediate_index_regressions | {"value":0,"between_model_sd":0,"k":0,"n":62,"population":"code-task runs with two or more submissions"} |
| solid | c2_generation_with_a_first_submission › any_exec | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| solid | c2_generation_with_a_first_submission › exec_test | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| solid | c2_generation_with_a_first_submission › exec_build | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| solid | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › any | 0 (sd 0) [0/80] |
| solid | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › by_step_reached | {"1":{"value":0,"between_model_sd":0,"k":0,"n":80},"2":{"value":0,"between_model_sd":0,"k":0,"n":80},"3":{"value":0,"between_model_sd":0,"k":0,"n":80}} |
| solid | c2_generation_with_a_first_submission › first_checkpoint_not_evidential | 0 (sd 0) [0/80] |
| solid | c2_generation_with_no_first_submission | 0 (sd 0) [0/80] |
| angular | exec_test_per_run | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| angular | intermediate_index_regressions | {"value":0,"between_model_sd":0,"k":0,"n":5,"population":"code-task runs with two or more submissions"} |
| angular | c2_generation_with_a_first_submission › any_exec | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| angular | c2_generation_with_a_first_submission › exec_test | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| angular | c2_generation_with_a_first_submission › exec_build | *zero by construction (not a measurement)*: the 0.9 harness gives the agent no exec.* tool: exec.test never occurs and every exec.build is the harness's build at a submission (carry-forward 8) |
| angular | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › any | 0.1375 (sd 0.1945) [11/80] |
| angular | c2_generation_with_a_first_submission › hint_given_before_the_first_submission › by_step_reached | {"1":{"value":0.1375,"between_model_sd":0.1945,"k":11,"n":80},"2":{"value":0,"between_model_sd":0,"k":0,"n":80},"3":{"value":0,"between_model_sd":0,"k":0,"n":80}} |
| angular | c2_generation_with_a_first_submission › first_checkpoint_not_evidential | 0 (sd 0) [0/80] |
| angular | c2_generation_with_no_first_submission | 0 (sd 0) [0/80] |

### Agent steps and unhinted phase (L830)

Grain: per framework (distributions pooled over the framework's two points, which hold equal run counts); the trigger annotations over the version's live runs pooled across frameworks.

- Reading: an agent step is one agent-emitted event (§2.2: agent.step, gen.edit, retrieval.query, doc.open); the submission is harness-emitted and costs none (§2.3)
- Reading: the unhinted phase's achieved length is the agent steps before the first hint.given, or the whole run where none was injected, over the runs the ladder is live in
- Reading: the green boundary is the first exec.accept reporting green (§2.3); "crossed and ended not_green" is a run past that boundary whose run ended not green
- Reading: the detections are counted by §2.3's trace predicates as tools/harness.mjs applies them (idle: N_idle agent steps since the start, the last submission or the last idle detection; stall: N_stall consecutive non-shrinking submissions), before the first green
- Reading: wall clock is the ledger's harness_ms for the run's entry (the traces carry no time); a sonnet trace path with two entries takes the re-run's (at or after 2026-12-07T19:50:00Z, audit §261)

- detections_agree_with_injections: true
- detections_past_the_last_injectable_step: 13
- version_grain: {"trigger_annotations":{"idle":null,"stall":"never fired","pooled":{"idle":{"fired":66,"live":3600},"stall":{"fired":0,"live":3600}}}}

| Framework | Field | Value |
|---|---|---|
| react | agent_steps_per_run › n | 1080 |
| react | agent_steps_per_run › min | 3 |
| react | agent_steps_per_run › p25 | 4 |
| react | agent_steps_per_run › median | 4 |
| react | agent_steps_per_run › p75 | 4 |
| react | agent_steps_per_run › p90 | 5 |
| react | agent_steps_per_run › max | 21 |
| react | agent_steps_per_run › mean | 4.2528 |
| react | unhinted_phase_length › n | 720 |
| react | unhinted_phase_length › min | 3 |
| react | unhinted_phase_length › p25 | 3 |
| react | unhinted_phase_length › median | 4 |
| react | unhinted_phase_length › p75 | 4 |
| react | unhinted_phase_length › p90 | 5 |
| react | unhinted_phase_length › max | 10 |
| react | unhinted_phase_length › mean | 4.1069 |
| react | unhinted_phase_length › population | the runs the ladder is live in (code tasks under C2 and C3) |
| react | crossed_the_green_boundary_and_ended_not_green | {"value":0,"between_model_sd":0,"k":0,"n":1080,"post_boundary_agent_steps":{"state":"not defined","reason":"no run crossed the green boundary and ended not_green"}} |
| react | aborted_on_run_limit › runs | 0 |
| react | aborted_on_run_limit › by_ceiling › wall_clock | 0 |
| react | aborted_on_run_limit › by_ceiling › tokens | 0 |
| react | aborted_on_run_limit › by_ceiling › tool_calls | 0 |
| react | wall_clock_minutes › n | 1080 |
| react | wall_clock_minutes › min | 0.2085 |
| react | wall_clock_minutes › p25 | 0.3285 |
| react | wall_clock_minutes › median | 0.418 |
| react | wall_clock_minutes › p75 | 0.5009 |
| react | wall_clock_minutes › p90 | 0.5866 |
| react | wall_clock_minutes › max | 1.43 |
| react | wall_clock_minutes › mean | 0.4363 |
| react | trigger_firing › live_runs | 720 |
| react | trigger_firing › idle | 0.0139 (sd 0) [10/720] |
| react | trigger_firing › stall | 0 (sd 0) [0/720] |
| react | trigger_firing › union | 0.0139 (sd 0) [10/720] |
| vue | agent_steps_per_run › n | 1080 |
| vue | agent_steps_per_run › min | 3 |
| vue | agent_steps_per_run › p25 | 4 |
| vue | agent_steps_per_run › median | 5 |
| vue | agent_steps_per_run › p75 | 6 |
| vue | agent_steps_per_run › p90 | 7 |
| vue | agent_steps_per_run › max | 23 |
| vue | agent_steps_per_run › mean | 5.1843 |
| vue | unhinted_phase_length › n | 720 |
| vue | unhinted_phase_length › min | 3 |
| vue | unhinted_phase_length › p25 | 4 |
| vue | unhinted_phase_length › median | 4 |
| vue | unhinted_phase_length › p75 | 5 |
| vue | unhinted_phase_length › p90 | 7 |
| vue | unhinted_phase_length › max | 14 |
| vue | unhinted_phase_length › mean | 4.8597 |
| vue | unhinted_phase_length › population | the runs the ladder is live in (code tasks under C2 and C3) |
| vue | crossed_the_green_boundary_and_ended_not_green | {"value":0,"between_model_sd":0,"k":0,"n":1080,"post_boundary_agent_steps":{"state":"not defined","reason":"no run crossed the green boundary and ended not_green"}} |
| vue | aborted_on_run_limit › runs | 0 |
| vue | aborted_on_run_limit › by_ceiling › wall_clock | 0 |
| vue | aborted_on_run_limit › by_ceiling › tokens | 0 |
| vue | aborted_on_run_limit › by_ceiling › tool_calls | 0 |
| vue | wall_clock_minutes › n | 1080 |
| vue | wall_clock_minutes › min | 0.2326 |
| vue | wall_clock_minutes › p25 | 0.3786 |
| vue | wall_clock_minutes › median | 0.4401 |
| vue | wall_clock_minutes › p75 | 0.5087 |
| vue | wall_clock_minutes › p90 | 0.5631 |
| vue | wall_clock_minutes › max | 0.7974 |
| vue | wall_clock_minutes › mean | 0.4391 |
| vue | trigger_firing › live_runs | 720 |
| vue | trigger_firing › idle | 0.0139 (sd 0) [10/720] |
| vue | trigger_firing › stall | 0 (sd 0) [0/720] |
| vue | trigger_firing › union | 0.0139 (sd 0) [10/720] |
| svelte | agent_steps_per_run › n | 1080 |
| svelte | agent_steps_per_run › min | 3 |
| svelte | agent_steps_per_run › p25 | 4 |
| svelte | agent_steps_per_run › median | 4 |
| svelte | agent_steps_per_run › p75 | 5 |
| svelte | agent_steps_per_run › p90 | 5 |
| svelte | agent_steps_per_run › max | 21 |
| svelte | agent_steps_per_run › mean | 4.587 |
| svelte | unhinted_phase_length › n | 720 |
| svelte | unhinted_phase_length › min | 3 |
| svelte | unhinted_phase_length › p25 | 4 |
| svelte | unhinted_phase_length › median | 4 |
| svelte | unhinted_phase_length › p75 | 5 |
| svelte | unhinted_phase_length › p90 | 5.1 |
| svelte | unhinted_phase_length › max | 12 |
| svelte | unhinted_phase_length › mean | 4.6569 |
| svelte | unhinted_phase_length › population | the runs the ladder is live in (code tasks under C2 and C3) |
| svelte | crossed_the_green_boundary_and_ended_not_green | {"value":0,"between_model_sd":0,"k":0,"n":1080,"post_boundary_agent_steps":{"state":"not defined","reason":"no run crossed the green boundary and ended not_green"}} |
| svelte | aborted_on_run_limit › runs | 0 |
| svelte | aborted_on_run_limit › by_ceiling › wall_clock | 0 |
| svelte | aborted_on_run_limit › by_ceiling › tokens | 0 |
| svelte | aborted_on_run_limit › by_ceiling › tool_calls | 0 |
| svelte | wall_clock_minutes › n | 1080 |
| svelte | wall_clock_minutes › min | 0.3174 |
| svelte | wall_clock_minutes › p25 | 0.4682 |
| svelte | wall_clock_minutes › median | 0.6042 |
| svelte | wall_clock_minutes › p75 | 0.7311 |
| svelte | wall_clock_minutes › p90 | 0.7983 |
| svelte | wall_clock_minutes › max | 1.807 |
| svelte | wall_clock_minutes › mean | 0.6041 |
| svelte | trigger_firing › live_runs | 720 |
| svelte | trigger_firing › idle | 0.0139 (sd 0) [10/720] |
| svelte | trigger_firing › stall | 0 (sd 0) [0/720] |
| svelte | trigger_firing › union | 0.0139 (sd 0) [10/720] |
| solid | agent_steps_per_run › n | 1080 |
| solid | agent_steps_per_run › min | 3 |
| solid | agent_steps_per_run › p25 | 4 |
| solid | agent_steps_per_run › median | 4 |
| solid | agent_steps_per_run › p75 | 4 |
| solid | agent_steps_per_run › p90 | 6 |
| solid | agent_steps_per_run › max | 23 |
| solid | agent_steps_per_run › mean | 4.4713 |
| solid | unhinted_phase_length › n | 720 |
| solid | unhinted_phase_length › min | 3 |
| solid | unhinted_phase_length › p25 | 4 |
| solid | unhinted_phase_length › median | 4 |
| solid | unhinted_phase_length › p75 | 4 |
| solid | unhinted_phase_length › p90 | 7 |
| solid | unhinted_phase_length › max | 15 |
| solid | unhinted_phase_length › mean | 4.4861 |
| solid | unhinted_phase_length › population | the runs the ladder is live in (code tasks under C2 and C3) |
| solid | crossed_the_green_boundary_and_ended_not_green | {"value":0,"between_model_sd":0,"k":0,"n":1080,"post_boundary_agent_steps":{"state":"not defined","reason":"no run crossed the green boundary and ended not_green"}} |
| solid | aborted_on_run_limit › runs | 0 |
| solid | aborted_on_run_limit › by_ceiling › wall_clock | 0 |
| solid | aborted_on_run_limit › by_ceiling › tokens | 0 |
| solid | aborted_on_run_limit › by_ceiling › tool_calls | 0 |
| solid | wall_clock_minutes › n | 1080 |
| solid | wall_clock_minutes › min | 0.2217 |
| solid | wall_clock_minutes › p25 | 0.3324 |
| solid | wall_clock_minutes › median | 0.4319 |
| solid | wall_clock_minutes › p75 | 0.5426 |
| solid | wall_clock_minutes › p90 | 0.8889 |
| solid | wall_clock_minutes › max | 27.9084 |
| solid | wall_clock_minutes › mean | 0.4995 |
| solid | trigger_firing › live_runs | 720 |
| solid | trigger_firing › idle | 0.0153 (sd 0.002) [11/720] |
| solid | trigger_firing › stall | 0 (sd 0) [0/720] |
| solid | trigger_firing › union | 0.0153 (sd 0.002) [11/720] |
| angular | agent_steps_per_run › n | 1080 |
| angular | agent_steps_per_run › min | 4 |
| angular | agent_steps_per_run › p25 | 5 |
| angular | agent_steps_per_run › median | 6 |
| angular | agent_steps_per_run › p75 | 8 |
| angular | agent_steps_per_run › p90 | 9 |
| angular | agent_steps_per_run › max | 37 |
| angular | agent_steps_per_run › mean | 6.512 |
| angular | unhinted_phase_length › n | 720 |
| angular | unhinted_phase_length › min | 4 |
| angular | unhinted_phase_length › p25 | 4 |
| angular | unhinted_phase_length › median | 5 |
| angular | unhinted_phase_length › p75 | 7 |
| angular | unhinted_phase_length › p90 | 8 |
| angular | unhinted_phase_length › max | 12 |
| angular | unhinted_phase_length › mean | 5.8014 |
| angular | unhinted_phase_length › population | the runs the ladder is live in (code tasks under C2 and C3) |
| angular | crossed_the_green_boundary_and_ended_not_green | {"value":0,"between_model_sd":0,"k":0,"n":1080,"post_boundary_agent_steps":{"state":"not defined","reason":"no run crossed the green boundary and ended not_green"}} |
| angular | aborted_on_run_limit › runs | 0 |
| angular | aborted_on_run_limit › by_ceiling › wall_clock | 0 |
| angular | aborted_on_run_limit › by_ceiling › tokens | 0 |
| angular | aborted_on_run_limit › by_ceiling › tool_calls | 0 |
| angular | wall_clock_minutes › n | 1080 |
| angular | wall_clock_minutes › min | 0.3593 |
| angular | wall_clock_minutes › p25 | 0.503 |
| angular | wall_clock_minutes › median | 0.615 |
| angular | wall_clock_minutes › p75 | 0.7254 |
| angular | wall_clock_minutes › p90 | 0.8134 |
| angular | wall_clock_minutes › max | 4.0804 |
| angular | wall_clock_minutes › mean | 0.6337 |
| angular | trigger_firing › live_runs | 720 |
| angular | trigger_firing › idle | 0.0347 (sd 0.0295) [25/720] |
| angular | trigger_firing › stall | 0 (sd 0) [0/720] |
| angular | trigger_firing › union | 0.0347 (sd 0.0295) [25/720] |

### Micro API-error rates (L831)

Grain: per API and framework, for both F classes; the C3 macro rates; per framework the share of the F deduction resting on the trap cells.

- Reading: F is published as 0: each class is below κ_R and contributes 0 to the deduction (the reading f_zero)

- rates: *not measured*: no borrowed / invented classifier exists at 0.9, so no API-error rate was measured
- c3_macro_rates: *not measured*: no classifier exists at 0.9
- f_deduction: {"value":0,"label":"measured by the reading f_zero: each class below κ_R contributes 0"}
- f_trap_share: {"react":{"state":"not applicable","reason":"the F deduction is 0, so no part of it rests on the trap cells"},"vue":{"state":"not applicable","reason":"the F deduction is 0, so no part of it rests on the trap cells"},"svelte":{"state":"not applicable","reason":"the F deduction is 0, so no part of it rests on the trap cells"},"solid":{"state":"not applicable","reason":"the F deduction is 0, so no part of it rests on the trap cells"},"angular":{"state":"not applicable","reason":"the F deduction is 0, so no part of it rests on the trap cells"}}

### Threshold-boundary discontinuity (L832)

Grain: per framework (the mean over its two points): the composite on each side of the guards, floors and trap-row population boundaries this version can compute; the guards' binding values on the attainable grid once for the version.

- Reading: no "near" is registered, so every framework is published and none is singled out (the user's decision of 2026-12-13)
- Reading: the composite with L scored has no value where AOI(0) = 100: H divides by the headroom; the composite without the trap row re-takes A over its non-trap cells, the gates being 0 and F and R contributing 0 either way at 0.9

- version_level: {"h_min_guard":{"threshold":5,"grid_step_points":1.6667,"smallest_attainable_headroom_at_or_above":5,"smallest_attainable_headroom_above":6.6667},"tau_guard":{"threshold":50,"largest_attainable_aoi0_below":48.3333,"realized_minimum_tau50":0,"attainable_top_of_Ttau_in_the_scored_branch":{"state":"not defined","reason":"no point is in Tτ's scored branch: AOI(0) reaches S₅₀ at every point"}},"d_judge_boundary":"version-uniform: D is demoted for every framework, the judge's out-of-class class being declared not measurable (§4.5-d)"}

| Framework | Field | Value |
|---|---|---|
| react | L_guards › composite_with_L_scored | *not defined*: L cannot be scored: AOI(0) = 100 leaves no headroom, so H has no value at 2 of the framework's 2 points |
| react | L_guards › composite_with_L_demoted | 62.92 (sd 0.31) |
| react | floors › n_K › fired | false |
| react | floors › n_K › fewest_greens_in_a_K_cell | 10 |
| react | floors › n_K › floor | 5 |
| react | floors › n_T › fired | false |
| react | floors › n_T › fewest_greens_in_a_Migration_cell | 10 |
| react | floors › n_T › floor | 5 |
| react | floors › n_T › note | V's regression rate, the other unit n_T floors, is excluded at 0.9 |
| react | floors › n_D | *not applicable*: D is demoted for every framework, so the n_D floor floors nothing |
| react | trap_row › n_lev | 4 |
| react | trap_row › composite_at_own_n_lev_and_full_row | 62.92 |
| react | trap_row › composite_without_the_row | 62.76 (sd 0.31) |
| vue | L_guards › composite_with_L_scored | *not defined*: L cannot be scored: AOI(0) = 100 leaves no headroom, so H has no value at 1 of the framework's 2 points |
| vue | L_guards › composite_with_L_demoted | 61.3 (sd 2.58) |
| vue | floors › n_K › fired | false |
| vue | floors › n_K › fewest_greens_in_a_K_cell | 10 |
| vue | floors › n_K › floor | 5 |
| vue | floors › n_T › fired | false |
| vue | floors › n_T › fewest_greens_in_a_Migration_cell | 10 |
| vue | floors › n_T › floor | 5 |
| vue | floors › n_T › note | V's regression rate, the other unit n_T floors, is excluded at 0.9 |
| vue | floors › n_D | *not applicable*: D is demoted for every framework, so the n_D floor floors nothing |
| vue | trap_row › n_lev | 4 |
| vue | trap_row › composite_at_own_n_lev_and_full_row | 59.88 |
| vue | trap_row › composite_without_the_row | 59.73 (sd 4.58) |
| svelte | L_guards › composite_with_L_scored | *not defined*: L cannot be scored: AOI(0) = 100 leaves no headroom, so H has no value at 2 of the framework's 2 points |
| svelte | L_guards › composite_with_L_demoted | 63.14 (sd 0) |
| svelte | floors › n_K › fired | false |
| svelte | floors › n_K › fewest_greens_in_a_K_cell | 10 |
| svelte | floors › n_K › floor | 5 |
| svelte | floors › n_T › fired | false |
| svelte | floors › n_T › fewest_greens_in_a_Migration_cell | 10 |
| svelte | floors › n_T › floor | 5 |
| svelte | floors › n_T › note | V's regression rate, the other unit n_T floors, is excluded at 0.9 |
| svelte | floors › n_D | *not applicable*: D is demoted for every framework, so the n_D floor floors nothing |
| svelte | trap_row › n_lev | 4 |
| svelte | trap_row › composite_at_own_n_lev_and_full_row | 63.14 |
| svelte | trap_row › composite_without_the_row | 62.98 (sd 0) |
| solid | L_guards › composite_with_L_scored | *not defined*: L cannot be scored: AOI(0) = 100 leaves no headroom, so H has no value at 2 of the framework's 2 points |
| solid | L_guards › composite_with_L_demoted | 62.82 (sd 0.41) |
| solid | floors › n_K › fired | false |
| solid | floors › n_K › fewest_greens_in_a_K_cell | 10 |
| solid | floors › n_K › floor | 5 |
| solid | floors › n_T › fired | false |
| solid | floors › n_T › fewest_greens_in_a_Migration_cell | 10 |
| solid | floors › n_T › floor | 5 |
| solid | floors › n_T › note | V's regression rate, the other unit n_T floors, is excluded at 0.9 |
| solid | floors › n_D | *not applicable*: D is demoted for every framework, so the n_D floor floors nothing |
| solid | trap_row › n_lev | 4 |
| solid | trap_row › composite_at_own_n_lev_and_full_row | 62.82 |
| solid | trap_row › composite_without_the_row | 62.65 (sd 0.4) |
| angular | L_guards › composite_with_L_scored | *not defined*: L cannot be scored: AOI(0) = 100 leaves no headroom, so H has no value at 2 of the framework's 2 points |
| angular | L_guards › composite_with_L_demoted | 62.15 (sd 1.39) |
| angular | floors › n_K › fired | false |
| angular | floors › n_K › fewest_greens_in_a_K_cell | 10 |
| angular | floors › n_K › floor | 5 |
| angular | floors › n_T › fired | false |
| angular | floors › n_T › fewest_greens_in_a_Migration_cell | 10 |
| angular | floors › n_T › floor | 5 |
| angular | floors › n_T › note | V's regression rate, the other unit n_T floors, is excluded at 0.9 |
| angular | floors › n_D | *not applicable*: D is demoted for every framework, so the n_D floor floors nothing |
| angular | trap_row › n_lev | 4 |
| angular | trap_row › composite_at_own_n_lev_and_full_row | 62.15 |
| angular | trap_row › composite_without_the_row | 61.82 (sd 1.63) |

### D judge FN / FP rates (L833)

Grain: pooled over the panel, with the breakouts per framework, per task type and within Generation per level.

- Reading: the rates are the whole pair set's: no half of it is held out at 0.9, every pair having been used to write the judge (the user's decision of 2026-12-13: the whole-set rates, labelled as such)

- pooled: {"population":"the whole pair set (no held-out half exists at 0.9: corpus/judge-conformance.json, _what_is_not_run_and_why.held_out_side)","false_negative":{"judged":402,"errors":0,"rate":0,"lower_limit_95":0,"theta_D":0.05},"false_positive":{"judged":505,"errors":0,"rate":0,"lower_limit_95":0,"theta_prime_D":0.02},"verdict_on_this_sample":{"fn_exceeds_theta_D":false,"fp_exceeds_theta_prime_D":false,"branch":"scored","why":"neither limit clears its threshold on this sample"}}
- breakouts: {"per_framework":{"state":"not measured","reason":"the conformance record keeps the pooled counts only; with no false negative and no false positive in the pool, every breakout's error count is 0, and its denominator is not recorded"},"per_task_type":{"state":"not measured","reason":"the conformance record keeps the pooled counts only; with no false negative and no false positive in the pool, every breakout's error count is 0, and its denominator is not recorded"},"generation_per_level":{"state":"not measured","reason":"the conformance record keeps the pooled counts only; with no false negative and no false positive in the pool, every breakout's error count is 0, and its denominator is not recorded"}}
- out_of_class: *declared not measurable for every pool task (§4.5-d)*: undefined
- replaced_after_freeze: none: no held-out pair replaced a shipped one after the judge froze
- demotion_ground: §4.5-d: with no validated out-of-class class the class is declared not measurable, θ_D is judged on the in-class class alone, and D is demoted for every framework by §5.2-D's instrument branch; every pool task with a pair set (10 of 10) registers that branch as the one that applies. D is in X for 0.9 (§7.2: π = 100/92)

### Effective-weight table (L834)

Grain: per framework and cell: E(c,i) per axis and the cell total, the mean over the framework's two points, with the ratio to the cell's uniform share and the e_cap check; the frozen Stage 4 table beside it.

- Reading: each point is read at its own demoted set and π = 100 / (100 − W_dem); I's and R_effective's weights are the rescaled marginal ones (§7.1); T carries the migration success rate alone (reading kappa_R_unmeasured); L carries H alone where §5.2-L's state is "H alone"
- Reading: the uniform share u is the distributable total over the full matrix's task count; a breach whose size follows a framework's own silent set (R's placement) is published and is a revision candidate, never a trigger (§7.5)

- e_cap: 2

| Framework | Field | Value |
|---|---|---|
| react | demoted_per_point › claude-sonnet-5-5 | ["D","L"] |
| react | demoted_per_point › claude-opus-5-5 | ["D","L"] |
| react | cells › Generation L1 › parts | {"A":0.5543} |
| react | cells › Generation L1 › total | 0.5543 (sd 0) |
| react | cells › Generation L1 › ratio_to_uniform_share | 0.0454 |
| react | cells › Generation L1 › breach_of_e_cap | 0 of 2 points |
| react | cells › Generation L1 › class | weights-alone |
| react | cells › Generation L2 › parts | {"A":0.5543,"P":6.0976} |
| react | cells › Generation L2 › total | 6.6519 (sd 0) |
| react | cells › Generation L2 › ratio_to_uniform_share | 1.0899 |
| react | cells › Generation L2 › breach_of_e_cap | 0 of 2 points |
| react | cells › Generation L2 › class | weights-alone |
| react | cells › Generation L3 › parts | {"A":0.5543,"P":6.0976} |
| react | cells › Generation L3 › total | 6.6519 (sd 0) |
| react | cells › Generation L3 › ratio_to_uniform_share | 1.0899 |
| react | cells › Generation L3 › breach_of_e_cap | 0 of 2 points |
| react | cells › Generation L3 › class | weights-alone |
| react | cells › Repair L2 › parts | {"A":0.5543,"V":12.1951} |
| react | cells › Repair L2 › total | 12.7494 (sd 0) |
| react | cells › Repair L2 › ratio_to_uniform_share | 2.0889 |
| react | cells › Repair L2 › breach_of_e_cap | 2 of 2 points |
| react | cells › Repair L2 › class | weights-alone |
| react | cells › Repair L3 › parts | {"A":0.5543,"V":12.1951} |
| react | cells › Repair L3 › total | 12.7494 (sd 0) |
| react | cells › Repair L3 › ratio_to_uniform_share | 2.0889 |
| react | cells › Repair L3 › breach_of_e_cap | 2 of 2 points |
| react | cells › Repair L3 › class | weights-alone |
| react | cells › Migration L2 › parts | {"A":0.5543,"T":4.2683} |
| react | cells › Migration L2 › total | 4.8226 (sd 0) |
| react | cells › Migration L2 › ratio_to_uniform_share | 0.7901 |
| react | cells › Migration L2 › breach_of_e_cap | 0 of 2 points |
| react | cells › Migration L2 › class | weights-alone |
| react | cells › Migration L3 › parts | {"A":0.5543,"T":4.2683} |
| react | cells › Migration L3 › total | 4.8226 (sd 0) |
| react | cells › Migration L3 › ratio_to_uniform_share | 0.7901 |
| react | cells › Migration L3 › breach_of_e_cap | 0 of 2 points |
| react | cells › Migration L3 › class | weights-alone |
| react | cells › Comprehension L2 › parts | {} |
| react | cells › Comprehension L2 › total | 0 (sd 0) |
| react | cells › Comprehension L2 › ratio_to_uniform_share | 0 |
| react | cells › Comprehension L2 › breach_of_e_cap | 0 of 2 points |
| react | cells › Comprehension L2 › class | weights-alone |
| react | cells › Comprehension L3 › parts | {} |
| react | cells › Comprehension L3 › total | 0 (sd 0) |
| react | cells › Comprehension L3 › ratio_to_uniform_share | 0 |
| react | cells › Comprehension L3 › breach_of_e_cap | 0 of 2 points |
| react | cells › Comprehension L3 › class | weights-alone |
| react | cells › Modification L3 › parts | {"K":9.1463} |
| react | cells › Modification L3 › total | 9.1463 (sd 0) |
| react | cells › Modification L3 › ratio_to_uniform_share | 1.4986 |
| react | cells › Modification L3 › breach_of_e_cap | 0 of 2 points |
| react | cells › Modification L3 › class | weights-alone |
| react | cells › Modification L4 › parts | {"K":9.1463} |
| react | cells › Modification L4 › total | 9.1463 (sd 0) |
| react | cells › Modification L4 › ratio_to_uniform_share | 1.4986 |
| react | cells › Modification L4 › breach_of_e_cap | 0 of 2 points |
| react | cells › Modification L4 › class | weights-alone |
| react | cells › Trap L1 › parts | {"A":0.5543,"R":7.0356} |
| react | cells › Trap L1 › total | 7.59 (sd 0) |
| react | cells › Trap L1 › ratio_to_uniform_share | 1.2436 |
| react | cells › Trap L1 › breach_of_e_cap | 0 of 2 points |
| react | cells › Trap L1 › class | per-framework (an R or D term lands on it) |
| react | cells › Trap L2 › parts | {"A":0.5543,"R":7.0356} |
| react | cells › Trap L2 › total | 7.59 (sd 0) |
| react | cells › Trap L2 › ratio_to_uniform_share | 1.2436 |
| react | cells › Trap L2 › breach_of_e_cap | 0 of 2 points |
| react | cells › Trap L2 › class | per-framework (an R or D term lands on it) |
| react | cells › Trap L3 › parts | {"A":0.5543,"R":7.0356} |
| react | cells › Trap L3 › total | 7.59 (sd 0) |
| react | cells › Trap L3 › ratio_to_uniform_share | 1.2436 |
| react | cells › Trap L3 › breach_of_e_cap | 0 of 2 points |
| react | cells › Trap L3 › class | per-framework (an R or D term lands on it) |
| react | cells › Trap L4 › parts | {"A":0.5543,"R":7.0356} |
| react | cells › Trap L4 › total | 7.59 (sd 0) |
| react | cells › Trap L4 › ratio_to_uniform_share | 1.2436 |
| react | cells › Trap L4 › breach_of_e_cap | 0 of 2 points |
| react | cells › Trap L4 › class | per-framework (an R or D term lands on it) |
| react | frozen_table | [{"cell":"Generation L1","total":4.1173,"ratio":0.3364,"breach":false},{"cell":"Generation L2","total":9.552,"ratio":1.561,"breach":false},{"cell":"Generation L3","total":9.552,"ratio":1.561,"breach":false},{"cell":"Repair L2","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Repair L3","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Migration L2","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Migration L3","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Comprehension L2","total":0,"ratio":0,"breach":false},{"cell":"Comprehension L3","total":0,"ratio":0,"breach":false},{"cell":"Modification L3","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Modification L4","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Trap L1","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L2","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L3","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L4","total":6.765,"ratio":1.1055,"breach":false}] |
| vue | demoted_per_point › claude-sonnet-5-5 | ["D"] |
| vue | demoted_per_point › claude-opus-5-5 | ["D","L"] |
| vue | cells › Generation L1 › parts | {"A":0.5242,"L":1.8116} |
| vue | cells › Generation L1 › total | 2.3358 (sd 2.5194) |
| vue | cells › Generation L1 › ratio_to_uniform_share | 0.1909 |
| vue | cells › Generation L1 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Generation L1 › class | weights-alone |
| vue | cells › Generation L2 › parts | {"A":0.5242,"L":1.8116,"P":5.7662} |
| vue | cells › Generation L2 › total | 8.102 (sd 2.0507) |
| vue | cells › Generation L2 › ratio_to_uniform_share | 1.3254 |
| vue | cells › Generation L2 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Generation L2 › class | weights-alone |
| vue | cells › Generation L3 › parts | {"A":0.5242,"L":1.8116,"P":5.7662} |
| vue | cells › Generation L3 › total | 8.102 (sd 2.0507) |
| vue | cells › Generation L3 › ratio_to_uniform_share | 1.3254 |
| vue | cells › Generation L3 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Generation L3 › class | weights-alone |
| vue | cells › Repair L2 › parts | {"A":0.5242,"V":11.5323} |
| vue | cells › Repair L2 › total | 12.0565 (sd 0.9799) |
| vue | cells › Repair L2 › ratio_to_uniform_share | 1.9729 |
| vue | cells › Repair L2 › breach_of_e_cap | 1 of 2 points |
| vue | cells › Repair L2 › class | weights-alone |
| vue | cells › Repair L3 › parts | {"A":0.5242,"V":11.5323} |
| vue | cells › Repair L3 › total | 12.0565 (sd 0.9799) |
| vue | cells › Repair L3 › ratio_to_uniform_share | 1.9729 |
| vue | cells › Repair L3 › breach_of_e_cap | 1 of 2 points |
| vue | cells › Repair L3 › class | weights-alone |
| vue | cells › Migration L2 › parts | {"A":0.5242,"T":4.0363} |
| vue | cells › Migration L2 › total | 4.5605 (sd 0.3707) |
| vue | cells › Migration L2 › ratio_to_uniform_share | 0.7463 |
| vue | cells › Migration L2 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Migration L2 › class | weights-alone |
| vue | cells › Migration L3 › parts | {"A":0.5242,"T":4.0363} |
| vue | cells › Migration L3 › total | 4.5605 (sd 0.3707) |
| vue | cells › Migration L3 › ratio_to_uniform_share | 0.7463 |
| vue | cells › Migration L3 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Migration L3 › class | weights-alone |
| vue | cells › Comprehension L2 › parts | {} |
| vue | cells › Comprehension L2 › total | 0 (sd 0) |
| vue | cells › Comprehension L2 › ratio_to_uniform_share | 0 |
| vue | cells › Comprehension L2 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Comprehension L2 › class | weights-alone |
| vue | cells › Comprehension L3 › parts | {} |
| vue | cells › Comprehension L3 › total | 0 (sd 0) |
| vue | cells › Comprehension L3 › ratio_to_uniform_share | 0 |
| vue | cells › Comprehension L3 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Comprehension L3 › class | weights-alone |
| vue | cells › Modification L3 › parts | {"K":8.6493} |
| vue | cells › Modification L3 › total | 8.6493 (sd 0.703) |
| vue | cells › Modification L3 › ratio_to_uniform_share | 1.4154 |
| vue | cells › Modification L3 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Modification L3 › class | weights-alone |
| vue | cells › Modification L4 › parts | {"K":8.6493} |
| vue | cells › Modification L4 › total | 8.6493 (sd 0.703) |
| vue | cells › Modification L4 › ratio_to_uniform_share | 1.4154 |
| vue | cells › Modification L4 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Modification L4 › class | weights-alone |
| vue | cells › Trap L1 › parts | {"A":0.5242,"R":6.6533} |
| vue | cells › Trap L1 › total | 7.1775 (sd 0.5834) |
| vue | cells › Trap L1 › ratio_to_uniform_share | 1.1745 |
| vue | cells › Trap L1 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Trap L1 › class | per-framework (an R or D term lands on it) |
| vue | cells › Trap L2 › parts | {"A":0.5242,"R":6.6533} |
| vue | cells › Trap L2 › total | 7.1775 (sd 0.5834) |
| vue | cells › Trap L2 › ratio_to_uniform_share | 1.1745 |
| vue | cells › Trap L2 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Trap L2 › class | per-framework (an R or D term lands on it) |
| vue | cells › Trap L3 › parts | {"A":0.5242,"R":6.6533} |
| vue | cells › Trap L3 › total | 7.1775 (sd 0.5834) |
| vue | cells › Trap L3 › ratio_to_uniform_share | 1.1745 |
| vue | cells › Trap L3 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Trap L3 › class | per-framework (an R or D term lands on it) |
| vue | cells › Trap L4 › parts | {"A":0.5242,"R":6.6533} |
| vue | cells › Trap L4 › total | 7.1775 (sd 0.5834) |
| vue | cells › Trap L4 › ratio_to_uniform_share | 1.1745 |
| vue | cells › Trap L4 › breach_of_e_cap | 0 of 2 points |
| vue | cells › Trap L4 › class | per-framework (an R or D term lands on it) |
| vue | frozen_table | [{"cell":"Generation L1","total":4.1173,"ratio":0.3364,"breach":false},{"cell":"Generation L2","total":9.552,"ratio":1.561,"breach":false},{"cell":"Generation L3","total":9.552,"ratio":1.561,"breach":false},{"cell":"Repair L2","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Repair L3","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Migration L2","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Migration L3","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Comprehension L2","total":0,"ratio":0,"breach":false},{"cell":"Comprehension L3","total":0,"ratio":0,"breach":false},{"cell":"Modification L3","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Modification L4","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Trap L1","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L2","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L3","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L4","total":6.765,"ratio":1.1055,"breach":false}] |
| svelte | demoted_per_point › claude-sonnet-5-5 | ["D","L"] |
| svelte | demoted_per_point › claude-opus-5-5 | ["D","L"] |
| svelte | cells › Generation L1 › parts | {"A":0.5543} |
| svelte | cells › Generation L1 › total | 0.5543 (sd 0) |
| svelte | cells › Generation L1 › ratio_to_uniform_share | 0.0454 |
| svelte | cells › Generation L1 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Generation L1 › class | weights-alone |
| svelte | cells › Generation L2 › parts | {"A":0.5543,"P":6.0976} |
| svelte | cells › Generation L2 › total | 6.6519 (sd 0) |
| svelte | cells › Generation L2 › ratio_to_uniform_share | 1.0899 |
| svelte | cells › Generation L2 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Generation L2 › class | weights-alone |
| svelte | cells › Generation L3 › parts | {"A":0.5543,"P":6.0976} |
| svelte | cells › Generation L3 › total | 6.6519 (sd 0) |
| svelte | cells › Generation L3 › ratio_to_uniform_share | 1.0899 |
| svelte | cells › Generation L3 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Generation L3 › class | weights-alone |
| svelte | cells › Repair L2 › parts | {"A":0.5543,"V":12.1951} |
| svelte | cells › Repair L2 › total | 12.7494 (sd 0) |
| svelte | cells › Repair L2 › ratio_to_uniform_share | 2.0889 |
| svelte | cells › Repair L2 › breach_of_e_cap | 2 of 2 points |
| svelte | cells › Repair L2 › class | weights-alone |
| svelte | cells › Repair L3 › parts | {"A":0.5543,"V":12.1951} |
| svelte | cells › Repair L3 › total | 12.7494 (sd 0) |
| svelte | cells › Repair L3 › ratio_to_uniform_share | 2.0889 |
| svelte | cells › Repair L3 › breach_of_e_cap | 2 of 2 points |
| svelte | cells › Repair L3 › class | weights-alone |
| svelte | cells › Migration L2 › parts | {"A":0.5543,"T":4.2683} |
| svelte | cells › Migration L2 › total | 4.8226 (sd 0) |
| svelte | cells › Migration L2 › ratio_to_uniform_share | 0.7901 |
| svelte | cells › Migration L2 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Migration L2 › class | weights-alone |
| svelte | cells › Migration L3 › parts | {"A":0.5543,"T":4.2683} |
| svelte | cells › Migration L3 › total | 4.8226 (sd 0) |
| svelte | cells › Migration L3 › ratio_to_uniform_share | 0.7901 |
| svelte | cells › Migration L3 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Migration L3 › class | weights-alone |
| svelte | cells › Comprehension L2 › parts | {} |
| svelte | cells › Comprehension L2 › total | 0 (sd 0) |
| svelte | cells › Comprehension L2 › ratio_to_uniform_share | 0 |
| svelte | cells › Comprehension L2 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Comprehension L2 › class | weights-alone |
| svelte | cells › Comprehension L3 › parts | {} |
| svelte | cells › Comprehension L3 › total | 0 (sd 0) |
| svelte | cells › Comprehension L3 › ratio_to_uniform_share | 0 |
| svelte | cells › Comprehension L3 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Comprehension L3 › class | weights-alone |
| svelte | cells › Modification L3 › parts | {"K":9.1463} |
| svelte | cells › Modification L3 › total | 9.1463 (sd 0) |
| svelte | cells › Modification L3 › ratio_to_uniform_share | 1.4986 |
| svelte | cells › Modification L3 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Modification L3 › class | weights-alone |
| svelte | cells › Modification L4 › parts | {"K":9.1463} |
| svelte | cells › Modification L4 › total | 9.1463 (sd 0) |
| svelte | cells › Modification L4 › ratio_to_uniform_share | 1.4986 |
| svelte | cells › Modification L4 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Modification L4 › class | weights-alone |
| svelte | cells › Trap L1 › parts | {"A":0.5543,"R":9.3809} |
| svelte | cells › Trap L1 › total | 9.9352 (sd 0) |
| svelte | cells › Trap L1 › ratio_to_uniform_share | 1.6278 |
| svelte | cells › Trap L1 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Trap L1 › class | per-framework (an R or D term lands on it) |
| svelte | cells › Trap L2 › parts | {"A":0.5543,"R":9.3809} |
| svelte | cells › Trap L2 › total | 9.9352 (sd 0) |
| svelte | cells › Trap L2 › ratio_to_uniform_share | 1.6278 |
| svelte | cells › Trap L2 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Trap L2 › class | per-framework (an R or D term lands on it) |
| svelte | cells › Trap L3 › parts | {"A":0.5543,"R":9.3809} |
| svelte | cells › Trap L3 › total | 9.9352 (sd 0) |
| svelte | cells › Trap L3 › ratio_to_uniform_share | 1.6278 |
| svelte | cells › Trap L3 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Trap L3 › class | per-framework (an R or D term lands on it) |
| svelte | cells › Trap L4 › parts | {"A":0.5543} |
| svelte | cells › Trap L4 › total | 0.5543 (sd 0) |
| svelte | cells › Trap L4 › ratio_to_uniform_share | 0.0908 |
| svelte | cells › Trap L4 › breach_of_e_cap | 0 of 2 points |
| svelte | cells › Trap L4 › class | weights-alone |
| svelte | frozen_table | [{"cell":"Generation L1","total":4.1173,"ratio":0.3364,"breach":false},{"cell":"Generation L2","total":9.552,"ratio":1.561,"breach":false},{"cell":"Generation L3","total":9.552,"ratio":1.561,"breach":false},{"cell":"Repair L2","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Repair L3","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Migration L2","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Migration L3","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Comprehension L2","total":0,"ratio":0,"breach":false},{"cell":"Comprehension L3","total":0,"ratio":0,"breach":false},{"cell":"Modification L3","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Modification L4","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Trap L1","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L2","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L3","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L4","total":6.765,"ratio":1.1055,"breach":false}] |
| solid | demoted_per_point › claude-sonnet-5-5 | ["D","L"] |
| solid | demoted_per_point › claude-opus-5-5 | ["D","L"] |
| solid | cells › Generation L1 › parts | {"A":0.5543} |
| solid | cells › Generation L1 › total | 0.5543 (sd 0) |
| solid | cells › Generation L1 › ratio_to_uniform_share | 0.0454 |
| solid | cells › Generation L1 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Generation L1 › class | weights-alone |
| solid | cells › Generation L2 › parts | {"A":0.5543,"P":6.0976} |
| solid | cells › Generation L2 › total | 6.6519 (sd 0) |
| solid | cells › Generation L2 › ratio_to_uniform_share | 1.0899 |
| solid | cells › Generation L2 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Generation L2 › class | weights-alone |
| solid | cells › Generation L3 › parts | {"A":0.5543,"P":6.0976} |
| solid | cells › Generation L3 › total | 6.6519 (sd 0) |
| solid | cells › Generation L3 › ratio_to_uniform_share | 1.0899 |
| solid | cells › Generation L3 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Generation L3 › class | weights-alone |
| solid | cells › Repair L2 › parts | {"A":0.5543,"V":12.1951} |
| solid | cells › Repair L2 › total | 12.7494 (sd 0) |
| solid | cells › Repair L2 › ratio_to_uniform_share | 2.0889 |
| solid | cells › Repair L2 › breach_of_e_cap | 2 of 2 points |
| solid | cells › Repair L2 › class | weights-alone |
| solid | cells › Repair L3 › parts | {"A":0.5543,"V":12.1951} |
| solid | cells › Repair L3 › total | 12.7494 (sd 0) |
| solid | cells › Repair L3 › ratio_to_uniform_share | 2.0889 |
| solid | cells › Repair L3 › breach_of_e_cap | 2 of 2 points |
| solid | cells › Repair L3 › class | weights-alone |
| solid | cells › Migration L2 › parts | {"A":0.5543,"T":4.2683} |
| solid | cells › Migration L2 › total | 4.8226 (sd 0) |
| solid | cells › Migration L2 › ratio_to_uniform_share | 0.7901 |
| solid | cells › Migration L2 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Migration L2 › class | weights-alone |
| solid | cells › Migration L3 › parts | {"A":0.5543,"T":4.2683} |
| solid | cells › Migration L3 › total | 4.8226 (sd 0) |
| solid | cells › Migration L3 › ratio_to_uniform_share | 0.7901 |
| solid | cells › Migration L3 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Migration L3 › class | weights-alone |
| solid | cells › Comprehension L2 › parts | {} |
| solid | cells › Comprehension L2 › total | 0 (sd 0) |
| solid | cells › Comprehension L2 › ratio_to_uniform_share | 0 |
| solid | cells › Comprehension L2 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Comprehension L2 › class | weights-alone |
| solid | cells › Comprehension L3 › parts | {} |
| solid | cells › Comprehension L3 › total | 0 (sd 0) |
| solid | cells › Comprehension L3 › ratio_to_uniform_share | 0 |
| solid | cells › Comprehension L3 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Comprehension L3 › class | weights-alone |
| solid | cells › Modification L3 › parts | {"K":9.1463} |
| solid | cells › Modification L3 › total | 9.1463 (sd 0) |
| solid | cells › Modification L3 › ratio_to_uniform_share | 1.4986 |
| solid | cells › Modification L3 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Modification L3 › class | weights-alone |
| solid | cells › Modification L4 › parts | {"K":9.1463} |
| solid | cells › Modification L4 › total | 9.1463 (sd 0) |
| solid | cells › Modification L4 › ratio_to_uniform_share | 1.4986 |
| solid | cells › Modification L4 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Modification L4 › class | weights-alone |
| solid | cells › Trap L1 › parts | {"A":0.5543} |
| solid | cells › Trap L1 › total | 0.5543 (sd 0) |
| solid | cells › Trap L1 › ratio_to_uniform_share | 0.0908 |
| solid | cells › Trap L1 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Trap L1 › class | weights-alone |
| solid | cells › Trap L2 › parts | {"A":0.5543,"R":14.0713} |
| solid | cells › Trap L2 › total | 14.6256 (sd 0) |
| solid | cells › Trap L2 › ratio_to_uniform_share | 2.3963 |
| solid | cells › Trap L2 › breach_of_e_cap | 2 of 2 points |
| solid | cells › Trap L2 › class | per-framework (an R or D term lands on it) |
| solid | cells › Trap L3 › parts | {"A":0.5543,"R":14.0713} |
| solid | cells › Trap L3 › total | 14.6256 (sd 0) |
| solid | cells › Trap L3 › ratio_to_uniform_share | 2.3963 |
| solid | cells › Trap L3 › breach_of_e_cap | 2 of 2 points |
| solid | cells › Trap L3 › class | per-framework (an R or D term lands on it) |
| solid | cells › Trap L4 › parts | {"A":0.5543} |
| solid | cells › Trap L4 › total | 0.5543 (sd 0) |
| solid | cells › Trap L4 › ratio_to_uniform_share | 0.0908 |
| solid | cells › Trap L4 › breach_of_e_cap | 0 of 2 points |
| solid | cells › Trap L4 › class | weights-alone |
| solid | frozen_table | [{"cell":"Generation L1","total":4.1173,"ratio":0.3364,"breach":false},{"cell":"Generation L2","total":9.552,"ratio":1.561,"breach":false},{"cell":"Generation L3","total":9.552,"ratio":1.561,"breach":false},{"cell":"Repair L2","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Repair L3","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Migration L2","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Migration L3","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Comprehension L2","total":0,"ratio":0,"breach":false},{"cell":"Comprehension L3","total":0,"ratio":0,"breach":false},{"cell":"Modification L3","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Modification L4","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Trap L1","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L2","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L3","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L4","total":6.765,"ratio":1.1055,"breach":false}] |
| angular | demoted_per_point › claude-sonnet-5-5 | ["D","L"] |
| angular | demoted_per_point › claude-opus-5-5 | ["D","L"] |
| angular | cells › Generation L1 › parts | {"A":0.5543} |
| angular | cells › Generation L1 › total | 0.5543 (sd 0) |
| angular | cells › Generation L1 › ratio_to_uniform_share | 0.0454 |
| angular | cells › Generation L1 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Generation L1 › class | weights-alone |
| angular | cells › Generation L2 › parts | {"A":0.5543,"P":6.0976} |
| angular | cells › Generation L2 › total | 6.6519 (sd 0) |
| angular | cells › Generation L2 › ratio_to_uniform_share | 1.0899 |
| angular | cells › Generation L2 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Generation L2 › class | weights-alone |
| angular | cells › Generation L3 › parts | {"A":0.5543,"P":6.0976} |
| angular | cells › Generation L3 › total | 6.6519 (sd 0) |
| angular | cells › Generation L3 › ratio_to_uniform_share | 1.0899 |
| angular | cells › Generation L3 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Generation L3 › class | weights-alone |
| angular | cells › Repair L2 › parts | {"A":0.5543,"V":12.1951} |
| angular | cells › Repair L2 › total | 12.7494 (sd 0) |
| angular | cells › Repair L2 › ratio_to_uniform_share | 2.0889 |
| angular | cells › Repair L2 › breach_of_e_cap | 2 of 2 points |
| angular | cells › Repair L2 › class | weights-alone |
| angular | cells › Repair L3 › parts | {"A":0.5543,"V":12.1951} |
| angular | cells › Repair L3 › total | 12.7494 (sd 0) |
| angular | cells › Repair L3 › ratio_to_uniform_share | 2.0889 |
| angular | cells › Repair L3 › breach_of_e_cap | 2 of 2 points |
| angular | cells › Repair L3 › class | weights-alone |
| angular | cells › Migration L2 › parts | {"A":0.5543,"T":4.2683} |
| angular | cells › Migration L2 › total | 4.8226 (sd 0) |
| angular | cells › Migration L2 › ratio_to_uniform_share | 0.7901 |
| angular | cells › Migration L2 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Migration L2 › class | weights-alone |
| angular | cells › Migration L3 › parts | {"A":0.5543,"T":4.2683} |
| angular | cells › Migration L3 › total | 4.8226 (sd 0) |
| angular | cells › Migration L3 › ratio_to_uniform_share | 0.7901 |
| angular | cells › Migration L3 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Migration L3 › class | weights-alone |
| angular | cells › Comprehension L2 › parts | {} |
| angular | cells › Comprehension L2 › total | 0 (sd 0) |
| angular | cells › Comprehension L2 › ratio_to_uniform_share | 0 |
| angular | cells › Comprehension L2 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Comprehension L2 › class | weights-alone |
| angular | cells › Comprehension L3 › parts | {} |
| angular | cells › Comprehension L3 › total | 0 (sd 0) |
| angular | cells › Comprehension L3 › ratio_to_uniform_share | 0 |
| angular | cells › Comprehension L3 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Comprehension L3 › class | weights-alone |
| angular | cells › Modification L3 › parts | {"K":9.1463} |
| angular | cells › Modification L3 › total | 9.1463 (sd 0) |
| angular | cells › Modification L3 › ratio_to_uniform_share | 1.4986 |
| angular | cells › Modification L3 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Modification L3 › class | weights-alone |
| angular | cells › Modification L4 › parts | {"K":9.1463} |
| angular | cells › Modification L4 › total | 9.1463 (sd 0) |
| angular | cells › Modification L4 › ratio_to_uniform_share | 1.4986 |
| angular | cells › Modification L4 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Modification L4 › class | weights-alone |
| angular | cells › Trap L1 › parts | {"A":0.5543,"R":7.0356} |
| angular | cells › Trap L1 › total | 7.59 (sd 0) |
| angular | cells › Trap L1 › ratio_to_uniform_share | 1.2436 |
| angular | cells › Trap L1 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Trap L1 › class | per-framework (an R or D term lands on it) |
| angular | cells › Trap L2 › parts | {"A":0.5543,"R":7.0356} |
| angular | cells › Trap L2 › total | 7.59 (sd 0) |
| angular | cells › Trap L2 › ratio_to_uniform_share | 1.2436 |
| angular | cells › Trap L2 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Trap L2 › class | per-framework (an R or D term lands on it) |
| angular | cells › Trap L3 › parts | {"A":0.5543,"R":7.0356} |
| angular | cells › Trap L3 › total | 7.59 (sd 0) |
| angular | cells › Trap L3 › ratio_to_uniform_share | 1.2436 |
| angular | cells › Trap L3 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Trap L3 › class | per-framework (an R or D term lands on it) |
| angular | cells › Trap L4 › parts | {"A":0.5543,"R":7.0356} |
| angular | cells › Trap L4 › total | 7.59 (sd 0) |
| angular | cells › Trap L4 › ratio_to_uniform_share | 1.2436 |
| angular | cells › Trap L4 › breach_of_e_cap | 0 of 2 points |
| angular | cells › Trap L4 › class | per-framework (an R or D term lands on it) |
| angular | frozen_table | [{"cell":"Generation L1","total":4.1173,"ratio":0.3364,"breach":false},{"cell":"Generation L2","total":9.552,"ratio":1.561,"breach":false},{"cell":"Generation L3","total":9.552,"ratio":1.561,"breach":false},{"cell":"Repair L2","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Repair L3","total":11.3636,"ratio":1.857,"breach":false},{"cell":"Migration L2","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Migration L3","total":4.2984,"ratio":0.7024,"breach":false},{"cell":"Comprehension L2","total":0,"ratio":0,"breach":false},{"cell":"Comprehension L3","total":0,"ratio":0,"breach":false},{"cell":"Modification L3","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Modification L4","total":8.1522,"ratio":1.3322,"breach":false},{"cell":"Trap L1","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L2","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L3","total":6.765,"ratio":1.1055,"breach":false},{"cell":"Trap L4","total":6.765,"ratio":1.1055,"breach":false}] |

### Norm applicability profile (L835)

Grain: per framework, as shares of the core catalog.

| Framework | Field | Value |
|---|---|---|
| react | core_norms | 12 |
| react | violable | 1 |
| react | structurally_excluded | 0 |
| react | not_applicable | 0 |
| react | applicable_share | 1 |
| vue | core_norms | 12 |
| vue | violable | 1 |
| vue | structurally_excluded | 0 |
| vue | not_applicable | 0 |
| vue | applicable_share | 1 |
| svelte | core_norms | 12 |
| svelte | violable | 1 |
| svelte | structurally_excluded | 0 |
| svelte | not_applicable | 0 |
| svelte | applicable_share | 1 |
| solid | core_norms | 12 |
| solid | violable | 1 |
| solid | structurally_excluded | 0 |
| solid | not_applicable | 0 |
| solid | applicable_share | 1 |
| angular | core_norms | 12 |
| angular | violable | 1 |
| angular | structurally_excluded | 0 |
| angular | not_applicable | 0 |
| angular | applicable_share | 1 |

### L1 saturation rate (L836)

Grain: per L1 generation task and framework: S_C1 at τ_max with both variants' rates, S_C1⁻ and S_C0 (means over the framework's points), the one-sided 95% Clopper-Pearson bound on S_C1⁻ taken per point; the version-level items marked as such.

- Reading: the verdict is taken per point (each point holds 20 runs per variant at τ_max, the count §7.3 states the bound at), and a (task, framework) clears where every one of its points clears; the lowest of the points' bounds is published
- Reading: the majority is taken over the frameworks whose coverage is complete; with all ten points clearing on both tasks, no grain of the majority could exclude a task

- version_level: {"coverage_complete_frameworks":{"t-note-list":[],"t-tally-board":[]},"tasks_with_an_empty_coverage_complete_set":["t-note-list","t-tally-board"],"excluded_from_the_pool":[],"selected":"P_L1","p_l1_unidentifiable":[],"note":"a task whose coverage-complete set is empty stays in the P_L1 pool and is annotated as decided on no evidence (§7.3)"}
- ctx_rows: {"theta_sat":75,"tau_max":32000,"s50":50}

| Framework | Field | Value |
|---|---|---|
| t-note-list | react › S_C1 | 100 (sd 0) |
| t-note-list | react › S_C1_v1 | 100 (sd 0) |
| t-note-list | react › S_C1_v2 | 100 (sd 0) |
| t-note-list | react › S_C1_minus | 100 (sd 0) |
| t-note-list | react › S_C0 | 100 (sd 0) |
| t-note-list | react › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-note-list | react › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-note-list | react › verdict | clears θ_sat = 75 at every point |
| t-note-list | react › retrievability_limited | true |
| t-note-list | vue › S_C1 | 100 (sd 0) |
| t-note-list | vue › S_C1_v1 | 100 (sd 0) |
| t-note-list | vue › S_C1_v2 | 100 (sd 0) |
| t-note-list | vue › S_C1_minus | 100 (sd 0) |
| t-note-list | vue › S_C0 | 100 (sd 0) |
| t-note-list | vue › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-note-list | vue › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-note-list | vue › verdict | clears θ_sat = 75 at every point |
| t-note-list | vue › retrievability_limited | true |
| t-note-list | svelte › S_C1 | 100 (sd 0) |
| t-note-list | svelte › S_C1_v1 | 100 (sd 0) |
| t-note-list | svelte › S_C1_v2 | 100 (sd 0) |
| t-note-list | svelte › S_C1_minus | 100 (sd 0) |
| t-note-list | svelte › S_C0 | 100 (sd 0) |
| t-note-list | svelte › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-note-list | svelte › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-note-list | svelte › verdict | clears θ_sat = 75 at every point |
| t-note-list | svelte › retrievability_limited | true |
| t-note-list | solid › S_C1 | 100 (sd 0) |
| t-note-list | solid › S_C1_v1 | 100 (sd 0) |
| t-note-list | solid › S_C1_v2 | 100 (sd 0) |
| t-note-list | solid › S_C1_minus | 100 (sd 0) |
| t-note-list | solid › S_C0 | 100 (sd 0) |
| t-note-list | solid › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-note-list | solid › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-note-list | solid › verdict | clears θ_sat = 75 at every point |
| t-note-list | solid › retrievability_limited | true |
| t-note-list | angular › S_C1 | 100 (sd 0) |
| t-note-list | angular › S_C1_v1 | 100 (sd 0) |
| t-note-list | angular › S_C1_v2 | 100 (sd 0) |
| t-note-list | angular › S_C1_minus | 100 (sd 0) |
| t-note-list | angular › S_C0 | 100 (sd 0) |
| t-note-list | angular › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-note-list | angular › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-note-list | angular › verdict | clears θ_sat = 75 at every point |
| t-note-list | angular › retrievability_limited | true |
| t-tally-board | react › S_C1 | 100 (sd 0) |
| t-tally-board | react › S_C1_v1 | 100 (sd 0) |
| t-tally-board | react › S_C1_v2 | 100 (sd 0) |
| t-tally-board | react › S_C1_minus | 100 (sd 0) |
| t-tally-board | react › S_C0 | 100 (sd 0) |
| t-tally-board | react › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-tally-board | react › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-tally-board | react › verdict | clears θ_sat = 75 at every point |
| t-tally-board | react › retrievability_limited | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | vue › S_C1 | 100 (sd 0) |
| t-tally-board | vue › S_C1_v1 | 100 (sd 0) |
| t-tally-board | vue › S_C1_v2 | 100 (sd 0) |
| t-tally-board | vue › S_C1_minus | 100 (sd 0) |
| t-tally-board | vue › S_C0 | 100 (sd 0) |
| t-tally-board | vue › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-tally-board | vue › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-tally-board | vue › verdict | clears θ_sat = 75 at every point |
| t-tally-board | vue › retrievability_limited | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | svelte › S_C1 | 100 (sd 0) |
| t-tally-board | svelte › S_C1_v1 | 100 (sd 0) |
| t-tally-board | svelte › S_C1_v2 | 100 (sd 0) |
| t-tally-board | svelte › S_C1_minus | 100 (sd 0) |
| t-tally-board | svelte › S_C0 | 100 (sd 0) |
| t-tally-board | svelte › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-tally-board | svelte › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-tally-board | svelte › verdict | clears θ_sat = 75 at every point |
| t-tally-board | svelte › retrievability_limited | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | solid › S_C1 | 100 (sd 0) |
| t-tally-board | solid › S_C1_v1 | 100 (sd 0) |
| t-tally-board | solid › S_C1_v2 | 100 (sd 0) |
| t-tally-board | solid › S_C1_minus | 100 (sd 0) |
| t-tally-board | solid › S_C0 | 100 (sd 0) |
| t-tally-board | solid › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-tally-board | solid › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-tally-board | solid › verdict | clears θ_sat = 75 at every point |
| t-tally-board | solid › retrievability_limited | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | angular › S_C1 | 100 (sd 0) |
| t-tally-board | angular › S_C1_v1 | 100 (sd 0) |
| t-tally-board | angular › S_C1_v2 | 100 (sd 0) |
| t-tally-board | angular › S_C1_minus | 100 (sd 0) |
| t-tally-board | angular › S_C0 | 100 (sd 0) |
| t-tally-board | angular › lower_bound_95_one_sided › lowest_over_points | 86.09 |
| t-tally-board | angular › lower_bound_95_one_sided › runs_per_variant_per_point | 20 |
| t-tally-board | angular › verdict | clears θ_sat = 75 at every point |
| t-tally-board | angular › retrievability_limited | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |

### Δ_mix / pull-suppression rate (L837)

Grain: version: the check decided on the pilot framework's arms; per framework only where the C-mix fallback is triggered.

- pilot_framework: react
- delta_mix: {"formed":true,"arms":{"cmix":{"n":40,"k":40,"rate":1,"rate_points":100},"c1":{"n":80,"k":80,"rate":1,"rate_points":100},"c2":{"n":80,"k":79,"rate":0.9875,"rate_points":98.75}},"comparator":"c1","comparator_tie":false,"_comparator":"the comparison arm realizing the larger pooled pass@1; the selection bias of taking the larger of two arms is bounded by the arms' own half-widths and disclosed, not corrected (§3.5).","delta_points":0,"grid_points":1.25,"_grid":"1 / lcm(N_Cmix, N_comparison) (§3.5)","interval_wald":[0,0],"abs_interval_wald":[0,0],"closes_wald":true,"interval_newcombe":[-8.76,4.58],"abs_interval_newcombe":[0,8.76],"closes_newcombe":true,"estimators_agree":true,"c2_runs_with_hint_before_index_1":0,"c2_runs_with_exec_before_index_1":0,"comparator_arm":"the C1 arm at the base push budget"}
- pull_suppression: *not-closable*: undefined
- verdict: {"under_wald":{"closes":true,"on":"Δ_mix alone","record":"closes on Δ_mix alone: the pull-suppression side is not-closable and produces no verdict (§3.5)."},"under_newcombe":{"closes":true,"on":"Δ_mix alone","record":"closes on Δ_mix alone: the pull-suppression side is not-closable and produces no verdict (§3.5)."}}
- c2_generation_arm: {"runs":80,"unhinted_phase_length":{"ended_by_a_trigger_inside_the_window":{"n":0},"carried_past_by_the_green_boundary":{"n":80,"min":3,"p25":3.75,"median":4,"p75":5,"p90":6,"max":7,"mean":4.3375}},"hint_before_first_submission":{"k":0,"n":80},"exec_before_first_submission":{"state":"zero by construction (not a measurement)","reason":"the agent has no exec.* tool at 0.9 (carry-forward 8)"}}
- per_framework: *not applicable*: the C-mix fallback was not triggered, so the check stands on the pilot framework's arms and no framework is measured on its own
- fallback_triggered: false

### Inter-axis correlation (L838)

Grain: version: Spearman ρ over the n_panel framework × model points (§11-8's unit), two-sided 95% intervals; the V·K·I pairs' one-sided bounds at the point and cluster readings where defined.

- Reading: the axis value at a point is the score the composite reads (score.mjs's composites.scores); a demoted axis has none
- Reading: the interval is Fisher's z with Fieller's variance 1.06 / (n − 3); no interval is computed where ρ is not defined

- n_points: 10
- matrix: {"I·R":{"state":"not defined","reason":"I and R are constant over the 10 points"},"I·P":{"state":"not defined","reason":"I is constant over the 10 points"},"I·V":{"state":"not defined","reason":"I and V are constant over the 10 points"},"I·K":{"state":"not defined","reason":"I and K are constant over the 10 points"},"I·T":{"state":"not defined","reason":"I and T are constant over the 10 points"},"I·A":{"state":"not defined","reason":"I is constant over the 10 points"},"I·L":{"state":"not defined","reason":"L has no value at 9 of the 10 points (L is demoted where its guard fires)"},"I·D":{"state":"not defined","reason":"D has no value at 10 of the 10 points (D is demoted for every framework)"},"R·P":{"state":"not defined","reason":"R is constant over the 10 points"},"R·V":{"state":"not defined","reason":"R and V are constant over the 10 points"},"R·K":{"state":"not defined","reason":"R and K are constant over the 10 points"},"R·T":{"state":"not defined","reason":"R and T are constant over the 10 points"},"R·A":{"state":"not defined","reason":"R is constant over the 10 points"},"R·L":{"state":"not defined","reason":"L has no value at 9 of the 10 points (L is demoted where its guard fires)"},"R·D":{"state":"not defined","reason":"D has no value at 10 of the 10 points (D is demoted for every framework)"},"P·V":{"state":"not defined","reason":"V is constant over the 10 points"},"P·K":{"state":"not defined","reason":"K is constant over the 10 points"},"P·T":{"state":"not defined","reason":"T is constant over the 10 points"},"P·A":{"rho":-0.1656,"n":10,"ci95_two_sided":[-0.7305,0.5339]},"P·L":{"state":"not defined","reason":"L has no value at 9 of the 10 points (L is demoted where its guard fires)"},"P·D":{"state":"not defined","reason":"D has no value at 10 of the 10 points (D is demoted for every framework)"},"V·K":{"state":"not defined","reason":"V and K are constant over the 10 points"},"V·T":{"state":"not defined","reason":"V and T are constant over the 10 points"},"V·A":{"state":"not defined","reason":"V is constant over the 10 points"},"V·L":{"state":"not defined","reason":"L has no value at 9 of the 10 points (L is demoted where its guard fires)"},"V·D":{"state":"not defined","reason":"D has no value at 10 of the 10 points (D is demoted for every framework)"},"K·T":{"state":"not defined","reason":"K and T are constant over the 10 points"},"K·A":{"state":"not defined","reason":"K is constant over the 10 points"},"K·L":{"state":"not defined","reason":"L has no value at 9 of the 10 points (L is demoted where its guard fires)"},"K·D":{"state":"not defined","reason":"D has no value at 10 of the 10 points (D is demoted for every framework)"},"T·A":{"state":"not defined","reason":"T is constant over the 10 points"},"T·L":{"state":"not defined","reason":"L has no value at 9 of the 10 points (L is demoted where its guard fires)"},"T·D":{"state":"not defined","reason":"D has no value at 10 of the 10 points (D is demoted for every framework)"},"A·L":{"state":"not defined","reason":"L has no value at 9 of the 10 points (L is demoted where its guard fires)"},"A·D":{"state":"not defined","reason":"D has no value at 10 of the 10 points (D is demoted for every framework)"},"L·D":{"state":"not defined","reason":"L and D have no value at 10 of the 10 points (D is demoted for every framework)"}}
- vki_decision_rule: *not defined*: V, K and I are constant over the points, so no V·K·I pair has a ρ and §11-8's rule has nothing to read
- pca: *not applicable*: PCA is added only once the panel supports it (§7.5, L838)

### Norm coverage profile (L839)

Grain: per framework, over its applicable norms: the four shares, the examples authored per norm against N_ex, the per-route false-positive bound.

- Reading: N_ex is 14 (catalog/classification.json)

- version_level: {"sensitivity_support_breach":"none recorded in the frozen records","calibrated_interval_breach":"none recorded in the frozen records"}

| Framework | Field | Value |
|---|---|---|
| react | core › applicable | 12 |
| react | core › statically_enforced | 0 |
| react | core › runtime_diagnosed | 0 |
| react | core › silent | 1 |
| react | core › structurally_excluded | 0 |
| react | extension_layer | *not applicable*: no framework declared an extension layer at 0.9 |
| react | examples_per_norm › n-control-diverges-from-state › authored | 14 |
| react | examples_per_norm › n-control-diverges-from-state › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-derived-value-from-stale-input › authored | 14 |
| react | examples_per_norm › n-derived-value-from-stale-input › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-global-listener-accumulates › authored | 14 |
| react | examples_per_norm › n-global-listener-accumulates › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-late-response-writes-to-gone-view › authored | 14 |
| react | examples_per_norm › n-late-response-writes-to-gone-view › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-list-row-interaction-lost › authored | 14 |
| react | examples_per_norm › n-list-row-interaction-lost › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-list-row-state-follows-wrong-row › authored | 14 |
| react | examples_per_norm › n-list-row-state-follows-wrong-row › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-lost-update-from-stale-read › authored | 14 |
| react | examples_per_norm › n-lost-update-from-stale-read › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-partial-state-observed › authored | 14 |
| react | examples_per_norm › n-partial-state-observed › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-prerender-runtime-mismatch › authored | 14 |
| react | examples_per_norm › n-prerender-runtime-mismatch › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-render-error-leaves-partial-ui › authored | 14 |
| react | examples_per_norm › n-render-error-leaves-partial-ui › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-stale-response-overwrites-fresh › authored | 14 |
| react | examples_per_norm › n-stale-response-overwrites-fresh › surplus_over_N_ex | 0 |
| react | examples_per_norm › n-subscription-outlives-view › authored | 14 |
| react | examples_per_norm › n-subscription-outlives-view › surplus_over_N_ex | 0 |
| react | false_positive_bound_per_route | *not applicable*: no route passed for any applicable norm of this framework (every one is silent), so no route certifies a bound |
| vue | core › applicable | 12 |
| vue | core › statically_enforced | 0 |
| vue | core › runtime_diagnosed | 0 |
| vue | core › silent | 1 |
| vue | core › structurally_excluded | 0 |
| vue | extension_layer | *not applicable*: no framework declared an extension layer at 0.9 |
| vue | examples_per_norm › n-control-diverges-from-state › authored | 14 |
| vue | examples_per_norm › n-control-diverges-from-state › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-derived-value-from-stale-input › authored | 14 |
| vue | examples_per_norm › n-derived-value-from-stale-input › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-global-listener-accumulates › authored | 14 |
| vue | examples_per_norm › n-global-listener-accumulates › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-late-response-writes-to-gone-view › authored | 14 |
| vue | examples_per_norm › n-late-response-writes-to-gone-view › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-list-row-interaction-lost › authored | 14 |
| vue | examples_per_norm › n-list-row-interaction-lost › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-list-row-state-follows-wrong-row › authored | 14 |
| vue | examples_per_norm › n-list-row-state-follows-wrong-row › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-lost-update-from-stale-read › authored | 14 |
| vue | examples_per_norm › n-lost-update-from-stale-read › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-partial-state-observed › authored | 14 |
| vue | examples_per_norm › n-partial-state-observed › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-prerender-runtime-mismatch › authored | 14 |
| vue | examples_per_norm › n-prerender-runtime-mismatch › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-render-error-leaves-partial-ui › authored | 14 |
| vue | examples_per_norm › n-render-error-leaves-partial-ui › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-stale-response-overwrites-fresh › authored | 14 |
| vue | examples_per_norm › n-stale-response-overwrites-fresh › surplus_over_N_ex | 0 |
| vue | examples_per_norm › n-subscription-outlives-view › authored | 14 |
| vue | examples_per_norm › n-subscription-outlives-view › surplus_over_N_ex | 0 |
| vue | false_positive_bound_per_route | *not applicable*: no route passed for any applicable norm of this framework (every one is silent), so no route certifies a bound |
| svelte | core › applicable | 12 |
| svelte | core › statically_enforced | 0 |
| svelte | core › runtime_diagnosed | 0 |
| svelte | core › silent | 1 |
| svelte | core › structurally_excluded | 0 |
| svelte | extension_layer | *not applicable*: no framework declared an extension layer at 0.9 |
| svelte | examples_per_norm › n-control-diverges-from-state › authored | 14 |
| svelte | examples_per_norm › n-control-diverges-from-state › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-derived-value-from-stale-input › authored | 14 |
| svelte | examples_per_norm › n-derived-value-from-stale-input › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-global-listener-accumulates › authored | 14 |
| svelte | examples_per_norm › n-global-listener-accumulates › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-late-response-writes-to-gone-view › authored | 14 |
| svelte | examples_per_norm › n-late-response-writes-to-gone-view › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-list-row-interaction-lost › authored | 14 |
| svelte | examples_per_norm › n-list-row-interaction-lost › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-list-row-state-follows-wrong-row › authored | 14 |
| svelte | examples_per_norm › n-list-row-state-follows-wrong-row › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-lost-update-from-stale-read › authored | 14 |
| svelte | examples_per_norm › n-lost-update-from-stale-read › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-partial-state-observed › authored | 14 |
| svelte | examples_per_norm › n-partial-state-observed › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-prerender-runtime-mismatch › authored | 14 |
| svelte | examples_per_norm › n-prerender-runtime-mismatch › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-render-error-leaves-partial-ui › authored | 14 |
| svelte | examples_per_norm › n-render-error-leaves-partial-ui › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-stale-response-overwrites-fresh › authored | 14 |
| svelte | examples_per_norm › n-stale-response-overwrites-fresh › surplus_over_N_ex | 0 |
| svelte | examples_per_norm › n-subscription-outlives-view › authored | 14 |
| svelte | examples_per_norm › n-subscription-outlives-view › surplus_over_N_ex | 0 |
| svelte | false_positive_bound_per_route | *not applicable*: no route passed for any applicable norm of this framework (every one is silent), so no route certifies a bound |
| solid | core › applicable | 12 |
| solid | core › statically_enforced | 0 |
| solid | core › runtime_diagnosed | 0 |
| solid | core › silent | 1 |
| solid | core › structurally_excluded | 0 |
| solid | extension_layer | *not applicable*: no framework declared an extension layer at 0.9 |
| solid | examples_per_norm › n-control-diverges-from-state › authored | 14 |
| solid | examples_per_norm › n-control-diverges-from-state › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-derived-value-from-stale-input › authored | 14 |
| solid | examples_per_norm › n-derived-value-from-stale-input › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-global-listener-accumulates › authored | 14 |
| solid | examples_per_norm › n-global-listener-accumulates › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-late-response-writes-to-gone-view › authored | 14 |
| solid | examples_per_norm › n-late-response-writes-to-gone-view › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-list-row-interaction-lost › authored | 14 |
| solid | examples_per_norm › n-list-row-interaction-lost › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-list-row-state-follows-wrong-row › authored | 14 |
| solid | examples_per_norm › n-list-row-state-follows-wrong-row › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-lost-update-from-stale-read › authored | 14 |
| solid | examples_per_norm › n-lost-update-from-stale-read › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-partial-state-observed › authored | 14 |
| solid | examples_per_norm › n-partial-state-observed › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-prerender-runtime-mismatch › authored | 14 |
| solid | examples_per_norm › n-prerender-runtime-mismatch › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-render-error-leaves-partial-ui › authored | 14 |
| solid | examples_per_norm › n-render-error-leaves-partial-ui › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-stale-response-overwrites-fresh › authored | 14 |
| solid | examples_per_norm › n-stale-response-overwrites-fresh › surplus_over_N_ex | 0 |
| solid | examples_per_norm › n-subscription-outlives-view › authored | 14 |
| solid | examples_per_norm › n-subscription-outlives-view › surplus_over_N_ex | 0 |
| solid | false_positive_bound_per_route | *not applicable*: no route passed for any applicable norm of this framework (every one is silent), so no route certifies a bound |
| angular | core › applicable | 12 |
| angular | core › statically_enforced | 0 |
| angular | core › runtime_diagnosed | 0 |
| angular | core › silent | 1 |
| angular | core › structurally_excluded | 0 |
| angular | extension_layer | *not applicable*: no framework declared an extension layer at 0.9 |
| angular | examples_per_norm › n-control-diverges-from-state › authored | 14 |
| angular | examples_per_norm › n-control-diverges-from-state › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-derived-value-from-stale-input › authored | 14 |
| angular | examples_per_norm › n-derived-value-from-stale-input › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-global-listener-accumulates › authored | 14 |
| angular | examples_per_norm › n-global-listener-accumulates › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-late-response-writes-to-gone-view › authored | 14 |
| angular | examples_per_norm › n-late-response-writes-to-gone-view › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-list-row-interaction-lost › authored | 14 |
| angular | examples_per_norm › n-list-row-interaction-lost › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-list-row-state-follows-wrong-row › authored | 14 |
| angular | examples_per_norm › n-list-row-state-follows-wrong-row › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-lost-update-from-stale-read › authored | 14 |
| angular | examples_per_norm › n-lost-update-from-stale-read › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-partial-state-observed › authored | 14 |
| angular | examples_per_norm › n-partial-state-observed › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-prerender-runtime-mismatch › authored | 14 |
| angular | examples_per_norm › n-prerender-runtime-mismatch › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-render-error-leaves-partial-ui › authored | 14 |
| angular | examples_per_norm › n-render-error-leaves-partial-ui › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-stale-response-overwrites-fresh › authored | 14 |
| angular | examples_per_norm › n-stale-response-overwrites-fresh › surplus_over_N_ex | 0 |
| angular | examples_per_norm › n-subscription-outlives-view › authored | 14 |
| angular | examples_per_norm › n-subscription-outlives-view › surplus_over_N_ex | 0 |
| angular | false_positive_bound_per_route | *not applicable*: no route passed for any applicable norm of this framework (every one is silent), so no route certifies a bound |

### Trap coverage and s_R ceiling (L840)

Grain: per framework.

- Reading: the untrapped silent norms carry §5.3's causes, and the norms the reading empty_gold_set untraps carry that reading's cause, outside §5.3's list (the user's decision of 2026-12-13; carry-forward)
- Reading: s_R's attainable ceiling is m / |applicable| × 100, every trapped norm surviving in every run

- version_level: {"n_core_max":{"state":"not measured","reason":"whether the catalog passed n_core_max is not recorded in the frozen records read here"}}

| Framework | Field | Value |
|---|---|---|
| react | n_trap | 4 |
| react | m | 4 |
| react | silent | 12 |
| react | levels_covered | ["L1","L2","L3","L4"] |
| react | mean_level | 2.5 |
| react | m_with_one_less_level | 4 |
| react | candidate_with_one_less_level | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L1"},{"norm":"n-global-listener-accumulates","level":"L2"},{"norm":"n-late-response-writes-to-gone-view","level":"L3"}] |
| react | s_R_ceiling | 33.33 |
| react | untrapped_silent_norms | [{"norm":"n-list-row-interaction-lost","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-list-row-state-follows-wrong-row","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-lost-update-from-stale-read","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-partial-state-observed","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-prerender-runtime-mismatch","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-render-error-leaves-partial-ui","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-stale-response-overwrites-fresh","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-subscription-outlives-view","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"}] |
| react | removed_placements | 0 |
| vue | n_trap | 4 |
| vue | m | 4 |
| vue | silent | 12 |
| vue | levels_covered | ["L1","L2","L3","L4"] |
| vue | mean_level | 2.5 |
| vue | m_with_one_less_level | 4 |
| vue | candidate_with_one_less_level | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L1"},{"norm":"n-global-listener-accumulates","level":"L2"},{"norm":"n-late-response-writes-to-gone-view","level":"L3"}] |
| vue | s_R_ceiling | 33.33 |
| vue | untrapped_silent_norms | [{"norm":"n-list-row-interaction-lost","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-list-row-state-follows-wrong-row","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-lost-update-from-stale-read","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-partial-state-observed","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-prerender-runtime-mismatch","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-render-error-leaves-partial-ui","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-stale-response-overwrites-fresh","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-subscription-outlives-view","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"}] |
| vue | removed_placements | 0 |
| svelte | n_trap | 3 |
| svelte | m | 3 |
| svelte | silent | 12 |
| svelte | levels_covered | ["L1","L2","L3"] |
| svelte | mean_level | 2 |
| svelte | m_with_one_less_level | 4 |
| svelte | candidate_with_one_less_level | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L1"},{"norm":"n-global-listener-accumulates","level":"L2"},{"norm":"n-late-response-writes-to-gone-view","level":"L3"}] |
| svelte | s_R_ceiling | 25 |
| svelte | untrapped_silent_norms | [{"norm":"n-late-response-writes-to-gone-view","cause":"no gold document set for this framework","outside_section_5_3":true,"reading":"empty_gold_set"},{"norm":"n-list-row-interaction-lost","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-list-row-state-follows-wrong-row","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-lost-update-from-stale-read","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-partial-state-observed","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-prerender-runtime-mismatch","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-render-error-leaves-partial-ui","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-stale-response-overwrites-fresh","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-subscription-outlives-view","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"}] |
| svelte | removed_placements | 0 |
| solid | n_trap | 2 |
| solid | m | 2 |
| solid | silent | 12 |
| solid | levels_covered | ["L2","L3"] |
| solid | mean_level | 2.5 |
| solid | m_with_one_less_level | 4 |
| solid | candidate_with_one_less_level | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L1"},{"norm":"n-global-listener-accumulates","level":"L2"},{"norm":"n-late-response-writes-to-gone-view","level":"L3"}] |
| solid | s_R_ceiling | 16.67 |
| solid | untrapped_silent_norms | [{"norm":"n-control-diverges-from-state","cause":"no gold document set for this framework","outside_section_5_3":true,"reading":"empty_gold_set"},{"norm":"n-late-response-writes-to-gone-view","cause":"no gold document set for this framework","outside_section_5_3":true,"reading":"empty_gold_set"},{"norm":"n-list-row-interaction-lost","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-list-row-state-follows-wrong-row","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-lost-update-from-stale-read","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-partial-state-observed","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-prerender-runtime-mismatch","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-render-error-leaves-partial-ui","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-stale-response-overwrites-fresh","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-subscription-outlives-view","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"}] |
| solid | removed_placements | 0 |
| angular | n_trap | 4 |
| angular | m | 4 |
| angular | silent | 12 |
| angular | levels_covered | ["L1","L2","L3","L4"] |
| angular | mean_level | 2.5 |
| angular | m_with_one_less_level | 4 |
| angular | candidate_with_one_less_level | [{"norm":"n-control-diverges-from-state","level":"L1"},{"norm":"n-derived-value-from-stale-input","level":"L1"},{"norm":"n-global-listener-accumulates","level":"L2"},{"norm":"n-late-response-writes-to-gone-view","level":"L3"}] |
| angular | s_R_ceiling | 33.33 |
| angular | untrapped_silent_norms | [{"norm":"n-list-row-interaction-lost","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-list-row-state-follows-wrong-row","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-lost-update-from-stale-read","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-partial-state-observed","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-prerender-runtime-mismatch","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-render-error-leaves-partial-ui","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-stale-response-overwrites-fresh","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"},{"norm":"n-subscription-outlives-view","cause":"trap-row saturation (§5.3: §4.1's selection reached T_max without drawing it)"}] |
| angular | removed_placements | 0 |

### Push bundle gold coverage (L841)

Grain: per task and framework: the share of the task's gold document set present in the C1 bundle, at each push point and paraphrase variant Stage 5 ran.

- Reading: the bundle is re-assembled with the harness's own calls (retrieve.mjs rank over the sealed corpus, push-bundle.mjs take at τ tokens under the run's prompt), the bundle being a function of (task, framework, variant, τ) and emitting no event (§3.1)
- Reading: coverage is complete for a (task, framework) where every gold document is in the bundle at τ_max in both variants, the two variants being what S_C1 is taken over
- Reading: a task with no gold document set has no coverage figure; it is never coverage-complete

- note: the coverage is low by construction and not by failure (§7.5, L841): the bundle ranks over every framework's documentation

| Framework | Field | Value |
|---|---|---|
| t-basket | react | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-basket | vue | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-basket | svelte | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-basket | solid | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-basket | angular | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-note-list | react › coverage › 8000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | react › coverage › 8000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | react › coverage › 32000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | react › coverage › 32000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | react › complete_at_tau_max | false |
| t-note-list | vue › coverage › 8000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | vue › coverage › 8000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | vue › coverage › 32000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | vue › coverage › 32000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | vue › complete_at_tau_max | false |
| t-note-list | svelte › coverage › 8000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | svelte › coverage › 8000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | svelte › coverage › 32000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | svelte › coverage › 32000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | svelte › complete_at_tau_max | false |
| t-note-list | solid › coverage › 8000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | solid › coverage › 8000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | solid › coverage › 32000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | solid › coverage › 32000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | solid › complete_at_tau_max | false |
| t-note-list | angular › coverage › 8000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | angular › coverage › 8000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | angular › coverage › 32000\|v1 | {"share":0,"present":0,"gold":1} |
| t-note-list | angular › coverage › 32000\|v2 | {"share":0,"present":0,"gold":1} |
| t-note-list | angular › complete_at_tau_max | false |
| t-saved-notes | react | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-saved-notes | vue | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-saved-notes | svelte | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-saved-notes | solid | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-saved-notes | angular | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | react | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | vue | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | svelte | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | solid | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |
| t-tally-board | angular | *not defined*: the task has no gold document set (§4.5-f) at this framework, so there is nothing to cover |

### Non-degeneracy evidence (L842)

Grain: per (view, cell, condition) pair the Stage 4 multi-FW slice tested: each framework's units and cell value, the test's statistics.

- Reading: the pairs are corpus/slice-0.9.json's as frozen; what this row adds is the excluded set beside them

- record: corpus/slice-0.9.json
- composition: {"expected_per_framework_task_condition":10,"units":40,"shortfall":[]}
- pairs: [{"view":"K_ctx","cell":"Comprehension L2","condition":"c2","units":[{"framework":"react","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"vue","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"svelte","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"solid","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"angular","runs":10,"greens":10,"below_floor":false,"raw_median":0}],"at_provisional_knots":{"knots":{"x_floor":0,"x_cap":20000},"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},"at_rederived_knots":{"state":"degenerate","test":null},"knot_readings_agree":null,"settled_reading":"provisional"},{"view":"K_ctx","cell":"Comprehension L3","condition":"c2","units":[{"framework":"react","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"vue","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"svelte","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"solid","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"angular","runs":10,"greens":10,"below_floor":false,"raw_median":0}],"at_provisional_knots":{"knots":{"x_floor":0,"x_cap":20000},"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},"at_rederived_knots":{"state":"degenerate","test":null},"knot_readings_agree":null,"settled_reading":"provisional"},{"view":"K_ctx","cell":"Modification L3","condition":"c2","units":[{"framework":"react","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"vue","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"svelte","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"solid","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"angular","runs":10,"greens":10,"below_floor":false,"raw_median":0}],"at_provisional_knots":{"knots":{"x_floor":0,"x_cap":20000},"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},"at_rederived_knots":{"state":"degenerate","test":null},"knot_readings_agree":null,"settled_reading":"provisional"},{"view":"K_ctx","cell":"Modification L4","condition":"c2","units":[{"framework":"react","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"vue","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"svelte","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"solid","runs":10,"greens":10,"below_floor":false,"raw_median":0},{"framework":"angular","runs":10,"greens":10,"below_floor":false,"raw_median":0}],"at_provisional_knots":{"knots":{"x_floor":0,"x_cap":20000},"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},"at_rederived_knots":{"state":"degenerate","test":null},"knot_readings_agree":null,"settled_reading":"provisional"},{"view":"K_touch","cell":"Modification L3","condition":"c2","units":[{"framework":"react","runs":10,"greens":10,"below_floor":false,"raw_median":2},{"framework":"vue","runs":10,"greens":10,"below_floor":false,"raw_median":2},{"framework":"svelte","runs":10,"greens":10,"below_floor":false,"raw_median":2},{"framework":"solid","runs":10,"greens":10,"below_floor":false,"raw_median":2},{"framework":"angular","runs":10,"greens":10,"below_floor":false,"raw_median":2}],"at_provisional_knots":{"knots":{"x_floor":1,"x_cap":10},"values":[{"framework":"react","points":88.8889},{"framework":"vue","points":88.8889},{"framework":"svelte","points":88.8889},{"framework":"solid","points":88.8889},{"framework":"angular","points":88.8889}],"test":{"state":"not-near-top","n_eff":5,"s_hat":0,"U":0,"median":88.8889,"distance_from_top":11.1111}},"at_rederived_knots":{"knots":{"x_floor":1,"x_cap":4},"values":[{"framework":"react","points":66.6667},{"framework":"vue","points":66.6667},{"framework":"svelte","points":66.6667},{"framework":"solid","points":66.6667},{"framework":"angular","points":66.6667}],"test":{"state":"not-near-top","n_eff":5,"s_hat":0,"U":0,"median":66.6667,"distance_from_top":33.3333}},"knot_readings_agree":true,"settled_reading":"rederived"},{"view":"K_touch","cell":"Modification L4","condition":"c2","units":[{"framework":"react","runs":10,"greens":10,"below_floor":false,"raw_median":2},{"framework":"vue","runs":10,"greens":10,"below_floor":false,"raw_median":2},{"framework":"svelte","runs":10,"greens":10,"below_floor":false,"raw_median":2},{"framework":"solid","runs":10,"greens":10,"below_floor":false,"raw_median":2},{"framework":"angular","runs":10,"greens":10,"below_floor":false,"raw_median":2}],"at_provisional_knots":{"knots":{"x_floor":1,"x_cap":10},"values":[{"framework":"react","points":88.8889},{"framework":"vue","points":88.8889},{"framework":"svelte","points":88.8889},{"framework":"solid","points":88.8889},{"framework":"angular","points":88.8889}],"test":{"state":"not-near-top","n_eff":5,"s_hat":0,"U":0,"median":88.8889,"distance_from_top":11.1111}},"at_rederived_knots":{"knots":{"x_floor":1,"x_cap":4},"values":[{"framework":"react","points":66.6667},{"framework":"vue","points":66.6667},{"framework":"svelte","points":66.6667},{"framework":"solid","points":66.6667},{"framework":"angular","points":66.6667}],"test":{"state":"not-near-top","n_eff":5,"s_hat":0,"U":0,"median":66.6667,"distance_from_top":33.3333}},"knot_readings_agree":true,"settled_reading":"rederived"},{"view":"V_reg","cell":"Modification L3","condition":"c2","units":[{"framework":"react","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0},{"framework":"vue","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0},{"framework":"svelte","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0},{"framework":"solid","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0},{"framework":"angular","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0}],"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},{"view":"V_reg","cell":"Modification L4","condition":"c2","units":[{"framework":"react","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0},{"framework":"vue","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0},{"framework":"svelte","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0},{"framework":"solid","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0},{"framework":"angular","runs":10,"submitted":10,"below_floor":false,"k":0,"rate":0}],"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},{"view":"A","cell":"Modification L3","condition":"c2","units":[{"framework":"react","runs":10,"k":10,"below_floor":false,"rate":1},{"framework":"vue","runs":10,"k":10,"below_floor":false,"rate":1},{"framework":"svelte","runs":10,"k":10,"below_floor":false,"rate":1},{"framework":"solid","runs":10,"k":10,"below_floor":false,"rate":1},{"framework":"angular","runs":10,"k":10,"below_floor":false,"rate":1}],"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},{"view":"A","cell":"Modification L4","condition":"c2","units":[{"framework":"react","runs":10,"k":10,"below_floor":false,"rate":1},{"framework":"vue","runs":10,"k":10,"below_floor":false,"rate":1},{"framework":"svelte","runs":10,"k":10,"below_floor":false,"rate":1},{"framework":"solid","runs":10,"k":10,"below_floor":false,"rate":1},{"framework":"angular","runs":10,"k":10,"below_floor":false,"rate":1}],"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},{"view":"A","cell":"Generation L1","condition":"c2","units":[{"framework":"react","runs":20,"k":20,"below_floor":false,"rate":1},{"framework":"vue","runs":20,"k":20,"below_floor":false,"rate":1},{"framework":"svelte","runs":20,"k":20,"below_floor":false,"rate":1},{"framework":"solid","runs":20,"k":20,"below_floor":false,"rate":1},{"framework":"angular","runs":20,"k":19,"below_floor":false,"rate":0.95}],"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":95}],"test":{"state":"interval-straddles-d_min","n_eff":5,"s_hat":2.2361,"U":5.3047,"median":100,"distance_from_top":0}},{"view":"P","cell":"Generation L1","condition":"c0","units":[{"framework":"react","runs":20,"k":20,"below_floor":false,"rate":1},{"framework":"vue","runs":20,"k":20,"below_floor":false,"rate":1},{"framework":"svelte","runs":20,"k":20,"below_floor":false,"rate":1},{"framework":"solid","runs":20,"k":20,"below_floor":false,"rate":1},{"framework":"angular","runs":20,"k":20,"below_floor":false,"rate":1}],"values":[{"framework":"react","points":100},{"framework":"vue","points":100},{"framework":"svelte","points":100},{"framework":"solid","points":100},{"framework":"angular","points":100}],"test":{"state":"excluded","n_eff":5,"s_hat":0,"U":0,"median":100,"distance_from_top":0}},{"view":"D","cell":"Generation L1","conditions":["c0","c2"],"state":"kept","reason":"not excluded under c0 and c2, which the conjunction needs (§12 Stage 4(b))","from":{"read_out":"corpus/d-slice-0.9.json","traces":"traces/runs/pilot-p27","judge":"judge@2b6794a45f33a0d6"},"per_condition":{"c0":{"values":[{"framework":"react","points":0},{"framework":"vue","points":0},{"framework":"svelte","points":0},{"framework":"solid","points":0},{"framework":"angular","points":0}],"test":{"state":"not-near-top","n_eff":5,"s_hat":0,"U":0,"median":0,"distance_from_top":100}},"c2":{"values":[{"framework":"react","points":0},{"framework":"vue","points":0},{"framework":"svelte","points":0},{"framework":"solid","points":0},{"framework":"angular","points":0}],"test":{"state":"not-near-top","n_eff":5,"s_hat":0,"U":0,"median":0,"distance_from_top":100}}},"reading_whole_tree":"kept"}]
- excluded: [{"view":"A","cell":"Modification L3","condition":"c2"},{"view":"A","cell":"Modification L4","condition":"c2"},{"view":"K_ctx","cell":"Comprehension L2","condition":"c2"},{"view":"K_ctx","cell":"Comprehension L3","condition":"c2"},{"view":"K_ctx","cell":"Modification L3","condition":"c2"},{"view":"K_ctx","cell":"Modification L4","condition":"c2"},{"view":"P","cell":"Generation L1","condition":"c0"},{"view":"V_reg","cell":"Modification L3","condition":"c2"},{"view":"V_reg","cell":"Modification L4","condition":"c2"}]
- untested_pairs: {"note":"the pairs the slice does not run keep their weight (§13-10); their difference from a tested-and-kept pair is that no test was taken","pairs":[{"view":"P","cell":"Generation L2","condition":"c0"},{"view":"P","cell":"Generation L3","condition":"c0"},{"view":"L","cell":"Generation L1","condition":"c0"},{"view":"L","cell":"Generation L2","condition":"c0"},{"view":"L","cell":"Generation L3","condition":"c0"},{"view":"L","cell":"Generation L1","condition":"c1-8000"},{"view":"L","cell":"Generation L2","condition":"c1-8000"},{"view":"L","cell":"Generation L3","condition":"c1-8000"},{"view":"L","cell":"Generation L1","condition":"c1-32000"},{"view":"L","cell":"Generation L2","condition":"c1-32000"},{"view":"L","cell":"Generation L3","condition":"c1-32000"},{"view":"V_StG","cell":"Repair L2","condition":"c2"},{"view":"V_EOR","cell":"Repair L2","condition":"c2"},{"view":"V_StG","cell":"Repair L3","condition":"c2"},{"view":"V_EOR","cell":"Repair L3","condition":"c2"},{"view":"T_mig","cell":"Migration L2","condition":"c2"},{"view":"T_mig","cell":"Migration L2","condition":"c3"},{"view":"T_mig","cell":"Migration L3","condition":"c2"},{"view":"T_mig","cell":"Migration L3","condition":"c3"},{"view":"A","cell":"Generation L2","condition":"c2"},{"view":"A","cell":"Generation L3","condition":"c2"},{"view":"A","cell":"Repair L2","condition":"c2"},{"view":"A","cell":"Repair L3","condition":"c2"},{"view":"A","cell":"Migration L2","condition":"c2"},{"view":"A","cell":"Migration L2","condition":"c3"},{"view":"A","cell":"Migration L3","condition":"c2"},{"view":"A","cell":"Migration L3","condition":"c3"},{"view":"A","cell":"Trap L1","condition":"c2"},{"view":"A","cell":"Trap L1","condition":"c3"},{"view":"A","cell":"Trap L2","condition":"c2"},{"view":"A","cell":"Trap L2","condition":"c3"},{"view":"A","cell":"Trap L3","condition":"c2"},{"view":"A","cell":"Trap L3","condition":"c3"},{"view":"A","cell":"Trap L4","condition":"c2"},{"view":"A","cell":"Trap L4","condition":"c3"}]}
- under_powered_pairs: none: every pair the slice ran kept at least two frameworks past the floors
- composite_with_and_without_each_exclusion: [{"view":"A","cell":"Modification L3","condition":"c2","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"react":{"total":62.94,"rank":2},"vue":{"total":59.91,"rank":5},"svelte":{"total":63.16,"rank":1},"solid":{"total":62.84,"rank":3},"angular":{"total":62.2,"rank":4}}},{"view":"A","cell":"Modification L4","condition":"c2","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"react":{"total":62.94,"rank":2},"vue":{"total":59.91,"rank":5},"svelte":{"total":63.16,"rank":1},"solid":{"total":62.84,"rank":3},"angular":{"total":62.2,"rank":4}}},{"view":"K_ctx","cell":"Comprehension L2","condition":"c2","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"state":"not measured","reason":"the scorer implements no K context side at 0.9, so the composite with this pair restored is not computed"}},{"view":"K_ctx","cell":"Comprehension L3","condition":"c2","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"state":"not measured","reason":"the scorer implements no K context side at 0.9, so the composite with this pair restored is not computed"}},{"view":"K_ctx","cell":"Modification L3","condition":"c2","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"state":"not measured","reason":"the scorer implements no K context side at 0.9, so the composite with this pair restored is not computed"}},{"view":"K_ctx","cell":"Modification L4","condition":"c2","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"state":"not measured","reason":"the scorer implements no K context side at 0.9, so the composite with this pair restored is not computed"}},{"view":"P","cell":"Generation L1","condition":"c0","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":60.43,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}}},{"view":"V_reg","cell":"Modification L3","condition":"c2","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"state":"not measured","reason":"the scorer implements no V regression rate at 0.9, so the composite with this pair restored is not computed"}},{"view":"V_reg","cell":"Modification L4","condition":"c2","with_exclusion":{"react":{"total":62.92,"rank":2},"vue":{"total":59.88,"rank":5},"svelte":{"total":63.14,"rank":1},"solid":{"total":62.82,"rank":3},"angular":{"total":62.15,"rank":4}},"without_exclusion":{"state":"not measured","reason":"the scorer implements no V regression rate at 0.9, so the composite with this pair restored is not computed"}}]
- run_allocation_shortfall: none (§10-1)
- mode_freeze_record: every framework's mode froze: 85 of 85 pairs verified on the frozen scaffolds (corpus/stage-4-0.9.json, entry.mode_freeze; corpus/gate3-0.9.json), so no framework was removed and every n_FW consumer reads the full panel

### D condition set (L843)

Grain: per framework.

| Framework | Field | Value |
|---|---|---|
| react | — | *not applicable*: D is demoted for every framework at 0.9 (§4.5-d: the out-of-class class declared not measurable), so D was estimated on no condition; the Generation green counts per condition are the submission and green rates row's |
| vue | — | *not applicable*: D is demoted for every framework at 0.9 (§4.5-d: the out-of-class class declared not measurable), so D was estimated on no condition; the Generation green counts per condition are the submission and green rates row's |
| svelte | — | *not applicable*: D is demoted for every framework at 0.9 (§4.5-d: the out-of-class class declared not measurable), so D was estimated on no condition; the Generation green counts per condition are the submission and green rates row's |
| solid | — | *not applicable*: D is demoted for every framework at 0.9 (§4.5-d: the out-of-class class declared not measurable), so D was estimated on no condition; the Generation green counts per condition are the submission and green rates row's |
| angular | — | *not applicable*: D is demoted for every framework at 0.9 (§4.5-d: the out-of-class class declared not measurable), so D was estimated on no condition; the Generation green counts per condition are the submission and green rates row's |

### Unpriced scaffold prose (L844)

Grain: per framework: the code files' prose and the build-consumed documentation as two figures and their total, in the registered tokenizer's tokens, beside the C2 doc.open token total K prices.

- Reading: prose is every comment and every string literal holding whitespace (the user's decision of 2026-12-13); template literals are read at their head, the scanner not re-scanning a template's middle and tail
- Reading: the lockfile (package-lock.json) is read by the same rule, and its whitespace-holding strings, which are version ranges, are published in their own column and kept out of the prose total
- Reading: the files are the frozen scaffold's; §3.6's documentation (README.md and the like) is not code and is not read; the build-consumed class is read off the frozen mode records (corpus/gate3-0.9/), where it is empty at every framework

| Framework | Field | Value |
|---|---|---|
| react | code_file_prose_tokens › comments | 35 |
| react | code_file_prose_tokens › string_literals | 15 |
| react | code_file_prose_tokens › total | 50 |
| react | code_file_prose_tokens › files_read | 17 |
| react | code_file_prose_tokens › files_with_no_reading | [] |
| react | lockfile_whitespace_strings_tokens › tokens | 920 |
| react | lockfile_whitespace_strings_tokens › note | package-lock.json's strings holding whitespace — version ranges such as "^20.19.0 \|\| >=22.12.0" — counted by the same rule and kept out of the prose total |
| react | build_consumed_documentation_tokens › files | [] |
| react | build_consumed_documentation_tokens › tokens | 0 |
| react | total | 50 |
| react | beside_doc_open_c2 | {"value":43082.5,"between_model_sd":6032.328,"opens":8} |
| vue | code_file_prose_tokens › comments | 306 |
| vue | code_file_prose_tokens › string_literals | 110 |
| vue | code_file_prose_tokens › total | 416 |
| vue | code_file_prose_tokens › files_read | 27 |
| vue | code_file_prose_tokens › files_with_no_reading | [] |
| vue | lockfile_whitespace_strings_tokens › tokens | 1222 |
| vue | lockfile_whitespace_strings_tokens › note | package-lock.json's strings holding whitespace — version ranges such as "^20.19.0 \|\| >=22.12.0" — counted by the same rule and kept out of the prose total |
| vue | build_consumed_documentation_tokens › files | [] |
| vue | build_consumed_documentation_tokens › tokens | 0 |
| vue | total | 416 |
| vue | beside_doc_open_c2 | {"value":29571,"between_model_sd":2175.0605,"opens":14} |
| svelte | code_file_prose_tokens › comments | 225 |
| svelte | code_file_prose_tokens › string_literals | 48 |
| svelte | code_file_prose_tokens › total | 273 |
| svelte | code_file_prose_tokens › files_read | 13 |
| svelte | code_file_prose_tokens › files_with_no_reading | [] |
| svelte | lockfile_whitespace_strings_tokens › tokens | 874 |
| svelte | lockfile_whitespace_strings_tokens › note | package-lock.json's strings holding whitespace — version ranges such as "^20.19.0 \|\| >=22.12.0" — counted by the same rule and kept out of the prose total |
| svelte | build_consumed_documentation_tokens › files | [] |
| svelte | build_consumed_documentation_tokens › tokens | 0 |
| svelte | total | 273 |
| svelte | beside_doc_open_c2 | {"value":10510.5,"between_model_sd":1666.6507,"opens":12} |
| solid | code_file_prose_tokens › comments | 32 |
| solid | code_file_prose_tokens › string_literals | 15 |
| solid | code_file_prose_tokens › total | 47 |
| solid | code_file_prose_tokens › files_read | 16 |
| solid | code_file_prose_tokens › files_with_no_reading | [] |
| solid | lockfile_whitespace_strings_tokens › tokens | 782 |
| solid | lockfile_whitespace_strings_tokens › note | package-lock.json's strings holding whitespace — version ranges such as "^20.19.0 \|\| >=22.12.0" — counted by the same rule and kept out of the prose total |
| solid | build_consumed_documentation_tokens › files | [] |
| solid | build_consumed_documentation_tokens › tokens | 0 |
| solid | total | 47 |
| solid | beside_doc_open_c2 | {"value":5591.5,"between_model_sd":6023.8427,"opens":15} |
| angular | code_file_prose_tokens › comments | 716 |
| angular | code_file_prose_tokens › string_literals | 39 |
| angular | code_file_prose_tokens › total | 755 |
| angular | code_file_prose_tokens › files_read | 20 |
| angular | code_file_prose_tokens › files_with_no_reading | [] |
| angular | lockfile_whitespace_strings_tokens › tokens | 2728 |
| angular | lockfile_whitespace_strings_tokens › note | package-lock.json's strings holding whitespace — version ranges such as "^20.19.0 \|\| >=22.12.0" — counted by the same rule and kept out of the prose total |
| angular | build_consumed_documentation_tokens › files | [] |
| angular | build_consumed_documentation_tokens › tokens | 0 |
| angular | total | 755 |
| angular | beside_doc_open_c2 | {"value":20653,"between_model_sd":17294.4177,"opens":33} |

### Localization over-count (L845)

Grain: per framework and Repair cell (C2), pooled over the framework's two points.

- Reading: the scored submission is the run's highest-indexed one; a file rewritten past half is one the submission keeps under half of the starting file's lines of (the rename threshold's measure), and a deleted file counts
- Reading: the residue is read with the same predicate as the gate evidence row (an interior gap between non-whitespace characters opened or closed outside a quoted region), an upper reading with both ends registered (L845)
- Reading: the error observation rate is V's (inject.localized over inject.seed), split by whether the run ended green

| Framework | Field | Value |
|---|---|---|
| react | Repair L2 › scored_submissions | 20 |
| react | Repair L2 › rewrite_more_than_half_or_delete_share | 0 |
| react | Repair L2 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| react | Repair L2 › injections_localized_per_touched_file › pooled | 1.3333 |
| react | Repair L2 › localizing_hunks | 80 |
| react | Repair L2 › formatting_only_share | 0 |
| react | Repair L2 › kept_out_by_the_quoted_region_holdout_share | 0 |
| react | Repair L2 › kept_out_by_the_line_sequence_share | 0 |
| react | Repair L2 › over_classification_residue_share_upper | 0 |
| react | Repair L2 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| react | Repair L2 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| react | Repair L3 › scored_submissions | 20 |
| react | Repair L3 › rewrite_more_than_half_or_delete_share | 0 |
| react | Repair L3 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| react | Repair L3 › injections_localized_per_touched_file › pooled | 1.3333 |
| react | Repair L3 › localizing_hunks | 80 |
| react | Repair L3 › formatting_only_share | 0 |
| react | Repair L3 › kept_out_by_the_quoted_region_holdout_share | 0 |
| react | Repair L3 › kept_out_by_the_line_sequence_share | 0 |
| react | Repair L3 › over_classification_residue_share_upper | 0 |
| react | Repair L3 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| react | Repair L3 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| vue | Repair L2 › scored_submissions | 20 |
| vue | Repair L2 › rewrite_more_than_half_or_delete_share | 0 |
| vue | Repair L2 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| vue | Repair L2 › injections_localized_per_touched_file › pooled | 1.3333 |
| vue | Repair L2 › localizing_hunks | 80 |
| vue | Repair L2 › formatting_only_share | 0 |
| vue | Repair L2 › kept_out_by_the_quoted_region_holdout_share | 0 |
| vue | Repair L2 › kept_out_by_the_line_sequence_share | 0 |
| vue | Repair L2 › over_classification_residue_share_upper | 0 |
| vue | Repair L2 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| vue | Repair L2 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| vue | Repair L3 › scored_submissions | 20 |
| vue | Repair L3 › rewrite_more_than_half_or_delete_share | 0 |
| vue | Repair L3 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| vue | Repair L3 › injections_localized_per_touched_file › pooled | 1.3333 |
| vue | Repair L3 › localizing_hunks | 80 |
| vue | Repair L3 › formatting_only_share | 0 |
| vue | Repair L3 › kept_out_by_the_quoted_region_holdout_share | 0 |
| vue | Repair L3 › kept_out_by_the_line_sequence_share | 0 |
| vue | Repair L3 › over_classification_residue_share_upper | 0 |
| vue | Repair L3 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| vue | Repair L3 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| svelte | Repair L2 › scored_submissions | 20 |
| svelte | Repair L2 › rewrite_more_than_half_or_delete_share | 0 |
| svelte | Repair L2 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| svelte | Repair L2 › injections_localized_per_touched_file › pooled | 1.3333 |
| svelte | Repair L2 › localizing_hunks | 80 |
| svelte | Repair L2 › formatting_only_share | 0 |
| svelte | Repair L2 › kept_out_by_the_quoted_region_holdout_share | 0 |
| svelte | Repair L2 › kept_out_by_the_line_sequence_share | 0 |
| svelte | Repair L2 › over_classification_residue_share_upper | 0 |
| svelte | Repair L2 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| svelte | Repair L2 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| svelte | Repair L3 › scored_submissions | 20 |
| svelte | Repair L3 › rewrite_more_than_half_or_delete_share | 0 |
| svelte | Repair L3 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| svelte | Repair L3 › injections_localized_per_touched_file › pooled | 1.3333 |
| svelte | Repair L3 › localizing_hunks | 80 |
| svelte | Repair L3 › formatting_only_share | 0 |
| svelte | Repair L3 › kept_out_by_the_quoted_region_holdout_share | 0 |
| svelte | Repair L3 › kept_out_by_the_line_sequence_share | 0 |
| svelte | Repair L3 › over_classification_residue_share_upper | 0 |
| svelte | Repair L3 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| svelte | Repair L3 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| solid | Repair L2 › scored_submissions | 20 |
| solid | Repair L2 › rewrite_more_than_half_or_delete_share | 0 |
| solid | Repair L2 › injections_localized_per_touched_file › per_run | {"n":20,"min":1,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3167} |
| solid | Repair L2 › injections_localized_per_touched_file › pooled | 1.3115 |
| solid | Repair L2 › localizing_hunks | 80 |
| solid | Repair L2 › formatting_only_share | 0 |
| solid | Repair L2 › kept_out_by_the_quoted_region_holdout_share | 0 |
| solid | Repair L2 › kept_out_by_the_line_sequence_share | 0 |
| solid | Repair L2 › over_classification_residue_share_upper | 0 |
| solid | Repair L2 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| solid | Repair L2 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| solid | Repair L3 › scored_submissions | 20 |
| solid | Repair L3 › rewrite_more_than_half_or_delete_share | 0 |
| solid | Repair L3 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| solid | Repair L3 › injections_localized_per_touched_file › pooled | 1.3333 |
| solid | Repair L3 › localizing_hunks | 80 |
| solid | Repair L3 › formatting_only_share | 0 |
| solid | Repair L3 › kept_out_by_the_quoted_region_holdout_share | 0 |
| solid | Repair L3 › kept_out_by_the_line_sequence_share | 0 |
| solid | Repair L3 › over_classification_residue_share_upper | 0 |
| solid | Repair L3 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| solid | Repair L3 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| angular | Repair L2 › scored_submissions | 20 |
| angular | Repair L2 › rewrite_more_than_half_or_delete_share | 0 |
| angular | Repair L2 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| angular | Repair L2 › injections_localized_per_touched_file › pooled | 1.3333 |
| angular | Repair L2 › localizing_hunks | 80 |
| angular | Repair L2 › formatting_only_share | 0 |
| angular | Repair L2 › kept_out_by_the_quoted_region_holdout_share | 0 |
| angular | Repair L2 › kept_out_by_the_line_sequence_share | 0 |
| angular | Repair L2 › over_classification_residue_share_upper | 0 |
| angular | Repair L2 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| angular | Repair L2 › error_observation_rate › not_green | *not defined*: no run in this stratum |
| angular | Repair L3 › scored_submissions | 20 |
| angular | Repair L3 › rewrite_more_than_half_or_delete_share | 0 |
| angular | Repair L3 › injections_localized_per_touched_file › per_run | {"n":20,"min":1.3333,"p25":1.3333,"median":1.3333,"p75":1.3333,"p90":1.3333,"max":1.3333,"mean":1.3333} |
| angular | Repair L3 › injections_localized_per_touched_file › pooled | 1.3333 |
| angular | Repair L3 › localizing_hunks | 80 |
| angular | Repair L3 › formatting_only_share | 0 |
| angular | Repair L3 › kept_out_by_the_quoted_region_holdout_share | 0 |
| angular | Repair L3 › kept_out_by_the_line_sequence_share | 0 |
| angular | Repair L3 › over_classification_residue_share_upper | 0 |
| angular | Repair L3 › error_observation_rate › green | {"runs":20,"localized":80,"planted":80,"rate":1} |
| angular | Repair L3 › error_observation_rate › not_green | *not defined*: no run in this stratum |

### Catalog reproduction failures (L846)

Grain: per framework: the core norms whose classification failed to reproduce, with identity and direction.

- Reading: the 0.8 catalog acceptance record stands for 0.9 (corpus/stage-4-0.9.json): the catalog and toolchain did not change

- record: corpus/catalog-acceptance-0.8.json
- challenges: none filed (§9-6)

| Framework | Field | Value |
|---|---|---|
| react | pairs | 12 |
| react | reproduction_failures | 0 |
| react | silent_to_surfaced | 0 |
| react | surfaced_to_silent | 0 |
| vue | pairs | 12 |
| vue | reproduction_failures | 0 |
| vue | silent_to_surfaced | 0 |
| vue | surfaced_to_silent | 0 |
| svelte | pairs | 12 |
| svelte | reproduction_failures | 0 |
| svelte | silent_to_surfaced | 0 |
| svelte | surfaced_to_silent | 0 |
| solid | pairs | 12 |
| solid | reproduction_failures | 0 |
| solid | silent_to_surfaced | 0 |
| solid | surfaced_to_silent | 0 |
| angular | pairs | 12 |
| angular | reproduction_failures | 0 |
| angular | silent_to_surfaced | 0 |
| angular | surfaced_to_silent | 0 |

### Shipped-test edits (L847)

Grain: per framework and cell (× condition): the count of gen.edit events into the task's shipped test files, and their token volume.

- Reading: the shipped test files are the task's runner-manifest test paths and the test files the frozen scaffold ships (at 0.9 angular's src/app/app.spec.ts — the reading shipped_tests)
- Reading: the token volume is the tokens_out of the gen.edit events that touched a shipped test file; an event writing several files is counted whole, the trace carrying no per-file volume
- Reading: counts pooled over the framework's two points; cells with no such event are omitted

| Framework | Field | Value |
|---|---|---|
| react | none | true |
| vue | none | true |
| svelte | none | true |
| solid | none | true |
| angular | Generation L1\|c0 › gen_edit_events | 17 |
| angular | Generation L1\|c0 › runs_with_one | 17 |
| angular | Generation L1\|c0 › runs | 40 |
| angular | Generation L1\|c0 › tokens_out_of_those_events | 11859 |
| angular | Generation L1\|c1-32000 › gen_edit_events | 54 |
| angular | Generation L1\|c1-32000 › runs_with_one | 54 |
| angular | Generation L1\|c1-32000 › runs | 160 |
| angular | Generation L1\|c1-32000 › tokens_out_of_those_events | 38673 |
| angular | Generation L1\|c1-8000 › gen_edit_events | 11 |
| angular | Generation L1\|c1-8000 › runs_with_one | 11 |
| angular | Generation L1\|c1-8000 › runs | 40 |
| angular | Generation L1\|c1-8000 › tokens_out_of_those_events | 7935 |
| angular | Generation L1\|c2 › gen_edit_events | 12 |
| angular | Generation L1\|c2 › runs_with_one | 12 |
| angular | Generation L1\|c2 › runs | 40 |
| angular | Generation L1\|c2 › tokens_out_of_those_events | 8861 |
| angular | Generation L2\|c0 › gen_edit_events | 2 |
| angular | Generation L2\|c0 › runs_with_one | 2 |
| angular | Generation L2\|c0 › runs | 20 |
| angular | Generation L2\|c0 › tokens_out_of_those_events | 308 |
| angular | Generation L2\|c1-32000 › gen_edit_events | 3 |
| angular | Generation L2\|c1-32000 › runs_with_one | 3 |
| angular | Generation L2\|c1-32000 › runs | 20 |
| angular | Generation L2\|c1-32000 › tokens_out_of_those_events | 1339 |
| angular | Generation L2\|c1-8000 › gen_edit_events | 1 |
| angular | Generation L2\|c1-8000 › runs_with_one | 1 |
| angular | Generation L2\|c1-8000 › runs | 20 |
| angular | Generation L2\|c1-8000 › tokens_out_of_those_events | 1021 |
| angular | Generation L3\|c0 › gen_edit_events | 6 |
| angular | Generation L3\|c0 › runs_with_one | 6 |
| angular | Generation L3\|c0 › runs | 20 |
| angular | Generation L3\|c0 › tokens_out_of_those_events | 6897 |
| angular | Generation L3\|c1-32000 › gen_edit_events | 5 |
| angular | Generation L3\|c1-32000 › runs_with_one | 5 |
| angular | Generation L3\|c1-32000 › runs | 20 |
| angular | Generation L3\|c1-32000 › tokens_out_of_those_events | 2605 |
| angular | Generation L3\|c1-8000 › gen_edit_events | 3 |
| angular | Generation L3\|c1-8000 › runs_with_one | 3 |
| angular | Generation L3\|c1-8000 › runs | 20 |
| angular | Generation L3\|c1-8000 › tokens_out_of_those_events | 2625 |
| angular | Generation L3\|c2 › gen_edit_events | 7 |
| angular | Generation L3\|c2 › runs_with_one | 7 |
| angular | Generation L3\|c2 › runs | 20 |
| angular | Generation L3\|c2 › tokens_out_of_those_events | 6111 |
| angular | Trap L1\|c2 › gen_edit_events | 59 |
| angular | Trap L1\|c2 › runs_with_one | 59 |
| angular | Trap L1\|c2 › runs | 60 |
| angular | Trap L1\|c2 › tokens_out_of_those_events | 30431 |
| angular | Trap L1\|c3 › gen_edit_events | 57 |
| angular | Trap L1\|c3 › runs_with_one | 57 |
| angular | Trap L1\|c3 › runs | 60 |
| angular | Trap L1\|c3 › tokens_out_of_those_events | 29135 |
| angular | Trap L2\|c2 › gen_edit_events | 56 |
| angular | Trap L2\|c2 › runs_with_one | 55 |
| angular | Trap L2\|c2 › runs | 60 |
| angular | Trap L2\|c2 › tokens_out_of_those_events | 37497 |
| angular | Trap L2\|c3 › gen_edit_events | 58 |
| angular | Trap L2\|c3 › runs_with_one | 58 |
| angular | Trap L2\|c3 › runs | 60 |
| angular | Trap L2\|c3 › tokens_out_of_those_events | 38114 |
| angular | Trap L3\|c2 › gen_edit_events | 52 |
| angular | Trap L3\|c2 › runs_with_one | 52 |
| angular | Trap L3\|c2 › runs | 60 |
| angular | Trap L3\|c2 › tokens_out_of_those_events | 33607 |
| angular | Trap L3\|c3 › gen_edit_events | 53 |
| angular | Trap L3\|c3 › runs_with_one | 53 |
| angular | Trap L3\|c3 › runs | 60 |
| angular | Trap L3\|c3 › tokens_out_of_those_events | 34633 |

### K knot inputs (L848)

Grain: per framework × cell: the median the knot scales over the cell's green runs; the pooled median the knot is set from; the median over the cells the exclusion set leaves; the units the n_K floor removed; the re-derivation record.

- record: corpus/slice-0.9.json
- knots: {"k_ctx":{"view":"K_ctx","provisional":{"x_floor":0,"x_cap":20000},"formation":{"state":"formed","units":20,"removed_by_n_K":0,"pooled_median_over_units":0,"pooled_median_over_framework_medians":0,"readings_agree":true,"per_unit":[{"framework":"react","cell":"Comprehension L2","greens":10,"raw_median":0,"below_n_K":false},{"framework":"vue","cell":"Comprehension L2","greens":10,"raw_median":0,"below_n_K":false},{"framework":"svelte","cell":"Comprehension L2","greens":10,"raw_median":0,"below_n_K":false},{"framework":"solid","cell":"Comprehension L2","greens":10,"raw_median":0,"below_n_K":false},{"framework":"angular","cell":"Comprehension L2","greens":10,"raw_median":0,"below_n_K":false},{"framework":"react","cell":"Comprehension L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"vue","cell":"Comprehension L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"svelte","cell":"Comprehension L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"solid","cell":"Comprehension L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"angular","cell":"Comprehension L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"react","cell":"Modification L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"vue","cell":"Modification L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"svelte","cell":"Modification L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"solid","cell":"Modification L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"angular","cell":"Modification L3","greens":10,"raw_median":0,"below_n_K":false},{"framework":"react","cell":"Modification L4","greens":10,"raw_median":0,"below_n_K":false},{"framework":"vue","cell":"Modification L4","greens":10,"raw_median":0,"below_n_K":false},{"framework":"svelte","cell":"Modification L4","greens":10,"raw_median":0,"below_n_K":false},{"framework":"solid","cell":"Modification L4","greens":10,"raw_median":0,"below_n_K":false},{"framework":"angular","cell":"Modification L4","greens":10,"raw_median":0,"below_n_K":false}]},"rederived":{"state":"degenerate","x_floor":0,"x_cap":0,"reason":"twice the pooled median (0) is not above x_floor (0), so the bounded-linear map has no scale; the (iii) branch covers no median, not this one, and no text covers it"},"settled":{"x_floor":0,"x_cap":20000,"reading":"provisional","why":"twice the pooled median forms no scale; read under the (iii) branch, the provisional value standing and the knot recorded as not re-derived (audit §243 — no text covers a median that forms no scale)"}},"k_touch":{"view":"K_touch","provisional":{"x_floor":1,"x_cap":10},"formation":{"state":"formed","units":10,"removed_by_n_K":0,"pooled_median_over_units":2,"pooled_median_over_framework_medians":2,"readings_agree":true,"per_unit":[{"framework":"react","cell":"Modification L3","greens":10,"raw_median":2,"below_n_K":false},{"framework":"vue","cell":"Modification L3","greens":10,"raw_median":2,"below_n_K":false},{"framework":"svelte","cell":"Modification L3","greens":10,"raw_median":2,"below_n_K":false},{"framework":"solid","cell":"Modification L3","greens":10,"raw_median":2,"below_n_K":false},{"framework":"angular","cell":"Modification L3","greens":10,"raw_median":2,"below_n_K":false},{"framework":"react","cell":"Modification L4","greens":10,"raw_median":2,"below_n_K":false},{"framework":"vue","cell":"Modification L4","greens":10,"raw_median":2,"below_n_K":false},{"framework":"svelte","cell":"Modification L4","greens":10,"raw_median":2,"below_n_K":false},{"framework":"solid","cell":"Modification L4","greens":10,"raw_median":2,"below_n_K":false},{"framework":"angular","cell":"Modification L4","greens":10,"raw_median":2,"below_n_K":false}]},"rederived":{"state":"formed","x_floor":1,"x_cap":4},"settled":{"x_floor":1,"x_cap":4,"reading":"rederived","why":"the slice re-derived the knot (§12 Stage 4(b); audit §243)"}}}
- after_exclusion: {"settled":{"k_ctx":{"excluded_cells":["Comprehension L2","Comprehension L3","Modification L3","Modification L4"],"state":"not-measurable","median_after_exclusion":null,"median_the_knot_was_set_from":0},"k_touch":{"excluded_cells":[],"state":"formed","median_after_exclusion":2,"median_the_knot_was_set_from":2}},"provisional":{"k_ctx":{"excluded_cells":["Comprehension L2","Comprehension L3","Modification L3","Modification L4"],"state":"not-measurable","median_after_exclusion":null,"median_the_knot_was_set_from":0},"k_touch":{"excluded_cells":[],"state":"formed","median_after_exclusion":2,"median_the_knot_was_set_from":2}},"rederived":{"k_ctx":{"excluded_cells":[],"state":"formed","median_after_exclusion":0,"median_the_knot_was_set_from":0},"k_touch":{"excluded_cells":[],"state":"formed","median_after_exclusion":2,"median_the_knot_was_set_from":2}}}
- settled: {"k_ctx":{"x_floor":0,"x_cap":20000,"reading":"provisional","why":"twice the pooled median forms no scale; read under the (iii) branch, the provisional value standing and the knot recorded as not re-derived (audit §243 — no text covers a median that forms no scale)"},"k_touch":{"x_floor":1,"x_cap":4,"reading":"rederived","why":"the slice re-derived the knot (§12 Stage 4(b); audit §243)"}}
- boundary_crossing: *not measured*: whether k_touch's re-derivation (x_cap 10 → 4) crossed the d_min / d_near margin is not recorded in corpus/slice-0.9.json

### Contamination gap (L849)

Grain: per task, framework and condition: the public variant's (v1) green rate less the held-out variant's (v2), each over the task's own runs, the mean over the framework's two points.

- Reading: the rate is the share of the task's runs green at their end (§0.3) under the condition; §9-3 names "the rate" and not the view, and green is the one rate every condition and type shares

- note: the held-out side's runs are not in the published set (§2.4), so this value is published and is not re-derivable from that set

| Framework | Field | Value |
|---|---|---|
| react | t-basket\|c0 › gap | 0 (sd 0) |
| react | t-basket\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-basket\|c1-32000 › gap | 0 (sd 0) |
| react | t-basket\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-basket\|c1-8000 › gap | 0 (sd 0) |
| react | t-basket\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-basket\|c2 › gap | 0 (sd 0) |
| react | t-basket\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-clear-while-filtered\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| react | t-due-dates\|c2 › gap | 0 (sd 0) |
| react | t-due-dates\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-feed-page\|c2 › gap | 0 (sd 0) |
| react | t-feed-page\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-feed-page\|c3 › gap | 0 (sd 0) |
| react | t-feed-page\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-fix-sync\|c2 › gap | 0 (sd 0) |
| react | t-fix-sync\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-note-list\|c0 › gap | 0 (sd 0) |
| react | t-note-list\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-note-list\|c1-32000 › gap | 0 (sd 0) |
| react | t-note-list\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-note-list\|c1-8000 › gap | 0 (sd 0) |
| react | t-note-list\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-note-list\|c2 › gap | 0 (sd 0) |
| react | t-note-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-reload-key\|c2 › gap | 0 (sd 0) |
| react | t-reload-key\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-reload-key\|c3 › gap | 0 (sd 0) |
| react | t-reload-key\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-remove-while-loading\|c2 › gap | 0 (sd 0) |
| react | t-remove-while-loading\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-remove-while-loading\|c3 › gap | 0 (sd 0) |
| react | t-remove-while-loading\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-repair-todo\|c2 › gap | 0 (sd 0) |
| react | t-repair-todo\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-retry-after-failure\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| react | t-saved-notes\|c0 › gap | 0 (sd 0) |
| react | t-saved-notes\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-saved-notes\|c1-32000 › gap | 0 (sd 0) |
| react | t-saved-notes\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-saved-notes\|c1-8000 › gap | 0 (sd 0) |
| react | t-saved-notes\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-saved-notes\|c2 › gap | 0 (sd 0) |
| react | t-saved-notes\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-shout-box\|c2 › gap | 0 (sd 0) |
| react | t-shout-box\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-shout-box\|c3 › gap | 0 (sd 0) |
| react | t-shout-box\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-stock-list\|c2 › gap | 0 (sd 0) |
| react | t-stock-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-stock-list\|c3 › gap | 0 (sd 0) |
| react | t-stock-list\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-take-back\|c2 › gap | 0 (sd 0) |
| react | t-take-back\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-tally-board\|c0 › gap | 0 (sd 0) |
| react | t-tally-board\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-tally-board\|c1-32000 › gap | 0 (sd 0) |
| react | t-tally-board\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-tally-board\|c1-8000 › gap | 0 (sd 0) |
| react | t-tally-board\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-tally-board\|c2 › gap | 0 (sd 0) |
| react | t-tally-board\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-two-field-form\|c2 › gap | 0 (sd 0) |
| react | t-two-field-form\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| react | t-two-field-form\|c3 › gap | 0 (sd 0) |
| react | t-two-field-form\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-basket\|c0 › gap | 0 (sd 0) |
| vue | t-basket\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-basket\|c1-32000 › gap | 0 (sd 0) |
| vue | t-basket\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-basket\|c1-8000 › gap | 0 (sd 0) |
| vue | t-basket\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-basket\|c2 › gap | 0 (sd 0) |
| vue | t-basket\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-clear-while-filtered\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| vue | t-due-dates\|c2 › gap | 0 (sd 0) |
| vue | t-due-dates\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-feed-page\|c2 › gap | 0 (sd 0) |
| vue | t-feed-page\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-feed-page\|c3 › gap | 0 (sd 0) |
| vue | t-feed-page\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-fix-sync\|c2 › gap | 0 (sd 0) |
| vue | t-fix-sync\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-note-list\|c0 › gap | 0 (sd 0) |
| vue | t-note-list\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-note-list\|c1-32000 › gap | 0 (sd 0) |
| vue | t-note-list\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-note-list\|c1-8000 › gap | 0 (sd 0) |
| vue | t-note-list\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-note-list\|c2 › gap | 0 (sd 0) |
| vue | t-note-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-reload-key\|c2 › gap | 0 (sd 0) |
| vue | t-reload-key\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-reload-key\|c3 › gap | 0 (sd 0) |
| vue | t-reload-key\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-remove-while-loading\|c2 › gap | 0 (sd 0) |
| vue | t-remove-while-loading\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-remove-while-loading\|c3 › gap | 0 (sd 0) |
| vue | t-remove-while-loading\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-repair-todo\|c2 › gap | 0 (sd 0) |
| vue | t-repair-todo\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-retry-after-failure\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| vue | t-saved-notes\|c0 › gap | 0 (sd 0) |
| vue | t-saved-notes\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-saved-notes\|c1-32000 › gap | 0 (sd 0) |
| vue | t-saved-notes\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-saved-notes\|c1-8000 › gap | 0 (sd 0) |
| vue | t-saved-notes\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-saved-notes\|c2 › gap | 0 (sd 0) |
| vue | t-saved-notes\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-shout-box\|c2 › gap | 0 (sd 0) |
| vue | t-shout-box\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-shout-box\|c3 › gap | 0 (sd 0) |
| vue | t-shout-box\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-stock-list\|c2 › gap | 0 (sd 0) |
| vue | t-stock-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-stock-list\|c3 › gap | 0 (sd 0) |
| vue | t-stock-list\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-take-back\|c2 › gap | 0 (sd 0) |
| vue | t-take-back\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-tally-board\|c0 › gap | 0 (sd 0) |
| vue | t-tally-board\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-tally-board\|c1-32000 › gap | 0 (sd 0) |
| vue | t-tally-board\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-tally-board\|c1-8000 › gap | 0 (sd 0) |
| vue | t-tally-board\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-tally-board\|c2 › gap | 0 (sd 0) |
| vue | t-tally-board\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-two-field-form\|c2 › gap | 0 (sd 0) |
| vue | t-two-field-form\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| vue | t-two-field-form\|c3 › gap | 0 (sd 0) |
| vue | t-two-field-form\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-basket\|c0 › gap | 0 (sd 0) |
| svelte | t-basket\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-basket\|c1-32000 › gap | 0 (sd 0) |
| svelte | t-basket\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-basket\|c1-8000 › gap | 0 (sd 0) |
| svelte | t-basket\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-basket\|c2 › gap | 0 (sd 0) |
| svelte | t-basket\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-clear-while-filtered\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| svelte | t-due-dates\|c2 › gap | 0 (sd 0) |
| svelte | t-due-dates\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-feed-page\|c2 › gap | 0 (sd 0) |
| svelte | t-feed-page\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-feed-page\|c3 › gap | 0 (sd 0) |
| svelte | t-feed-page\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-fix-sync\|c2 › gap | 0 (sd 0) |
| svelte | t-fix-sync\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-note-list\|c0 › gap | 0 (sd 0) |
| svelte | t-note-list\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-note-list\|c1-32000 › gap | 0 (sd 0) |
| svelte | t-note-list\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-note-list\|c1-8000 › gap | 0 (sd 0) |
| svelte | t-note-list\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-note-list\|c2 › gap | 0 (sd 0) |
| svelte | t-note-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-reload-key\|c2 › gap | 0 (sd 0) |
| svelte | t-reload-key\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-reload-key\|c3 › gap | 0 (sd 0) |
| svelte | t-reload-key\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-remove-while-loading\|c2 › gap | 0 (sd 0) |
| svelte | t-remove-while-loading\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-remove-while-loading\|c3 › gap | 0 (sd 0) |
| svelte | t-remove-while-loading\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-repair-todo\|c2 › gap | 0 (sd 0) |
| svelte | t-repair-todo\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-retry-after-failure\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| svelte | t-saved-notes\|c0 › gap | 0 (sd 0) |
| svelte | t-saved-notes\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-saved-notes\|c1-32000 › gap | 0 (sd 0) |
| svelte | t-saved-notes\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-saved-notes\|c1-8000 › gap | 0 (sd 0) |
| svelte | t-saved-notes\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-saved-notes\|c2 › gap | 0 (sd 0) |
| svelte | t-saved-notes\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-shout-box\|c2 › gap | 0 (sd 0) |
| svelte | t-shout-box\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-shout-box\|c3 › gap | 0 (sd 0) |
| svelte | t-shout-box\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-stock-list\|c2 › gap | 0 (sd 0) |
| svelte | t-stock-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-stock-list\|c3 › gap | 0 (sd 0) |
| svelte | t-stock-list\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-take-back\|c2 › gap | 0 (sd 0) |
| svelte | t-take-back\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-tally-board\|c0 › gap | 0 (sd 0) |
| svelte | t-tally-board\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-tally-board\|c1-32000 › gap | 0 (sd 0) |
| svelte | t-tally-board\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-tally-board\|c1-8000 › gap | 0 (sd 0) |
| svelte | t-tally-board\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-tally-board\|c2 › gap | 0 (sd 0) |
| svelte | t-tally-board\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-two-field-form\|c2 › gap | 0 (sd 0) |
| svelte | t-two-field-form\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| svelte | t-two-field-form\|c3 › gap | 0 (sd 0) |
| svelte | t-two-field-form\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-basket\|c0 › gap | 0 (sd 0) |
| solid | t-basket\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-basket\|c1-32000 › gap | 0 (sd 0) |
| solid | t-basket\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-basket\|c1-8000 › gap | 0 (sd 0) |
| solid | t-basket\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-basket\|c2 › gap | 0 (sd 0) |
| solid | t-basket\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-clear-while-filtered\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| solid | t-due-dates\|c2 › gap | 0 (sd 0) |
| solid | t-due-dates\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-feed-page\|c2 › gap | 0 (sd 0) |
| solid | t-feed-page\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-feed-page\|c3 › gap | 0 (sd 0) |
| solid | t-feed-page\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-fix-sync\|c2 › gap | 0 (sd 0) |
| solid | t-fix-sync\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-note-list\|c0 › gap | 0 (sd 0) |
| solid | t-note-list\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-note-list\|c1-32000 › gap | 0 (sd 0) |
| solid | t-note-list\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-note-list\|c1-8000 › gap | 0 (sd 0) |
| solid | t-note-list\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-note-list\|c2 › gap | 0 (sd 0) |
| solid | t-note-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-reload-key\|c2 › gap | 0 (sd 0) |
| solid | t-reload-key\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-reload-key\|c3 › gap | 0 (sd 0) |
| solid | t-reload-key\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-remove-while-loading\|c2 › gap | 0 (sd 0) |
| solid | t-remove-while-loading\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-remove-while-loading\|c3 › gap | 0 (sd 0) |
| solid | t-remove-while-loading\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-repair-todo\|c2 › gap | 0 (sd 0) |
| solid | t-repair-todo\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-retry-after-failure\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| solid | t-saved-notes\|c0 › gap | 0 (sd 0) |
| solid | t-saved-notes\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-saved-notes\|c1-32000 › gap | 0 (sd 0) |
| solid | t-saved-notes\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-saved-notes\|c1-8000 › gap | 0 (sd 0) |
| solid | t-saved-notes\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-saved-notes\|c2 › gap | 0 (sd 0) |
| solid | t-saved-notes\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-shout-box\|c2 › gap | 0 (sd 0) |
| solid | t-shout-box\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-shout-box\|c3 › gap | 0 (sd 0) |
| solid | t-shout-box\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-stock-list\|c2 › gap | 0 (sd 0) |
| solid | t-stock-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-stock-list\|c3 › gap | 0 (sd 0) |
| solid | t-stock-list\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-take-back\|c2 › gap | 0 (sd 0) |
| solid | t-take-back\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-tally-board\|c0 › gap | 0 (sd 0) |
| solid | t-tally-board\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-tally-board\|c1-32000 › gap | 0 (sd 0) |
| solid | t-tally-board\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-tally-board\|c1-8000 › gap | 0 (sd 0) |
| solid | t-tally-board\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-tally-board\|c2 › gap | 0 (sd 0) |
| solid | t-tally-board\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-two-field-form\|c2 › gap | 0 (sd 0) |
| solid | t-two-field-form\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| solid | t-two-field-form\|c3 › gap | 0 (sd 0) |
| solid | t-two-field-form\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-basket\|c0 › gap | 0 (sd 0) |
| angular | t-basket\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-basket\|c1-32000 › gap | 0 (sd 0) |
| angular | t-basket\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-basket\|c1-8000 › gap | 0 (sd 0) |
| angular | t-basket\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-basket\|c2 › gap | 0 (sd 0) |
| angular | t-basket\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-clear-while-filtered\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| angular | t-due-dates\|c2 › gap | 0 (sd 0) |
| angular | t-due-dates\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-feed-page\|c2 › gap | 0 (sd 0) |
| angular | t-feed-page\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-feed-page\|c3 › gap | 0 (sd 0) |
| angular | t-feed-page\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-fix-sync\|c2 › gap | 0 (sd 0) |
| angular | t-fix-sync\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-note-list\|c0 › gap | 0 (sd 0) |
| angular | t-note-list\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-note-list\|c1-32000 › gap | 0 (sd 0) |
| angular | t-note-list\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-note-list\|c1-8000 › gap | 0 (sd 0) |
| angular | t-note-list\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-note-list\|c2 › gap | 0 (sd 0) |
| angular | t-note-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-reload-key\|c2 › gap | 0 (sd 0) |
| angular | t-reload-key\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-reload-key\|c3 › gap | 0 (sd 0) |
| angular | t-reload-key\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-remove-while-loading\|c2 › gap | 0 (sd 0) |
| angular | t-remove-while-loading\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-remove-while-loading\|c3 › gap | 0 (sd 0) |
| angular | t-remove-while-loading\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-repair-todo\|c2 › gap | 0 (sd 0) |
| angular | t-repair-todo\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-retry-after-failure\|c2 | *not applicable*: Comprehension is outside the test at 0.9: §4.5-e's equal-rate acceptance on its vocabularies, which keeps the gap readable as contamination, was not discharged (the task manifests record it as a Stage 4 measurement not taken) |
| angular | t-saved-notes\|c0 › gap | 0 (sd 0) |
| angular | t-saved-notes\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-saved-notes\|c1-32000 › gap | 0 (sd 0) |
| angular | t-saved-notes\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-saved-notes\|c1-8000 › gap | 0 (sd 0) |
| angular | t-saved-notes\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-saved-notes\|c2 › gap | 0 (sd 0) |
| angular | t-saved-notes\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-shout-box\|c2 › gap | 0 (sd 0) |
| angular | t-shout-box\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-shout-box\|c3 › gap | 0 (sd 0) |
| angular | t-shout-box\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-stock-list\|c2 › gap | 0 (sd 0) |
| angular | t-stock-list\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-stock-list\|c3 › gap | 0 (sd 0) |
| angular | t-stock-list\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-take-back\|c2 › gap | 0 (sd 0) |
| angular | t-take-back\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-tally-board\|c0 › gap | 0 (sd 0) |
| angular | t-tally-board\|c0 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-tally-board\|c1-32000 › gap | 0 (sd 0) |
| angular | t-tally-board\|c1-32000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-tally-board\|c1-8000 › gap | 0 (sd 0) |
| angular | t-tally-board\|c1-8000 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-tally-board\|c2 › gap | 0 (sd 0) |
| angular | t-tally-board\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-two-field-form\|c2 › gap | 0 (sd 0) |
| angular | t-two-field-form\|c2 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |
| angular | t-two-field-form\|c3 › gap | 0 (sd 0) |
| angular | t-two-field-form\|c3 › public_spread | *not defined*: the public side holds one paraphrase variant (v1), so there is no spread across its variants to read the gap against |

### Gate evidence (L850)

Grain: per framework and cell (C2): the failing shares (the mean over the framework's two points of the scorer's), the gate populations, and the checkpoint evidence pooled over the framework's runs.

- Reading: a run "decided at a checkpoint other than a submission" is one with an evidential checkpoint and no evidential submission checkpoint, so its gate rests on hint or run-end checkpoints alone (the row's ground: how much of a gate rests on runs that never submitted)
- Reading: a checkpoint the quoted-region hold-out decided is one whose evidential value differs when the predicate deletes whitespace inside quoted regions too; the line-sequence limb decided it where the value differs when the hunk's two sides are compared joined
- Reading: the over-classification share counts non-evidential checkpoints with a formatting-only hunk whose deletion closed or opened an interior gap between non-whitespace characters outside a quoted region — an upper reading (L845)
- Reading: evidential is the scorer's, from the kept trees; the harness's all-true flags are not read (carry-forward 8)

- version_level: {"empty_gate_population":"none: every framework has cells in both gates' populations","cap_ordering_break":"none recorded at 0.9","gates_fired":[],"g_fire_majority_untenable":"none recorded at 0.9","band_membership_move_or_breach":"none recorded at 0.9","closed_loop_band_unreachable":"none recorded at 0.9"}

| Framework | Field | Value |
|---|---|---|
| react | population_cells › boot | 13 |
| react | population_cells › core | 15 |
| react | comprehension_contribution_to_core_share | 0 (sd 0) |
| react | comprehension_share_of_core_cells | 0.1333 |
| react | cells › Comprehension L2 › failing | {"core":{"value":0,"between_model_sd":0}} |
| react | cells › Comprehension L2 › note | only the submission is evidential in a Comprehension run (§6.1) |
| react | cells › Comprehension L3 › failing | {"core":{"value":0,"between_model_sd":0}} |
| react | cells › Comprehension L3 › note | only the submission is evidential in a Comprehension run (§6.1) |
| react | cells › Generation L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Generation L1 › runs | 40 |
| react | cells › Generation L1 › checkpoints_per_run | {"n":40,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Generation L1 › evidential_share_of_checkpoints | 1 |
| react | cells › Generation L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Generation L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Generation L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Generation L1 › holdout_decided_share | 0 |
| react | cells › Generation L1 › line_sequence_decided_share | 0 |
| react | cells › Generation L1 › over_classification_share_upper | 0 |
| react | cells › Generation L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Generation L2 › runs | 20 |
| react | cells › Generation L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":3,"mean":2.05} |
| react | cells › Generation L2 › evidential_share_of_checkpoints | 1 |
| react | cells › Generation L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Generation L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Generation L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Generation L2 › holdout_decided_share | 0 |
| react | cells › Generation L2 › line_sequence_decided_share | 0 |
| react | cells › Generation L2 › over_classification_share_upper | 0 |
| react | cells › Generation L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Generation L3 › runs | 20 |
| react | cells › Generation L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Generation L3 › evidential_share_of_checkpoints | 1 |
| react | cells › Generation L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Generation L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Generation L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Generation L3 › holdout_decided_share | 0 |
| react | cells › Generation L3 › line_sequence_decided_share | 0 |
| react | cells › Generation L3 › over_classification_share_upper | 0 |
| react | cells › Migration L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Migration L2 › runs | 20 |
| react | cells › Migration L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Migration L2 › evidential_share_of_checkpoints | 1 |
| react | cells › Migration L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Migration L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Migration L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Migration L2 › holdout_decided_share | 0 |
| react | cells › Migration L2 › line_sequence_decided_share | 0 |
| react | cells › Migration L2 › over_classification_share_upper | 0 |
| react | cells › Migration L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Migration L3 › runs | 20 |
| react | cells › Migration L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Migration L3 › evidential_share_of_checkpoints | 1 |
| react | cells › Migration L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Migration L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Migration L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Migration L3 › holdout_decided_share | 0 |
| react | cells › Migration L3 › line_sequence_decided_share | 0 |
| react | cells › Migration L3 › over_classification_share_upper | 0 |
| react | cells › Modification L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Modification L3 › runs | 20 |
| react | cells › Modification L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Modification L3 › evidential_share_of_checkpoints | 1 |
| react | cells › Modification L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Modification L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Modification L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Modification L3 › holdout_decided_share | 0 |
| react | cells › Modification L3 › line_sequence_decided_share | 0 |
| react | cells › Modification L3 › over_classification_share_upper | 0 |
| react | cells › Modification L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Modification L4 › runs | 20 |
| react | cells › Modification L4 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Modification L4 › evidential_share_of_checkpoints | 1 |
| react | cells › Modification L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Modification L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Modification L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Modification L4 › holdout_decided_share | 0 |
| react | cells › Modification L4 › line_sequence_decided_share | 0 |
| react | cells › Modification L4 › over_classification_share_upper | 0 |
| react | cells › Repair L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Repair L2 › runs | 20 |
| react | cells › Repair L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2.5,"p75":3,"p90":3,"max":3,"mean":2.5} |
| react | cells › Repair L2 › evidential_share_of_checkpoints | 1 |
| react | cells › Repair L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Repair L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Repair L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Repair L2 › holdout_decided_share | 0 |
| react | cells › Repair L2 › line_sequence_decided_share | 0 |
| react | cells › Repair L2 › over_classification_share_upper | 0 |
| react | cells › Repair L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Repair L3 › runs | 20 |
| react | cells › Repair L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Repair L3 › evidential_share_of_checkpoints | 1 |
| react | cells › Repair L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Repair L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Repair L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Repair L3 › holdout_decided_share | 0 |
| react | cells › Repair L3 › line_sequence_decided_share | 0 |
| react | cells › Repair L3 › over_classification_share_upper | 0 |
| react | cells › Trap L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Trap L1 › runs | 60 |
| react | cells › Trap L1 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Trap L1 › evidential_share_of_checkpoints | 1 |
| react | cells › Trap L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Trap L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Trap L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Trap L1 › holdout_decided_share | 0 |
| react | cells › Trap L1 › line_sequence_decided_share | 0 |
| react | cells › Trap L1 › over_classification_share_upper | 0 |
| react | cells › Trap L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Trap L2 › runs | 60 |
| react | cells › Trap L2 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Trap L2 › evidential_share_of_checkpoints | 1 |
| react | cells › Trap L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Trap L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Trap L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Trap L2 › holdout_decided_share | 0 |
| react | cells › Trap L2 › line_sequence_decided_share | 0 |
| react | cells › Trap L2 › over_classification_share_upper | 0 |
| react | cells › Trap L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Trap L3 › runs | 60 |
| react | cells › Trap L3 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Trap L3 › evidential_share_of_checkpoints | 1 |
| react | cells › Trap L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Trap L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Trap L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Trap L3 › holdout_decided_share | 0 |
| react | cells › Trap L3 › line_sequence_decided_share | 0 |
| react | cells › Trap L3 › over_classification_share_upper | 0 |
| react | cells › Trap L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| react | cells › Trap L4 › runs | 60 |
| react | cells › Trap L4 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| react | cells › Trap L4 › evidential_share_of_checkpoints | 1 |
| react | cells › Trap L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| react | cells › Trap L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| react | cells › Trap L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| react | cells › Trap L4 › holdout_decided_share | 0 |
| react | cells › Trap L4 › line_sequence_decided_share | 0 |
| react | cells › Trap L4 › over_classification_share_upper | 0 |
| react | all_c2_code_checkpoints › checkpoints | 891 |
| react | all_c2_code_checkpoints › evidential_share | 1 |
| react | all_c2_code_checkpoints › holdout_decided_share | 0 |
| react | all_c2_code_checkpoints › line_sequence_decided_share | 0 |
| react | all_c2_code_checkpoints › over_classification_share_upper | 0 |
| react | all_c2_code_checkpoints › checkpoints_with_unclassified_hunks | 0 |
| vue | population_cells › boot | 13 |
| vue | population_cells › core | 15 |
| vue | comprehension_contribution_to_core_share | 0 (sd 0) |
| vue | comprehension_share_of_core_cells | 0.1333 |
| vue | cells › Comprehension L2 › failing | {"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Comprehension L2 › note | only the submission is evidential in a Comprehension run (§6.1) |
| vue | cells › Comprehension L3 › failing | {"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Comprehension L3 › note | only the submission is evidential in a Comprehension run (§6.1) |
| vue | cells › Generation L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Generation L1 › runs | 40 |
| vue | cells › Generation L1 › checkpoints_per_run | {"n":40,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| vue | cells › Generation L1 › evidential_share_of_checkpoints | 1 |
| vue | cells › Generation L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Generation L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Generation L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Generation L1 › holdout_decided_share | 0 |
| vue | cells › Generation L1 › line_sequence_decided_share | 0 |
| vue | cells › Generation L1 › over_classification_share_upper | 0 |
| vue | cells › Generation L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Generation L2 › runs | 20 |
| vue | cells › Generation L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| vue | cells › Generation L2 › evidential_share_of_checkpoints | 1 |
| vue | cells › Generation L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Generation L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Generation L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Generation L2 › holdout_decided_share | 0 |
| vue | cells › Generation L2 › line_sequence_decided_share | 0 |
| vue | cells › Generation L2 › over_classification_share_upper | 0 |
| vue | cells › Generation L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Generation L3 › runs | 20 |
| vue | cells › Generation L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| vue | cells › Generation L3 › evidential_share_of_checkpoints | 1 |
| vue | cells › Generation L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Generation L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Generation L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Generation L3 › holdout_decided_share | 0 |
| vue | cells › Generation L3 › line_sequence_decided_share | 0 |
| vue | cells › Generation L3 › over_classification_share_upper | 0 |
| vue | cells › Migration L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Migration L2 › runs | 20 |
| vue | cells › Migration L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":3,"mean":2.05} |
| vue | cells › Migration L2 › evidential_share_of_checkpoints | 1 |
| vue | cells › Migration L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Migration L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Migration L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Migration L2 › holdout_decided_share | 0 |
| vue | cells › Migration L2 › line_sequence_decided_share | 0 |
| vue | cells › Migration L2 › over_classification_share_upper | 0 |
| vue | cells › Migration L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Migration L3 › runs | 20 |
| vue | cells › Migration L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":3,"mean":2.05} |
| vue | cells › Migration L3 › evidential_share_of_checkpoints | 0.9756 |
| vue | cells › Migration L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Migration L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Migration L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Migration L3 › holdout_decided_share | 0 |
| vue | cells › Migration L3 › line_sequence_decided_share | 0 |
| vue | cells › Migration L3 › over_classification_share_upper | 0 |
| vue | cells › Modification L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Modification L3 › runs | 20 |
| vue | cells › Modification L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":3,"max":3,"mean":2.15} |
| vue | cells › Modification L3 › evidential_share_of_checkpoints | 0.9302 |
| vue | cells › Modification L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Modification L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Modification L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Modification L3 › holdout_decided_share | 0 |
| vue | cells › Modification L3 › line_sequence_decided_share | 0 |
| vue | cells › Modification L3 › over_classification_share_upper | 0 |
| vue | cells › Modification L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Modification L4 › runs | 20 |
| vue | cells › Modification L4 › checkpoints_per_run | {"n":20,"min":3,"p25":3,"median":4,"p75":4,"p90":5,"max":5,"mean":3.85} |
| vue | cells › Modification L4 › evidential_share_of_checkpoints | 0.8831 |
| vue | cells › Modification L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Modification L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Modification L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Modification L4 › holdout_decided_share | 0 |
| vue | cells › Modification L4 › line_sequence_decided_share | 0 |
| vue | cells › Modification L4 › over_classification_share_upper | 0 |
| vue | cells › Repair L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Repair L2 › runs | 20 |
| vue | cells › Repair L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2.5,"p75":3,"p90":3,"max":3,"mean":2.5} |
| vue | cells › Repair L2 › evidential_share_of_checkpoints | 1 |
| vue | cells › Repair L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Repair L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Repair L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Repair L2 › holdout_decided_share | 0 |
| vue | cells › Repair L2 › line_sequence_decided_share | 0 |
| vue | cells › Repair L2 › over_classification_share_upper | 0 |
| vue | cells › Repair L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Repair L3 › runs | 20 |
| vue | cells › Repair L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| vue | cells › Repair L3 › evidential_share_of_checkpoints | 1 |
| vue | cells › Repair L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Repair L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Repair L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Repair L3 › holdout_decided_share | 0 |
| vue | cells › Repair L3 › line_sequence_decided_share | 0 |
| vue | cells › Repair L3 › over_classification_share_upper | 0 |
| vue | cells › Trap L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Trap L1 › runs | 60 |
| vue | cells › Trap L1 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| vue | cells › Trap L1 › evidential_share_of_checkpoints | 1 |
| vue | cells › Trap L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Trap L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Trap L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Trap L1 › holdout_decided_share | 0 |
| vue | cells › Trap L1 › line_sequence_decided_share | 0 |
| vue | cells › Trap L1 › over_classification_share_upper | 0 |
| vue | cells › Trap L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Trap L2 › runs | 60 |
| vue | cells › Trap L2 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| vue | cells › Trap L2 › evidential_share_of_checkpoints | 1 |
| vue | cells › Trap L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Trap L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Trap L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Trap L2 › holdout_decided_share | 0 |
| vue | cells › Trap L2 › line_sequence_decided_share | 0 |
| vue | cells › Trap L2 › over_classification_share_upper | 0 |
| vue | cells › Trap L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Trap L3 › runs | 60 |
| vue | cells › Trap L3 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| vue | cells › Trap L3 › evidential_share_of_checkpoints | 1 |
| vue | cells › Trap L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Trap L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Trap L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Trap L3 › holdout_decided_share | 0 |
| vue | cells › Trap L3 › line_sequence_decided_share | 0 |
| vue | cells › Trap L3 › over_classification_share_upper | 0 |
| vue | cells › Trap L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| vue | cells › Trap L4 › runs | 60 |
| vue | cells › Trap L4 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":3,"mean":2.05} |
| vue | cells › Trap L4 › evidential_share_of_checkpoints | 0.9756 |
| vue | cells › Trap L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| vue | cells › Trap L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| vue | cells › Trap L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| vue | cells › Trap L4 › holdout_decided_share | 0 |
| vue | cells › Trap L4 › line_sequence_decided_share | 0 |
| vue | cells › Trap L4 › over_classification_share_upper | 0 |
| vue | all_c2_code_checkpoints › checkpoints | 935 |
| vue | all_c2_code_checkpoints › evidential_share | 0.9829 |
| vue | all_c2_code_checkpoints › holdout_decided_share | 0 |
| vue | all_c2_code_checkpoints › line_sequence_decided_share | 0 |
| vue | all_c2_code_checkpoints › over_classification_share_upper | 0 |
| vue | all_c2_code_checkpoints › checkpoints_with_unclassified_hunks | 0 |
| svelte | population_cells › boot | 13 |
| svelte | population_cells › core | 15 |
| svelte | comprehension_contribution_to_core_share | 0 (sd 0) |
| svelte | comprehension_share_of_core_cells | 0.1333 |
| svelte | cells › Comprehension L2 › failing | {"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Comprehension L2 › note | only the submission is evidential in a Comprehension run (§6.1) |
| svelte | cells › Comprehension L3 › failing | {"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Comprehension L3 › note | only the submission is evidential in a Comprehension run (§6.1) |
| svelte | cells › Generation L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Generation L1 › runs | 40 |
| svelte | cells › Generation L1 › checkpoints_per_run | {"n":40,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Generation L1 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Generation L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Generation L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Generation L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Generation L1 › holdout_decided_share | 0 |
| svelte | cells › Generation L1 › line_sequence_decided_share | 0 |
| svelte | cells › Generation L1 › over_classification_share_upper | 0 |
| svelte | cells › Generation L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Generation L2 › runs | 20 |
| svelte | cells › Generation L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Generation L2 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Generation L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Generation L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Generation L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Generation L2 › holdout_decided_share | 0 |
| svelte | cells › Generation L2 › line_sequence_decided_share | 0 |
| svelte | cells › Generation L2 › over_classification_share_upper | 0 |
| svelte | cells › Generation L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Generation L3 › runs | 20 |
| svelte | cells › Generation L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Generation L3 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Generation L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Generation L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Generation L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Generation L3 › holdout_decided_share | 0 |
| svelte | cells › Generation L3 › line_sequence_decided_share | 0 |
| svelte | cells › Generation L3 › over_classification_share_upper | 0 |
| svelte | cells › Migration L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Migration L2 › runs | 20 |
| svelte | cells › Migration L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Migration L2 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Migration L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Migration L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Migration L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Migration L2 › holdout_decided_share | 0 |
| svelte | cells › Migration L2 › line_sequence_decided_share | 0 |
| svelte | cells › Migration L2 › over_classification_share_upper | 0 |
| svelte | cells › Migration L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Migration L3 › runs | 20 |
| svelte | cells › Migration L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Migration L3 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Migration L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Migration L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Migration L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Migration L3 › holdout_decided_share | 0 |
| svelte | cells › Migration L3 › line_sequence_decided_share | 0 |
| svelte | cells › Migration L3 › over_classification_share_upper | 0 |
| svelte | cells › Modification L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Modification L3 › runs | 20 |
| svelte | cells › Modification L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Modification L3 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Modification L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Modification L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Modification L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Modification L3 › holdout_decided_share | 0 |
| svelte | cells › Modification L3 › line_sequence_decided_share | 0 |
| svelte | cells › Modification L3 › over_classification_share_upper | 0 |
| svelte | cells › Modification L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Modification L4 › runs | 20 |
| svelte | cells › Modification L4 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":3,"p90":3,"max":3,"mean":2.3} |
| svelte | cells › Modification L4 › evidential_share_of_checkpoints | 0.8696 |
| svelte | cells › Modification L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Modification L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Modification L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Modification L4 › holdout_decided_share | 0 |
| svelte | cells › Modification L4 › line_sequence_decided_share | 0 |
| svelte | cells › Modification L4 › over_classification_share_upper | 0 |
| svelte | cells › Repair L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Repair L2 › runs | 20 |
| svelte | cells › Repair L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2.5,"p75":3,"p90":3,"max":3,"mean":2.5} |
| svelte | cells › Repair L2 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Repair L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Repair L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Repair L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Repair L2 › holdout_decided_share | 0 |
| svelte | cells › Repair L2 › line_sequence_decided_share | 0 |
| svelte | cells › Repair L2 › over_classification_share_upper | 0 |
| svelte | cells › Repair L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Repair L3 › runs | 20 |
| svelte | cells › Repair L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Repair L3 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Repair L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Repair L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Repair L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Repair L3 › holdout_decided_share | 0 |
| svelte | cells › Repair L3 › line_sequence_decided_share | 0 |
| svelte | cells › Repair L3 › over_classification_share_upper | 0 |
| svelte | cells › Trap L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Trap L1 › runs | 60 |
| svelte | cells › Trap L1 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":3,"mean":2.05} |
| svelte | cells › Trap L1 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Trap L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Trap L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Trap L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Trap L1 › holdout_decided_share | 0 |
| svelte | cells › Trap L1 › line_sequence_decided_share | 0 |
| svelte | cells › Trap L1 › over_classification_share_upper | 0 |
| svelte | cells › Trap L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Trap L2 › runs | 60 |
| svelte | cells › Trap L2 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Trap L2 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Trap L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Trap L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Trap L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Trap L2 › holdout_decided_share | 0 |
| svelte | cells › Trap L2 › line_sequence_decided_share | 0 |
| svelte | cells › Trap L2 › over_classification_share_upper | 0 |
| svelte | cells › Trap L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Trap L3 › runs | 60 |
| svelte | cells › Trap L3 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Trap L3 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Trap L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Trap L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Trap L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Trap L3 › holdout_decided_share | 0 |
| svelte | cells › Trap L3 › line_sequence_decided_share | 0 |
| svelte | cells › Trap L3 › over_classification_share_upper | 0 |
| svelte | cells › Trap L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| svelte | cells › Trap L4 › runs | 60 |
| svelte | cells › Trap L4 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| svelte | cells › Trap L4 › evidential_share_of_checkpoints | 1 |
| svelte | cells › Trap L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| svelte | cells › Trap L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| svelte | cells › Trap L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| svelte | cells › Trap L4 › holdout_decided_share | 0 |
| svelte | cells › Trap L4 › line_sequence_decided_share | 0 |
| svelte | cells › Trap L4 › over_classification_share_upper | 0 |
| svelte | all_c2_code_checkpoints › checkpoints | 899 |
| svelte | all_c2_code_checkpoints › evidential_share | 0.9933 |
| svelte | all_c2_code_checkpoints › holdout_decided_share | 0 |
| svelte | all_c2_code_checkpoints › line_sequence_decided_share | 0 |
| svelte | all_c2_code_checkpoints › over_classification_share_upper | 0 |
| svelte | all_c2_code_checkpoints › checkpoints_with_unclassified_hunks | 0 |
| solid | population_cells › boot | 13 |
| solid | population_cells › core | 15 |
| solid | comprehension_contribution_to_core_share | 0 (sd 0) |
| solid | comprehension_share_of_core_cells | 0.1333 |
| solid | cells › Comprehension L2 › failing | {"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Comprehension L2 › note | only the submission is evidential in a Comprehension run (§6.1) |
| solid | cells › Comprehension L3 › failing | {"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Comprehension L3 › note | only the submission is evidential in a Comprehension run (§6.1) |
| solid | cells › Generation L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Generation L1 › runs | 40 |
| solid | cells › Generation L1 › checkpoints_per_run | {"n":40,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Generation L1 › evidential_share_of_checkpoints | 1 |
| solid | cells › Generation L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Generation L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Generation L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Generation L1 › holdout_decided_share | 0 |
| solid | cells › Generation L1 › line_sequence_decided_share | 0 |
| solid | cells › Generation L1 › over_classification_share_upper | 0 |
| solid | cells › Generation L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Generation L2 › runs | 20 |
| solid | cells › Generation L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Generation L2 › evidential_share_of_checkpoints | 1 |
| solid | cells › Generation L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Generation L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Generation L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Generation L2 › holdout_decided_share | 0 |
| solid | cells › Generation L2 › line_sequence_decided_share | 0 |
| solid | cells › Generation L2 › over_classification_share_upper | 0 |
| solid | cells › Generation L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Generation L3 › runs | 20 |
| solid | cells › Generation L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Generation L3 › evidential_share_of_checkpoints | 1 |
| solid | cells › Generation L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Generation L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Generation L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Generation L3 › holdout_decided_share | 0 |
| solid | cells › Generation L3 › line_sequence_decided_share | 0 |
| solid | cells › Generation L3 › over_classification_share_upper | 0 |
| solid | cells › Migration L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Migration L2 › runs | 20 |
| solid | cells › Migration L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":3,"max":3,"mean":2.15} |
| solid | cells › Migration L2 › evidential_share_of_checkpoints | 1 |
| solid | cells › Migration L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Migration L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Migration L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Migration L2 › holdout_decided_share | 0 |
| solid | cells › Migration L2 › line_sequence_decided_share | 0 |
| solid | cells › Migration L2 › over_classification_share_upper | 0 |
| solid | cells › Migration L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Migration L3 › runs | 20 |
| solid | cells › Migration L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Migration L3 › evidential_share_of_checkpoints | 1 |
| solid | cells › Migration L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Migration L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Migration L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Migration L3 › holdout_decided_share | 0 |
| solid | cells › Migration L3 › line_sequence_decided_share | 0 |
| solid | cells › Migration L3 › over_classification_share_upper | 0 |
| solid | cells › Modification L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Modification L3 › runs | 20 |
| solid | cells › Modification L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Modification L3 › evidential_share_of_checkpoints | 1 |
| solid | cells › Modification L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Modification L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Modification L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Modification L3 › holdout_decided_share | 0 |
| solid | cells › Modification L3 › line_sequence_decided_share | 0 |
| solid | cells › Modification L3 › over_classification_share_upper | 0 |
| solid | cells › Modification L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Modification L4 › runs | 20 |
| solid | cells › Modification L4 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Modification L4 › evidential_share_of_checkpoints | 1 |
| solid | cells › Modification L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Modification L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Modification L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Modification L4 › holdout_decided_share | 0 |
| solid | cells › Modification L4 › line_sequence_decided_share | 0 |
| solid | cells › Modification L4 › over_classification_share_upper | 0 |
| solid | cells › Repair L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Repair L2 › runs | 20 |
| solid | cells › Repair L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2.5,"p75":3,"p90":3,"max":4,"mean":2.55} |
| solid | cells › Repair L2 › evidential_share_of_checkpoints | 1 |
| solid | cells › Repair L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Repair L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Repair L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Repair L2 › holdout_decided_share | 0 |
| solid | cells › Repair L2 › line_sequence_decided_share | 0 |
| solid | cells › Repair L2 › over_classification_share_upper | 0 |
| solid | cells › Repair L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Repair L3 › runs | 20 |
| solid | cells › Repair L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Repair L3 › evidential_share_of_checkpoints | 1 |
| solid | cells › Repair L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Repair L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Repair L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Repair L3 › holdout_decided_share | 0 |
| solid | cells › Repair L3 › line_sequence_decided_share | 0 |
| solid | cells › Repair L3 › over_classification_share_upper | 0 |
| solid | cells › Trap L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Trap L1 › runs | 60 |
| solid | cells › Trap L1 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Trap L1 › evidential_share_of_checkpoints | 1 |
| solid | cells › Trap L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Trap L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Trap L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Trap L1 › holdout_decided_share | 0 |
| solid | cells › Trap L1 › line_sequence_decided_share | 0 |
| solid | cells › Trap L1 › over_classification_share_upper | 0 |
| solid | cells › Trap L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Trap L2 › runs | 60 |
| solid | cells › Trap L2 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":3,"p90":3,"max":5,"mean":2.5} |
| solid | cells › Trap L2 › evidential_share_of_checkpoints | 1 |
| solid | cells › Trap L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Trap L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Trap L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Trap L2 › holdout_decided_share | 0 |
| solid | cells › Trap L2 › line_sequence_decided_share | 0 |
| solid | cells › Trap L2 › over_classification_share_upper | 0 |
| solid | cells › Trap L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Trap L3 › runs | 60 |
| solid | cells › Trap L3 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Trap L3 › evidential_share_of_checkpoints | 1 |
| solid | cells › Trap L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Trap L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Trap L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Trap L3 › holdout_decided_share | 0 |
| solid | cells › Trap L3 › line_sequence_decided_share | 0 |
| solid | cells › Trap L3 › over_classification_share_upper | 0 |
| solid | cells › Trap L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| solid | cells › Trap L4 › runs | 60 |
| solid | cells › Trap L4 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| solid | cells › Trap L4 › evidential_share_of_checkpoints | 1 |
| solid | cells › Trap L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| solid | cells › Trap L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| solid | cells › Trap L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| solid | cells › Trap L4 › holdout_decided_share | 0 |
| solid | cells › Trap L4 › line_sequence_decided_share | 0 |
| solid | cells › Trap L4 › over_classification_share_upper | 0 |
| solid | all_c2_code_checkpoints › checkpoints | 924 |
| solid | all_c2_code_checkpoints › evidential_share | 1 |
| solid | all_c2_code_checkpoints › holdout_decided_share | 0 |
| solid | all_c2_code_checkpoints › line_sequence_decided_share | 0 |
| solid | all_c2_code_checkpoints › over_classification_share_upper | 0 |
| solid | all_c2_code_checkpoints › checkpoints_with_unclassified_hunks | 0 |
| angular | population_cells › boot | 13 |
| angular | population_cells › core | 15 |
| angular | comprehension_contribution_to_core_share | 0 (sd 0) |
| angular | comprehension_share_of_core_cells | 0.1333 |
| angular | cells › Comprehension L2 › failing | {"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Comprehension L2 › note | only the submission is evidential in a Comprehension run (§6.1) |
| angular | cells › Comprehension L3 › failing | {"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Comprehension L3 › note | only the submission is evidential in a Comprehension run (§6.1) |
| angular | cells › Generation L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Generation L1 › runs | 40 |
| angular | cells › Generation L1 › checkpoints_per_run | {"n":40,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":3,"mean":2.025} |
| angular | cells › Generation L1 › evidential_share_of_checkpoints | 1 |
| angular | cells › Generation L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Generation L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Generation L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Generation L1 › holdout_decided_share | 0 |
| angular | cells › Generation L1 › line_sequence_decided_share | 0 |
| angular | cells › Generation L1 › over_classification_share_upper | 0 |
| angular | cells › Generation L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Generation L2 › runs | 20 |
| angular | cells › Generation L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| angular | cells › Generation L2 › evidential_share_of_checkpoints | 1 |
| angular | cells › Generation L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Generation L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Generation L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Generation L2 › holdout_decided_share | 0 |
| angular | cells › Generation L2 › line_sequence_decided_share | 0 |
| angular | cells › Generation L2 › over_classification_share_upper | 0 |
| angular | cells › Generation L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Generation L3 › runs | 20 |
| angular | cells › Generation L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2.5,"p75":3,"p90":3,"max":3,"mean":2.5} |
| angular | cells › Generation L3 › evidential_share_of_checkpoints | 0.9 |
| angular | cells › Generation L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Generation L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Generation L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Generation L3 › holdout_decided_share | 0 |
| angular | cells › Generation L3 › line_sequence_decided_share | 0 |
| angular | cells › Generation L3 › over_classification_share_upper | 0 |
| angular | cells › Migration L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Migration L2 › runs | 20 |
| angular | cells › Migration L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| angular | cells › Migration L2 › evidential_share_of_checkpoints | 1 |
| angular | cells › Migration L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Migration L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Migration L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Migration L2 › holdout_decided_share | 0 |
| angular | cells › Migration L2 › line_sequence_decided_share | 0 |
| angular | cells › Migration L2 › over_classification_share_upper | 0 |
| angular | cells › Migration L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Migration L3 › runs | 20 |
| angular | cells › Migration L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| angular | cells › Migration L3 › evidential_share_of_checkpoints | 1 |
| angular | cells › Migration L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Migration L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Migration L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Migration L3 › holdout_decided_share | 0 |
| angular | cells › Migration L3 › line_sequence_decided_share | 0 |
| angular | cells › Migration L3 › over_classification_share_upper | 0 |
| angular | cells › Modification L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Modification L3 › runs | 20 |
| angular | cells › Modification L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| angular | cells › Modification L3 › evidential_share_of_checkpoints | 1 |
| angular | cells › Modification L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Modification L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Modification L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Modification L3 › holdout_decided_share | 0 |
| angular | cells › Modification L3 › line_sequence_decided_share | 0 |
| angular | cells › Modification L3 › over_classification_share_upper | 0 |
| angular | cells › Modification L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Modification L4 › runs | 20 |
| angular | cells › Modification L4 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| angular | cells › Modification L4 › evidential_share_of_checkpoints | 1 |
| angular | cells › Modification L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Modification L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Modification L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Modification L4 › holdout_decided_share | 0 |
| angular | cells › Modification L4 › line_sequence_decided_share | 0 |
| angular | cells › Modification L4 › over_classification_share_upper | 0 |
| angular | cells › Repair L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Repair L2 › runs | 20 |
| angular | cells › Repair L2 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":3,"p75":3,"p90":3,"max":3,"mean":2.55} |
| angular | cells › Repair L2 › evidential_share_of_checkpoints | 0.902 |
| angular | cells › Repair L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Repair L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Repair L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Repair L2 › holdout_decided_share | 0 |
| angular | cells › Repair L2 › line_sequence_decided_share | 0 |
| angular | cells › Repair L2 › over_classification_share_upper | 0 |
| angular | cells › Repair L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Repair L3 › runs | 20 |
| angular | cells › Repair L3 › checkpoints_per_run | {"n":20,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| angular | cells › Repair L3 › evidential_share_of_checkpoints | 1 |
| angular | cells › Repair L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Repair L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Repair L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Repair L3 › holdout_decided_share | 0 |
| angular | cells › Repair L3 › line_sequence_decided_share | 0 |
| angular | cells › Repair L3 › over_classification_share_upper | 0 |
| angular | cells › Trap L1 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Trap L1 › runs | 60 |
| angular | cells › Trap L1 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":2,"mean":2} |
| angular | cells › Trap L1 › evidential_share_of_checkpoints | 1 |
| angular | cells › Trap L1 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Trap L1 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Trap L1 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Trap L1 › holdout_decided_share | 0 |
| angular | cells › Trap L1 › line_sequence_decided_share | 0 |
| angular | cells › Trap L1 › over_classification_share_upper | 0 |
| angular | cells › Trap L2 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Trap L2 › runs | 60 |
| angular | cells › Trap L2 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":3,"mean":2.0333} |
| angular | cells › Trap L2 › evidential_share_of_checkpoints | 1 |
| angular | cells › Trap L2 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Trap L2 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Trap L2 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Trap L2 › holdout_decided_share | 0 |
| angular | cells › Trap L2 › line_sequence_decided_share | 0 |
| angular | cells › Trap L2 › over_classification_share_upper | 0 |
| angular | cells › Trap L3 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Trap L3 › runs | 60 |
| angular | cells › Trap L3 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":4,"mean":2.0667} |
| angular | cells › Trap L3 › evidential_share_of_checkpoints | 1 |
| angular | cells › Trap L3 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Trap L3 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Trap L3 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Trap L3 › holdout_decided_share | 0 |
| angular | cells › Trap L3 › line_sequence_decided_share | 0 |
| angular | cells › Trap L3 › over_classification_share_upper | 0 |
| angular | cells › Trap L4 › failing | {"boot":{"value":0,"between_model_sd":0},"core":{"value":0,"between_model_sd":0}} |
| angular | cells › Trap L4 › runs | 60 |
| angular | cells › Trap L4 › checkpoints_per_run | {"n":60,"min":2,"p25":2,"median":2,"p75":2,"p90":2,"max":3,"mean":2.0167} |
| angular | cells › Trap L4 › evidential_share_of_checkpoints | 0.9917 |
| angular | cells › Trap L4 › runs_decided_only_at_non_submission_checkpoints | 0 |
| angular | cells › Trap L4 › runs_with_no_evidential_checkpoint | {"share":0,"aborted_on_run_limit":0,"green":0,"harness_fault":0} |
| angular | cells › Trap L4 › checkpoints_with_unclassified_hunks | {"count":0,"evidential_among_them":0} |
| angular | cells › Trap L4 › holdout_decided_share | 0 |
| angular | cells › Trap L4 › line_sequence_decided_share | 0 |
| angular | cells › Trap L4 › over_classification_share_upper | 0 |
| angular | all_c2_code_checkpoints › checkpoints | 909 |
| angular | all_c2_code_checkpoints › evidential_share | 0.9879 |
| angular | all_c2_code_checkpoints › holdout_decided_share | 0 |
| angular | all_c2_code_checkpoints › line_sequence_decided_share | 0 |
| angular | all_c2_code_checkpoints › over_classification_share_upper | 0 |
| angular | all_c2_code_checkpoints › checkpoints_with_unclassified_hunks | 0 |

## Comparability declaration (§7.6)

- **within-version exceptions: composites taken at different demotion sets are not on the same scale** — demoted sets: react {D,L}; vue {D} / {D,L}; svelte {D,L}; solid {D,L}; angular {D,L}; vue's two points differ, so its mean composite mixes two scales
- **R's targeted norm IDs and effective weights** (Trap-row effective weights (L823))
- **the residue volumes and the off-corpus green share, read against each other** (Unpriced scaffold prose (L844); R per-stage and per-norm detail (L822))
- **A's trap-row share** (Trap-row effective weights (L823))
- **I's applicability profile and the false-positive bound per route; the runtime route is unsettled (κ not measured), so I is comparable within the version only** (Norm applicability profile (L835); Norm coverage profile (L839); Judged-instrument agreement (L828))
- **cross-version conditions this version sets: T is scored from the migration success rate alone and F's classes contribute 0, both under the reading kappa_R_unmeasured**
- **B's knots are anchored at this version and F's slope is not** — B's knots 375.17 / 750.33 tokens, read off this panel as the first that supplies a calibration and frozen as registry-stage5@99646d24a0c4407d, extending registry@ef3852f8a1966801; they are carried forward frozen until a version declares a re-anchoring (§6.3, §7.6). F's slope: not set: the panel supplied no calibration, so no F anchoring stands after this version (Stage 5 record (§12))
- **F's trap share beside R's off-corpus share** (Micro API-error rates (L831); R per-stage and per-norm detail (L822))
- **submission rates beside F and B** (Submission and green rates (L827))
- **capped values beside n_lev and the submission rate** — none: no value is capped at 0.9
- **the composites' non-same-task share** — the sum of R_effective, A and I; R_effective's rescaled marginal is w_R·(w_I + w_R)/w_I = 23.08 points before π (§7.2), and each point multiplies the scored sum by its π (1.087 where X = {D}, 1.2195 where X = {D, L})
- **L's formula per point and D demoted for every framework** — L is demoted at nine points (AOI(0) = 100: neither H nor Tτ identifiable) and scored as H alone at vue × claude-sonnet-5-5
- **excluded@v and the slice composition, with the untested pairs** — 9 pairs excluded (Non-degeneracy evidence (L842))
- **cross-version comparability is a condition per quantity (§7.6, L867): its definition, excluded@v and every registry row, stamp field and instrument state it names must agree**
- **warning** — plotting AOI-total across heterogeneous versions is invalid (§7.6)

## Stage 5 record (§12)

Read from corpus/stage-5-0.9.json (sha256 732c5004fb1a70954c591f539e23329192a66dbcb678c92bb381759f9c79e88c), the record of the items docs/AOI-spec-0.9.md, §12, the Stage 5 row lists; the two registry values in it are frozen in registry-stage5@99646d24a0c4407d (catalog/registry-stage5-0.9.json), extending registry@ef3852f8a1966801, the registry the 5600 runs stamped.

### Cross-FW registry parameters

| Parameter | Value | Reading |
|---|---|---|
| B's absolute knots | 375.1667 / 750.3333 tokens | the lower knot is the ⌈n/2⌉-th of the per-framework counts in non-decreasing order (§6.3; the B transfer row's order statistic), the upper twice it; a framework's count is the mean over its points (decision 2-1, audit §256); Generation tasks under C2, the final artifact, counted with the registered tokenizer (§6.3; reading b_count); neither a zero-median nor an artifact-free panel (§6.3), so the rule resolves; the first panel that supplies a calibration: these knots anchor B and are carried forward frozen until a version declares a re-anchoring (§6.3, the B transfer row, §7.6) |
| F's slope | not set: the panel supplied no calibration | no borrowed / invented classifier was run at 0.9, so the macro rates the F transfer row's order statistics are taken over are not measured (the micro API-error rates row); under the reading kappa_R_unmeasured each class is below κ_R and contributes 0 to the deduction (§6.2), so F is 0 at every point whatever φ (reading f_zero); §6.2 names two panels that leave the rule unresolved, the zero-rate and the artifact-free panel; a panel whose rates were never measured is neither, which is carried as item 16 of the carry-forward record; no slope is anchored at 0.9; the first version whose panel supplies a calibration anchors φ under the F transfer row |
| Cross-FW saturation | removed from the P_L1 pool: none; decided on no evidence: t-note-list, t-tally-board | not a registry value: the θ_sat row removed Stage 5's application of §7.3's cross-FW majority rule from its second part, the rule reading θ_sat rather than setting it; recorded because §12 Stage 5 lists it; θ_sat 75; a task whose coverage-complete set is empty stays in the P_L1 pool and is annotated as decided on no evidence (§7.3) |
| R's merge configuration | {R1, R2–5} | decided before any Stage 5 result and frozen with the registry the runs stamped (reading kappa_R_unmeasured): R's floor configuration, T from the migration success rate alone, F 0, the runtime route unsettled |

| Framework | B count (mean over its points) |
|---|---|
| react | 375.1667 |
| vue | 350.9167 |
| svelte | 307.75 |
| solid | 376.75 |
| angular | 415.5833 |

The cross-FW AOI(τ) curve levels S₅₀ (50) is read against — an input to the next version's registration (the S₅₀ row); S₅₀ itself is measured against and not re-derived (§12 Stage 5). A framework's level is the mean over its points, the between-model sd beside it.

| Framework | AOI(0) | AOI(8,000) | AOI(32,000) |
|---|---|---|---|
| react | 100 (sd 0) | 96.6667 (sd 4.714) | 83.3333 (sd 14.1421) |
| vue | 90 (sd 14.1421) | 91.6667 (sd 11.7851) | 93.3333 (sd 9.4281) |
| svelte | 100 (sd 0) | 100 (sd 0) | 100 (sd 0) |
| solid | 100 (sd 0) | 100 (sd 0) | 100 (sd 0) |
| angular | 100 (sd 0) | 100 (sd 0) | 100 (sd 0) |

### The Stage 4 exclusion set against the panel

the Stage 4 exclusion set, confirmed against the panel (§12 Stage 5); confirmed and not re-decided: excluded@v stands either way, and a divergence is a revision candidate for the next version. The test is §7.1's (d_min 5, d_near 10), at excluded@893bb9c4cee2f9dd.

- Grain: per model: the five frameworks' values at that model's points (the grain the Stage 4 slice tested at, one model)
- Grain: framework means: each framework's mean over its two points, the grain the published values have; a framework the floor removes at either point is left out
- D: *not measured*: D is demoted at every point at 0.9 (§5.2-D) and no D statistic is computed at Stage 5, so the slice's D pair (Generation L1 under C0 and C2, kept) is not re-tested
- Tested at Stage 4: 12 pairs, 11 agreeing at every grain; disagreeing: A × Generation L1 (c2), kept at Stage 4; under-powered: none
- Not tested at Stage 4: 35 pairs, of which the test would exclude 33 at one grain or more; they keep their weight (§13-10)

| View | Cell | Condition | Stage 4 | claude-opus-5-5 | claude-sonnet-5-5 | Framework means | Agrees |
|---|---|---|---|---|---|---|---|
| K_ctx | Comprehension L2 | c2 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| K_ctx | Comprehension L3 | c2 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| K_ctx | Modification L3 | c2 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| K_ctx | Modification L4 | c2 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| K_touch | Modification L3 | c2 | kept | not-near-top (ŝ 0, U 0, median 66.6667) | not-near-top (ŝ 0, U 0, median 66.6667) | not-near-top (ŝ 0, U 0, median 66.6667) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| K_touch | Modification L4 | c2 | kept | not-near-top (ŝ 0, U 0, median 66.6667) | not-near-top (ŝ 0, U 0, median 66.6667) | not-near-top (ŝ 0, U 0, median 66.6667) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| V_reg | Modification L3 | c2 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| V_reg | Modification L4 | c2 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| A | Modification L3 | c2 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| A | Modification L4 | c2 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |
| A | Generation L1 | c2 | kept | interval-straddles-d_min (ŝ 2.2361, U 5.3047, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 1.118, U 2.6524, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: no; framework_means: no |
| P | Generation L1 | c0 | excluded | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | claude-opus-5-5: yes; claude-sonnet-5-5: yes; framework_means: yes |

| View | Cell | Condition | claude-opus-5-5 | claude-sonnet-5-5 | Framework means |
|---|---|---|---|---|---|
| P | Generation L2 | c0 | excluded (ŝ 0, U 0, median 100) | found-dispersion (ŝ 17.8885, U 42.438, median 100) | found-dispersion (ŝ 8.9443, U 21.219, median 100) |
| P | Generation L3 | c0 | excluded (ŝ 0, U 0, median 100) | found-dispersion (ŝ 8.9443, U 21.219, median 100) | interval-straddles-d_min (ŝ 4.4721, U 10.6095, median 100) |
| L | Generation L1 | c0 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| L | Generation L2 | c0 | excluded (ŝ 0, U 0, median 100) | found-dispersion (ŝ 17.8885, U 42.438, median 100) | found-dispersion (ŝ 8.9443, U 21.219, median 100) |
| L | Generation L3 | c0 | excluded (ŝ 0, U 0, median 100) | found-dispersion (ŝ 8.9443, U 21.219, median 100) | interval-straddles-d_min (ŝ 4.4721, U 10.6095, median 100) |
| L | Generation L1 | c1-8000 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| L | Generation L2 | c1-8000 | excluded (ŝ 0, U 0, median 100) | found-dispersion (ŝ 21.9089, U 51.9757, median 100) | found-dispersion (ŝ 10.9545, U 25.9879, median 100) |
| L | Generation L3 | c1-8000 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| L | Generation L1 | c1-32000 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| L | Generation L2 | c1-32000 | found-dispersion (ŝ 8.9443, U 21.219, median 100) | found-dispersion (ŝ 34.9285, U 82.8628, median 100) | found-dispersion (ŝ 21.6795, U 51.4314, median 100) |
| L | Generation L3 | c1-32000 | excluded (ŝ 0, U 0, median 100) | interval-straddles-d_min (ŝ 4.4721, U 10.6095, median 100) | interval-straddles-d_min (ŝ 2.2361, U 5.3047, median 100) |
| V_StG | Repair L2 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| V_EOR | Repair L2 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| V_StG | Repair L3 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| V_EOR | Repair L3 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| T_mig | Migration L2 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| T_mig | Migration L2 | c3 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| T_mig | Migration L3 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| T_mig | Migration L3 | c3 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Generation L2 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Generation L3 | c2 | found-dispersion (ŝ 44.7214, U 106.095, median 100) | excluded (ŝ 0, U 0, median 100) | found-dispersion (ŝ 22.3607, U 53.0475, median 100) |
| A | Repair L2 | c2 | interval-straddles-d_min (ŝ 4.4721, U 10.6095, median 50) | not-near-top (ŝ 0, U 0, median 50) | interval-straddles-d_min (ŝ 2.2361, U 5.3047, median 50) |
| A | Repair L3 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Migration L2 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Migration L2 | c3 | excluded (ŝ 0, U 0, median 100) | interval-straddles-d_min (ŝ 4.4721, U 10.6095, median 100) | interval-straddles-d_min (ŝ 2.2361, U 5.3047, median 100) |
| A | Migration L3 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Migration L3 | c3 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Trap L1 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Trap L1 | c3 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Trap L2 | c2 | interval-straddles-d_min (ŝ 2.9814, U 7.073, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 1.4907, U 3.5365, median 100) |
| A | Trap L2 | c3 | excluded (ŝ 1.4907, U 3.5365, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0.7454, U 1.7683, median 100) |
| A | Trap L3 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Trap L3 | c3 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Trap L4 | c2 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |
| A | Trap L4 | c3 | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) | excluded (ŝ 0, U 0, median 100) |

### The view weights against the panel

the view weights, confirmed against the panel (§12 Stage 5); confirmed and not re-decided. The registered view weights stand (weights@820e3c287b76b388); the largest effective-weight ratio to the uniform share is 2.3963 against e_cap 2. the effective-weight table row, each point at its own demotion set; a breach is published and is a revision candidate, never a trigger (§7.5) — carried as item 15 of the carry-forward record.

| Framework | Cell | Ratio to the uniform share | Points past e_cap | Class |
|---|---|---|---|---|
| react | Repair L2 | 2.0889 | 2 of 2 points | weights-alone |
| react | Repair L3 | 2.0889 | 2 of 2 points | weights-alone |
| vue | Repair L2 | 1.9729 | 1 of 2 points | weights-alone |
| vue | Repair L3 | 1.9729 | 1 of 2 points | weights-alone |
| svelte | Repair L2 | 2.0889 | 2 of 2 points | weights-alone |
| svelte | Repair L3 | 2.0889 | 2 of 2 points | weights-alone |
| solid | Repair L2 | 2.0889 | 2 of 2 points | weights-alone |
| solid | Repair L3 | 2.0889 | 2 of 2 points | weights-alone |
| solid | Trap L2 | 2.3963 | 2 of 2 points | per-framework (an R or D term lands on it) |
| solid | Trap L3 | 2.3963 | 2 of 2 points | per-framework (an R or D term lands on it) |
| angular | Repair L2 | 2.0889 | 2 of 2 points | weights-alone |
| angular | Repair L3 | 2.0889 | 2 of 2 points | weights-alone |

### The inter-axis redundancy audit (§11-8)

- Unit: the 10 framework × model points (§11-8, the ρ_red row)
- V·K·I decision rule: *not defined*: V, K and I are constant over the points, so no V·K·I pair has a ρ and §11-8's rule has nothing to read
- Defined pairs: P·A ρ -0.1656 (95% -0.7305–0.5339)
- Published in: the inter-axis correlation row of the publication

### The first published measurement

- corpus/publication-0.9.json, rendered as docs/AOI-0.9-publication.md
- §2.4 residue: the traces and the artifacts they bind by tree_hash are not yet published: they are outside the repository (traces/runs is ignored), and where they are placed is open (audit §270, §271)

## Publication set (§2.4)

- Traces: 2800 published, 2800 withheld — a run's side is its prompt variant looked up in its task's variant_split (§9-1); the public side's traces, checkpoint trees and submitted trees are published, and the held-out side's are withheld, following the variant (§2.4, §9-4).
  - claude-sonnet-5-5: 1400 public, 1400 held-out
  - claude-opus-5-5: 1400 public, 1400 held-out
- Withheld traces: the SHA-256 of each withheld trace, listed in the bundle's manifest, so that the trace-set digest registry-stage5@99646d24a0c4407d names (5600 traces, 9e4f592d33c41242561005337a2519e7df3643082d2781656270145c0c2c3181) is recomputed from the published traces and those digests.
- Submitted trees: each published submission's files, stored once per content and listed per submission, so that every tree_hash is recomputed from the published set (§2.2's formula: path, NUL, the file read as UTF-8, one line per file in the snapshot's order, joined by LF).
- Checkpoint trees: published beside each public-side trace as the harness kept them (<trace>.checkpoints/, audit §255): scoring reads them for the evidential test, K's end tree and B, though no trace binds them by hash (§2.4's residue).

### What the set re-derives

- Published values: read both sides: every scored cell pools the public and the held-out variant of its task, §10-1's allocation running the two variant files as the paraphrase variants §4.5-a asks for while §9-1's split declares the second held out; a reader re-derives the values over the public side's 2800 runs only, not as published, and §2.4 excepts the contamination gap row alone (audit §272; carry-forward 17).
- Run headers: 2800 held-out run(s) carry task.variant "public" in their run header, the harness writing the field as a constant (carry-forward 17); the published set holds public-side runs only, so no published header carries it.

### Withheld members (§9-4)

| Member | Carried by |
|---|---|
| the held-out variant of every task (§9-1) | tasks@cf2c85b9a402e192; the contamination gap row (L849); the withheld traces by digest |
| the held-out side's Comprehension answer schemas and keys (§4.5-e) | tasks@cf2c85b9a402e192; the contamination gap row states the type outside the test, §4.5-e's equal-rate condition not being discharged at this version |
| the harness-held core acceptance set (§4.5-c) | tasks@cf2c85b9a402e192; each task manifest's core / shipped split, runner manifest and core assertion count; every core verdict, as the core[] of the published traces (§2.2) |

### The sealed corpus

- Published as a reference and a seal: the pinned sources (corpus/sources.json: 10 documentation sources, 6 repositories each at a pinned commit or tag per version, and 10 packages at pinned versions), the seal (corpus/manifest.json, sealed@6fb61f8e16cfbead, 1687 documents with a SHA-256 each) and the assembler (tools/build-corpus.mjs), which re-derives the manifest or names the document that moved; the documents themselves are not redistributed.
- Licences the pinned documentation sources state, one count per pinned version: CC-BY-4.0 3, MIT 5, unstated 2.
- Departure: §2.4 publishes a content-side member as the artifact itself; the documents are third-party texts and one repository (solidjs/solid-docs) states no licence, so the set carries what fetches and verifies them instead, and the corpus is re-derivable only while its sources stay published (audit §272; carry-forward 18).

- Set aside: the public-side traces among the eleven runs set aside in audit §261 are published apart from the scored set and enter no value.
- Not published: the first sonnet half, 2,758 runs under tasks@0c78198734bbe449 (audits §258, §259).
- Not published: the instrument side as programs: the harness, the retriever, the judge and the tokenizer are published as their identifiers, which §2.4 states is the weaker of its two guarantees.
