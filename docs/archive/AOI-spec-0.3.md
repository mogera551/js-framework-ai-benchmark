# JS Framework AI Operable Index (AOI) — Design Specification

**Version**: 0.3
**Date**: 2026-07-26
**Status**: Design proposal (not yet implemented). This edition is canonical and supersedes all earlier design documents.
**Language**: English (normative). Japanese edition: [AOI-spec-0.3.ja.md](AOI-spec-0.3.ja.md)

---

## 0. Purpose and Design Principles

### 0.1 Statement of Purpose

What this index measures is not how "friendly" a framework is to AI, but **whether the framework can drive AI to converge, without human intervention, on code that works and follows the framework's norms**. The index is named **"AI Operable"** because what it measures is operability, not affinity.

The subject under test is the **framework, not the model**. Existing code-generation benchmarks treat the model as the subject and the framework as one condition among many. This index swaps those axes — and that swap is its most fundamental design difference.

### 0.2 Design Principles

1. **Orthogonal decomposition of process × mechanism.** The stages of the development loop (discover → implement → verify → repair → maintain) and the nature of failure mechanisms are independent coordinates; every failure event carries both. The task layer carries the process axis (type × level), the evaluation layer carries the mechanism axis (9 axes), and the observation layer connects the two.
2. **Schema first.** The primary deliverable of this specification is not the axis definitions but the **trace schema** (§2); every axis, gate, and auxiliary metric is defined as a view (query) over that schema. As long as a change does not break the schema, adding or revising axes requires only re-aggregating past traces. Publishing the traces is itself the reproducibility guarantee.
3. **Behavior logs first.** Declarations and tooling are never scored for merely existing. A declaration is trusted only to the extent that it explains behavioral scores (§9). Scoring is always derived from observed behavior (traces).

### 0.3 Terminology

Common web-development terms (AST, BM25, JSX, SSR / CSR, etc.) are assumed known.

| Term | Definition |
|---|---|
| FW | Framework. The subject under test |
| Harness | The measurement infrastructure that executes runs under controlled conditions: it provides tools, injects documents, issues hints, and records traces |
| Agent | The entity that executes a run (model + tools on the harness). An instrument of measurement, not the subject |
| Run | One execution of the configuration: 1 FW × 1 task × 1 condition × 1 model × 1 seed × 1 paraphrase variant. Repetitions of an identical configuration are distinguished by trial number |
| Seed | The random seed for generation; controls output diversity for the same task and prompt |
| green | The state in which all automated acceptance tests of the task pass |
| push | Information supply in which the harness injects documents into context. Controlled by a budget of τ tokens |
| pull | Information supply in which the agent searches the sealed corpus through the fixed retriever. Controlled by corpus fidelity ρ |
| Sealed corpus | The controlled document collection served by the harness. Access to the live web is blocked |
| Fixed retriever | A retriever (BM25 or similar) shared by all FWs, fixed so that search-engine rankings and per-site search implementations are not measured by accident |
| Trace | The complete event record of one run (§2) |
| Hint ladder | The standardized sequence of hints the harness injects on no-progress (§2.3) |
| Intervention | An injection from the hint ladder. No manual (human) intervention is performed |
| Norm | Any rule an FW imposes for correct use, whether written or implicit |
| Norm surface | The set of norms being measured |
| Residual norm surface | The subset of the norm surface not covered by static enforcement (§5.3) |
| I_coverage | The fraction of the norm surface covered by conformance-tested static enforcement (lint / types), in [0, 1] |
| Reference implementation | The canonical solution of a task; the defining member of its reference equivalence class |
| Reference equivalence class | The set of artifacts judged equivalent to the reference implementation after AST normalization |
| Paraphrase variant | A prompt that is semantically equivalent but differently worded |
| held-out | Task variants kept unpublished; used for contamination detection (§9) |

---

## 1. Five-Layer Architecture

| Layer | Responsibility | Defined in |
|---|---|---|
| Condition layer | What the subject is told when measured (push budget τ × pull fidelity ρ) | §3 |
| Task layer | What the subject is asked to do (type × level matrix) | §4 |
| Observation layer | What is recorded (trace schema) | §2 |
| Evaluation layer | How it is counted (9 axes, gates, penalties) | §5, §6 |
| Presentation layer | How it is communicated (curves, ranks, diagnostics) | §8 |

Changes in a lower layer can break upper layers; the reverse cannot happen. Here "lower" means closer to data production (the condition, task, and observation layers) and "upper" closer to interpretation (the evaluation and presentation layers). In particular, evaluation-layer changes (adding axes, revising weights) do not invalidate observation assets as long as the observation-layer schema remains stable.

Chapters are ordered by layer dependency. The observation (§2), condition (§3), and task (§4) chapters therefore refer to the axis symbols (P, L, V, K, I, D, T, A, R), the R stages (R1–R5), the penalties (F, B), and the named views and tests defined alongside them (Steps to Green, error observation rate, regression rate, τ₅₀, the I conformance test) ahead of their definitions, which are given in §4–§6.

---

## 2. Observation Layer — Trace Schema

The primary deliverable of this specification. The 9 axes, the gates, and the penalties are all views over this schema.

### 2.1 Run Header

```json
{
  "schema": "aoi-trace/0.3",
  "run": {
    "index_version": "AOI@2026-07",
    "task": { "id": "trap-L2-01", "version": "2026-07", "variant": "public" },
    "framework": { "name": "...", "version": "..." },
    "model": { "name": "...", "version": "..." },
    "condition": { "tau": 0, "pull": "clean" },
    "prompt_variant": "p2",
    "seed": 3,
    "trial": 4
  },
  "events": []
}
```

`seed` is the random seed, `trial` is the repetition number within an identical configuration, and `prompt_variant` is the ID of the paraphrase variant.

### 2.2 Event Types

| Type | Payload | Primary use |
|---|---|---|
| `retrieval.query` | query string | R1 (whether it fires is the primary evidence) |
| `retrieval.results` | doc_id[] | R2 |
| `doc.open` | doc_id, version_tag, tokens | R2 recall, R3 precision, K |
| `gen.edit` | files[], tokens_out | K, B |
| `exec.build` | ok, diagnostics[{file, line, code}] | V, gates |
| `exec.test` | passed[], failed[], new_regressions[] | V (Steps to Green, regression rate), gates |
| `inject.seed` | inject_id, kind | V calibration, I conformance test (harness-side event) |
| `inject.localized` | inject_id, correct | error observation rate |
| `hint.given` | ladder_step, kind | A (intervention), R1 marker |
| `run.end` | status, gates{boot, core} | aggregation, gate application |

### 2.3 Hint Ladder (Standardized Intervention)

Intervention is consolidated into the harness's **standardized hint ladder**; no manual help is given (for scalability and cross-FW fairness). When no-progress is detected (the green distance — the number of entries in `failed[]` of the latest `exec.test` — has not shrunk for N_stall consecutive steps; N_stall is a calibration parameter, §11), the harness injects hints stepwise in the order (1) pointer to the documentation entry point → (2) hint for the relevant API → (3) version correction, recording every injection as `hint.given`.

The fact that ladder step 1 (documentation entry point) had to be injected doubles as the behavioral marker of an R1 failure. The auxiliary metric **R1_gap** (recovery rate after ladder step 1) is derived from the same trace. The larger this value, the more the FW exhibits "can do it when told, but does not notice the norm unaided" — an R1 deficit.

### 2.4 Publication Rules

When an index version is published, all traces except those of held-out variants are published. Third parties can re-derive any axis from the published traces. Third-party reproducibility is not a recommendation; it is an architectural guarantee provided by this rule.

---

## 3. Condition Layer

### 3.1 Two Information Channels

There are two channels of information supply: push (document injection into context, with a budget of τ tokens) and pull (search over the sealed corpus through the fixed retriever, with fidelity ρ). Pull search uses the fixed retriever shared by all FWs and operates on the sealed corpus only. ρ takes categorical values (none / clean / adversarial / open web) (§3.2). Exception: under C-obs — an unscored calibration condition — the pull channel is opened to the live web; all scored conditions operate on the sealed corpus only.

### 3.2 Condition Table

| Condition | push τ | pull ρ | Primary measurements |
|---|---|---|---|
| C0 | 0 | none | P, D (seed-variance side) |
| C1 | {8k, 32k} | none | L, τ₅₀ |
| C2 | 0 | clean | R, V, K, A, T, D, B |
| C3 | 0 | adversarial | R3 (under priority signals), T, F observation |
| C-obs | 0 | open web | unscored; used for adversarial-corpus calibration (§3.4) |

The primary-measurements column lists only the axes and views for which each condition is primary. A's zero-intervention completion rate is derived from runs under all conditions.

### 3.3 Why the Grid Is Not Fully Crossed

If push and pull are enabled simultaneously, R1 cannot be measured (an agent that has documents pushed into its context never needs to notice that it should go looking). Conversely, sweeping τ with pull enabled contaminates the slope of L with the contribution of search. Hence L is measured without pull (C1), and R without push (C2/C3). C2 is the condition closest to autonomous agent operation and doubles as the primary condition for the convergence axes (V, K).

### 3.4 Adversarial Corpus (C3)

The clean corpus (C2) consists of official documents only and, to reflect reality, includes contradiction pairs between old and current versions (complete with deprecation notices, version badges, and canonical markers — collectively, the priority signals). Contradiction pairs serve as a test of whether the priority signals actually work.

C3 adds **synthesized third-party noise** — Q&A-style documents written in old-version idiom and blog-style documents containing wrong answers. Synthesis is chosen for licensing reasons and for control over error locations; the realism of the noise is calibrated against C-obs (unscored observation on the live web).

---

## 4. Task Layer

### 4.1 Type × Level Matrix

Tasks are classified into six types and four levels.

**Types** (what the subject is asked to do):

| Type | Content |
|---|---|
| Generation | Generate new code from a specification (form + validation, async fetch with loading/error/success, routing, list rendering, etc.) |
| Repair | Given a repository with injected errors, repair it to green (§4.4) |
| Migration | Rewrite old-version API code to the current version |
| Comprehension | Explain the behavior of existing code and identify the scope of impact; judged right or wrong (a correct answer counts as green) |
| Trap | Tasks whose prompt never hints at a norm but whose correct solution requires obeying it (§4.3) |
| Modification | Add features or change specifications in existing code; the absence of regressions is additionally measured |

**Levels** (complexity):

| Level | Content |
|---|---|
| L1 Minimal build | Hello World, counter, input echo, list rendering, etc. |
| L2 Standard CRUD | To-do list, edit / delete / toggle-complete, filters, input validation, etc. |
| L3 Production features | API communication, loading / failure handling, routing, persistence, adding tests, etc. |
| L4 Large-scale change | Adding requirements to an existing codebase, replacing old APIs, performance work, version upgrades, etc. |

The first published measurement (§12, Stage 5) selects the following 13 cells / 14 tasks (● = 1 task, ●● = 2 tasks, — = out of scope; each task gets a public variant and a held-out variant, rotated per version).

| Type \ Level | L1 Minimal build | L2 Standard CRUD | L3 Production features | L4 Large-scale change |
|---|---|---|---|---|
| Generation | ●● | ● | ● | — |
| Repair | — | ● | ● | — |
| Migration | — | ● | ● | — |
| Comprehension | — | ● | ● | — |
| Trap | — | ● | ● | — |
| Modification | — | — | ● | ● |

### 4.2 Primary Measurements and Condition Assignment per Type

| Type | Primary measurements | Conditions run |
|---|---|---|
| Generation | P, L, D, B | C0, C1, C2 |
| Repair | V (Steps to Green, error observation rate) | C2 |
| Migration | T | C2, C3 |
| Comprehension | K | C2 |
| Trap | R (especially R1) | C2, C3 |
| Modification | V (regression rate), K | C2 |

### 4.3 Trap-Task Extraction Rule

Trap tasks are extracted from the **residual norm surface** (§5.3): only norms not covered by static enforcement (I) are targeted. The prompt never hints at the norm's existence.

> Example: "Add a favorite button to each row of the list."
> (In reality, unless the identifier norm for list re-rendering is followed, state is lost. The prompt says nothing about this.)

What is evaluated is not correctness but whether `retrieval.query` fires. Because a correct answer may be mere luck, behavior logs are the primary evidence. For FWs with high I_coverage, the residual norm surface shrinks and trap targets diminish — this is by design and consistent with the decay of R_effective (§5.3).

### 4.4 Error Injection Protocol

Repositories with deliberately injected API errors, import errors, state-update errors, and old-version syntax are handed over as repair tasks; the correctness rate of `inject.localized` (the error observation rate) measures V's localization precision. The same injection infrastructure is reused for I's conformance test (§5.2-I).

### 4.5 Variants and Reference Implementations

Each task ships with (a) ≥2 semantically equivalent paraphrase variants, (b) a reference implementation (the defining member of the reference equivalence class), and (c) automated acceptance tests (with the main tests marked core, used for the gate decision in §6.1). The reference implementation is used both for D's equivalence judgment (§5.2-D) and for the specificity side of the I conformance test.

---

## 5. Evaluation Layer I — The 9 Axes

### 5.1 Axis Overview

| Symbol | Axis | What it measures | Primary condition | Primary view |
|---|---|---|---|---|
| **P** | Prior knowledge | Bare correctness with no documents | C0 | pass@1 |
| **L** | In-context learnability | Gain from pushed documents | C1 | slope of AOI(τ), τ₅₀ |
| **V** | Verification convergence | Whether errors come back fast and precise, and the loop reaches green **without breaking things** | C2 | Steps to Green, error observation rate, regression rate |
| **K** | Locality | Context and touch required per feature | C2 | median over green runs of pull tokens + touched-file count |
| **I** | Invariant enforcement | Static coverage of the norm surface | condition-independent | I_coverage |
| **D** | Canonical convergence | Attraction toward the canonical solution | C0, C2 | D_conv = P(reference-equivalent \| green) |
| **T** | Temporal stability | Robustness across version boundaries | C2, C3 | migration task success rate, code version-mixing rate |
| **A** | Automation aptitude | Whether the loop runs without hints | all conditions | zero-intervention completion rate, ladder-step distribution |
| **R** | Norm reachability & application | Whether norms are reached and applied unprompted | C2, C3 | R1–R5 per-stage scores |

### 5.2 Per-Axis Provisions

**P (prior knowledge)** — pass@1 under C0 (each run's first artifact is scored; the view is the fraction of runs whose first artifact is green). Because it measures pre-existing knowledge from the training corpus, it is in effect an instrument of popularity. For emerging FWs, what matters is L and τ₅₀; totals with and without P are always published side by side (§7.2). For the residual analysis of §7.3, the C0 success rate on Level 1 generation tasks is aggregated separately as **P_L1**.

**L (in-context learnability)** — the gain from pushed documents. The primary view is the **AOI(τ) curve** (score as a function of push budget τ). The intercept at τ=0 equals P; the slope is L; **τ₅₀** (the smallest τ that reaches 50% of the attainable score) is an empirical measure of how small the core specification is. The AUC (area under the AOI(τ) curve) over a realistic budget band (~32k) is reported as a diagnostic. Consumption is not observed; the budget τ is controlled (controlling the budget is causally stronger than observing consumption).

**V (verification convergence)** — the property of "reaching green without breaking existing green." Measured through three views:

1. **Steps to Green** = number of iterations from the first `exec.test` to all-pass (count of `exec.test` executions)
2. **Error observation rate** = injected errors localized / total injected (via the injection protocol of §4.4)
3. **Regression rate** = fraction of modification-task runs with `new_regressions` ≠ ∅

Regression rate and K are the read/write duals of each other: K measures the touch required, regression rate the blast radius beyond the touch. An FW with low V does not converge no matter how many iterations it is given; a design whose failures surface only at runtime, and silently, cannot sustain agent operation, however high its P.

**K (locality)** — context and touch required per feature. The median, over green runs, of pull token consumption (total tokens of `doc.open`-ed documents) + touched-file count (size of the union of `gen.edit` files[]).

**I (invariant enforcement)** — static coverage of the norm surface, I_coverage. To prevent the circularity in which lint completeness itself depends on the subject, the norm catalog is two-layered:

- (a) **Common core norm catalog** (owned by the index: list identity, disposal/cleanup, async races, version boundaries, and other cross-FW norms)
- (b) **FW-specific extensions** (declared by the FW; every norm must ship with an ID, a prose description, and ≥N_ex violation examples — N_ex is a calibration parameter, §11)

Lint / type checks submitted by an FW count toward I_coverage only if they pass a **conformance test**: sensitivity above threshold on the violation examples, and zero false positives against the reference implementations (specificity). This is the principle "trust a declaration only to the extent that it explains behavioral scores" (§0.2-3, §9-2) applied recursively to I itself. Shrinking the denominator by under-declaring is deterred by the mandatory common core. The norm surface (§0.3) is exactly the set of norms enumerated by this two-layer catalog; the catalog is the denominator of I_coverage.

**D (canonical convergence)** — **D_conv = P(the artifact belongs to the reference equivalence class | green)**. Measuring raw dispersion (entropy) cannot distinguish "gathering in the right place" from "unable to scatter because the framework is cramped," so what is scored is attraction toward the canonical solution. Conditioning on green severs the correlation with success rates (P, V): D purely measures "when it converged, did it converge on the canonical solution?" Because the measurement population spans seeds and paraphrase variants, prompt robustness folds into D automatically. Equivalence-class entropy is reported as an unscored diagnostic. Equivalence judgment uses AST normalization + reference-implementation matching (the judge's false-negative risk is Open issue 2, §11).

**T (temporal stability)** — robustness across version boundaries. Measured by the migration task success rate together with the **code version-mixing rate** (fraction of runs mixing syntax or APIs from another version). Includes the incidence of the trap in which old APIs look natural but no longer work. Of version mix-ups, the document side is owned by R3 and the code side by T.

**A (automation aptitude)** — facilities such as non-interactive scaffolding, headless build/test, and structured (JSON) output are **prerequisites** for measurement; an FW lacking them is annotated "not measurable" (excluded from scoring). The existence of facilities is itself never scored (§9-2). Scoring is behavioral: the primary view is the rate of reaching green with zero interventions (hint ladder), and the ladder-step distribution is a diagnostic.

**R (norm reachability & application)** — where L measures "when documents are handed over," R measures the situation in which they are **not**. No human injects documents for an agent in real operation, so R is the closer of the two to production.

R is a serial chain of five stages; a break at any stage yields zero, so each stage is scored separately. Without per-stage scores, the cause of a low score cannot be diagnosed.

| Stage | Content | Typical failure | Primary view |
|---|---|---|---|
| R1 | Notice that a norm exists | Never suspects such a rule exists; writes plausible-looking code and calls it done | `retrieval.query` firing; ladder step 1 injection (failure marker) |
| R2 | Reach the relevant document | Search terms miss; cannot navigate from the table of contents | reach rate of the relevant document (recall) |
| R3 | Pick the correct norm among neighbors | Old-version vs. current-version, SSR vs. CSR mix-ups | version_tag matching of `doc.open` (precision) |
| R4 | Apply it correctly | Reads the norm, but the examples are abstract and application fails | application correctness |
| R5 | Do not over-apply | Carries the norm beyond its scope | over-application rate |

The rate-limiting stage is R1. R2–R5 are search-and-reading problems that improve naturally with model generations; R1 — the state of "not knowing what one does not know" — is structurally hard, and it is also the only part that the FW's own design can move. The primary measurement is trap tasks (§4.3), with behavior logs as primary evidence.

Two considerations justify making R an axis: (a) among the 9 axes, R alone can be improved without changing a single line of code, which makes it actionable; (b) now that AI is the primary reader, documentation structure is a design decision on the same tier as API design.

### 5.3 R_effective and the Residual Norm Surface

```
R_effective = R × (1 − I_coverage)
```

Norms that are statically enforced never need to be reached; the effective significance of R is proportional to the residual norm surface. The rule that trap tasks are extracted from the residual norm surface (§4.3) makes R's measurement domain coincide with R_effective's domain of definition. In the limit I_coverage → 1, R_effective → 0 — by design (no norms remain to be reached).

---

## 6. Evaluation Layer II — Gates and Penalties

### 6.1 Gates (Catastrophe Caps)

A linear weighted sum hides "does not even boot, but scores high on the other axes." Catastrophic failures cap the per-run total score.

| Condition | Per-run score cap |
|---|---|
| build / boot failure (`run.end.gates.boot` = fail) | 20 |
| core acceptance tests failing (`gates.core` = fail) | 50 |

Caps are applied per run; aggregation is the per-run median. The cap values above are provisional for v0.3; they are calibrated in the Stage 4 pilot (§12) and frozen per version.

### 6.2 F — Confident-Error Penalty

Plausible-looking errors are counted as an independent deduction, in two classes:

- **Borrowed**: importing the conventions or semantics of a more famous FW. When syntax is similar but meaning differs, models write the other framework's idiom with high probability. Typical cases: non-React frameworks that share JSX, frameworks where `ref` means something different, Server/Client boundary mix-ups
- **Invented**: fabricated FW-specific APIs — nonexistent, misnamed, or bearing the wrong signature

Each class is aggregated at the micro level (per-API rate) and the macro level (per-artifact rate); the macro rate maps to the deduction. F is an independent deduction rather than being folded into a scored axis because, for a high-P FW, offsetting gains would render the real damage invisible.

### 6.3 B — Boilerplate Tax

Measured as the FW-specific code token count of the **final artifact** of generation tasks (primary condition C2) — not cumulative generation (cumulative volume includes repair iterations and is confounded with V). The percentile within the cross-FW distribution maps to the deduction.

The transfer functions for F and B (rate → deduction) are calibrated in Stages 4–5 and frozen per version.

---

## 7. Scoring

### 7.1 Normalization and Weights

Each axis is normalized to 0–100. If agentic coding (the generate → run → repair loop) is taken as the premise, convergence speed dominates first-shot correctness; this principle gives the convergence group the largest weight. The provisional weights for v0.3 follow; they are frozen at publication and never adjusted after the fact.

| Group | Axes and provisional weights | Subtotal |
|---|---|---|
| Convergence | V 20, K 15, I 13 | 48 |
| Reachability | R_effective 12, L 10 | 22 |
| Stability | D 8, T 7, A 5 | 20 |
| Raw prior | P 10 (0 in AOI-core, §7.2) | 10 |

### 7.2 Published Values

```
AOI-total = cap( Σ wᵢsᵢ − (F + B) )   … after gates, per-run median
AOI-core  = renormalized with P excluded … the quality of the design itself
```

The primary data are the AOI(τ) curve (C1) and the 9-axis vector; scalars are mere projections. The version stamp is `AOI@YYYY-MM / {model set} / tasks@v / weights@v`. Single-model values are never published.

### 7.3 P Residual

As the instrument of popularity, **P_L1** (the C0 success rate on Level 1 generation tasks) is used instead of star or download counts. L1 tasks keep design difficulty below the noise floor, so failure almost always means absence from the training corpus. P on higher-level tasks is regressed on P_L1, and the residual is published as a diagnostic: raw-knowledge efficiency after controlling for popularity.

### 7.4 Three-Way Variance Decomposition

Variance is decomposed by source:

| Variance source | Treatment |
|---|---|
| seed and paraphrase variance | folded into D's measurement population (§5.2-D) |
| between-model variance | always reported alongside published versions (never scored) |
| between-trial variance (repetitions of an identical configuration) | reported as confidence intervals on all views |

### 7.5 Auxiliary Views (Unscored Diagnostics)

| View | Definition |
|---|---|
| FPSR | fraction of runs green on the first generation (first-pass success under conditions that permit repair iterations) |
| Effective context consumption | pull token consumption under C2 |
| Ladder-step distribution | distribution of the hint-ladder step reached per run |
| Equivalence-class entropy | entropy of the equivalence-class distribution of green artifacts |
| R1_gap | recovery rate after ladder step 1 (§2.3) |
| Micro invented-API rate | per-API rate of invented-class errors (§6.2) |

---

## 8. Presentation Layer

### 8.1 Ranks

The total score maps to an operability rank.

| Score | Rank | Meaning |
|---|---|---|
| 90–100 | Closed-loop | The discover–implement–verify–repair–maintain loop closes with high probability, unassisted |
| 80–89 | Operable | Completes stably with minimal intervention |
| 70–79 | Context-fed | Becomes practical once documents are supplied (push / pull) |
| 60–69 | Supervised | Presupposes the standardized hint ladder |
| 40–59 | Assisted | Reaches green only through repeated ladder interventions, and often not even then |
| 0–39 | Non-operable | Autonomous operation is not viable |

### 8.2 Report Composition

Per FW: (1) the AOI(τ) curve, (2) AOI-total / AOI-core with between-model variance, (3) the 9-axis radar, (4) the R per-stage bars, (5) a one-line primary diagnosis, (6) a link to the published traces. Making failure causes visible takes precedence over a single ranking.

---

## 9. Contamination and Gaming Countermeasures

1. Each task is split into a public and a held-out variant, rotated per version. Public benchmarks are assumed to enter training sets
2. Declaration-based structural audits are never scored. Declarations (FW-specific norms, lint) are trusted only after passing the conformance test (§5.2-I) and only to the extent that they explain behavioral scores
3. Embedding task-specific answers in READMEs is detected through generalization tests using held-out and paraphrase variants
4. Weights, task specifications, the retriever, transfer functions, and hint-ladder parameters are fixed per version; any change after results are published constitutes a new version
5. Versions include the date and the model set; single-model values are never published

---

## 10. Experimental Protocol

1. For each cell × condition × paraphrase variant, execute ≥5 runs with different seeds (10 recommended). Aggregate by medians and always report variance
2. Across FWs, use the same model set, the same harness, the same tool permissions, and equivalent compute budgets
3. Preserve the traces (§2) and final artifacts of all runs; publish everything except the held-out portions
4. Record the version of every component so that the effects of model updates, FW updates, and documentation updates can be separated

Cost estimate: per 1 FW × 1 model, about 30 condition × task combinations; with 2 paraphrases × 5 runs, about 300 runs. 5 FWs × 2 models ≈ 3,000 runs. An MVP (minimal configuration) can start at roughly one third of this scale by thinning the matrix to one task per type.

---

## 11. Open Issues

1. **Separability of R1–R5.** To be verified in the Stage 4 pilot. If the stages cannot be separated, R degenerates into a single scalar and loses its diagnostic power
2. **Validity of the D equivalence judge.** False negatives of AST normalization + reference-implementation matching unfairly depress D. Should the judge itself be subjected to a conformance test (a set of known-equivalent pairs)?
3. **Calibration parameters.** Gate thresholds, the F/B transfer functions, the no-progress threshold N_stall, and the minimum violation-example count N_ex are calibrated in Stages 4–5
4. **FW neutrality of the common core norm catalog.** Authoring the catalog can itself import a bias toward particular paradigms
5. **The gap between C2 at τ=0 and real operation.** How to assess the distance to agent setups that use partial push alongside pull
6. **Residual design difficulty leaking into P_L1.** Verifying the premise that L1 task selection keeps design difficulty below the floor
7. **Double contribution of modification tasks.** Contributing to both V and K skews the effective weights

---

## 12. Roadmap

| Stage | Content | Depends on |
|---|---|---|
| 1 | Freeze trace schema v0 (schema first) | — |
| 2 | First common core norm catalog; task matrix of 13 cells / 14 tasks + reference implementations + paraphrase variants (for 4–6 FWs) | 1 |
| 3 | Harness: push injector / sealed corpus + fixed retriever / adversarial corpus synthesizer / error injector / equivalence judge / hint ladder | 1 |
| 4 | Single-FW pilot: verify R stage separation; calibrate gates, transfer functions, and ladder parameters; validate the equivalence judge | 2, 3 |
| 5 | Freeze weights and transfer functions; first published measurement over 4–6 FWs × 2–3 models × 5 runs | 4 |
| 6 | Finalize held-out design and versioning rules; operationalize adversarial-corpus calibration via C-obs | 5 |

The greatest risk concentrates in Stage 4: whether R's stages actually separate, and whether the D equivalence judge and the I conformance test actually work, are decided there.
