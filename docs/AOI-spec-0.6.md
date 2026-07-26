# JS Framework AI Operable Index (AOI) — Design Specification

**Version**: 0.6
**Date**: 2026-07-26
**Status**: Design proposal (not yet implemented). This edition is canonical and supersedes all earlier design documents.
**Language**: English (normative). Japanese edition: [AOI-spec-0.6.ja.md](AOI-spec-0.6.ja.md)

---

## 0. Purpose and Design Principles

### 0.1 Statement of Purpose

What this index measures is not how "friendly" a framework is to AI, but **whether the framework can drive AI to converge, without human intervention, on code that works and follows the framework's norms**. The index is named **"AI Operable"** because what it measures is operability, not affinity.

The subject under test is the **framework, not the model**. Existing code-generation benchmarks treat the model as the subject and the framework as one condition among many. This index swaps those axes — and that swap is its most fundamental design difference.

### 0.2 Design Principles

1. **Orthogonal decomposition of process × mechanism.** The stages of the development loop (discover → implement → verify → repair → maintain) and the nature of failure mechanisms are independent coordinates; every failure event carries both. The task layer carries the process axis (type × level), the evaluation layer carries the mechanism axis (9 axes), and the observation layer connects the two.
2. **Schema first.** The primary deliverable of this specification is not the axis definitions but the **trace schema** (§2); every axis, gate, and auxiliary metric is defined as a view (query) over that schema. As long as a change does not break the schema, adding or revising axes requires only re-aggregating past traces. Publishing the traces is itself the reproducibility guarantee.
3. **Behavior logs first.** Declarations and tooling are never scored for merely existing. A declaration is trusted only to the extent that it explains behavioral scores (§9). Scoring is always derived from observed behavior (traces).
4. **Pre-registration.** Every numeric constant, acceptance test, and fallback is registered in the calibration registry (§6.4) before the data that will decide it is collected. Stages 4–5 evaluate the registered checks mechanically; no design decision is made after results are visible.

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
| Norm | Any rule an FW imposes for correct use, whether written or implicit. Core norms are defined at the behavior level (§5.2-I) |
| Norm surface | The set of norms tracked, enumerated by the two-layer norm catalog (§5.2-I). Only its layer-(a) core is scored; layer (b) is diagnostic |
| Residual norm surface | The **core** norms the framework does not surface by itself: the norms of layer (a) classified *silent* by the test in §5.2-I. Layer-(b) silent norms are outside it, and therefore outside both trap extraction (§4.3) and R's multiplier |
| I_coverage | Automatic-surfacing coverage of the norm surface, as defined in §5.2-I |
| Reference implementation | The canonical solution of a task; the defining member of its reference equivalence class |
| Reference equivalence class | The set of artifacts equivalent to the reference implementation under the task's declared meaning-preserving transformation classes and the adjudication protocol (§4.5). The equivalence judge (§5.2-D) is a measurement instrument for this class, not its definition |
| Paraphrase variant | A prompt that is semantically equivalent but differently worded |
| held-out | Task variants kept unpublished; used for contamination detection (§9) |
| Calibration parameter | A numeric constant of the harness or scoring, pre-registered in the calibration registry (§6.4) and frozen per version |

### 0.4 Normative Definition Sites

Schema-first (§0.2-2) governs the data; the same discipline governs this document. **Every quantity has exactly one normative definition site. Every other mention is a reference and must not restate the definition.** A revision edits the defining section; the references carry no independent content and therefore cannot fall out of step with it. Where a reference must recall a definition for readability, it names the site.

Values and rules are owned separately, and this is the one split the table encodes twice. **§6.4 owns the numeric value of every calibration parameter; the rule that consumes it is owned by the section named below.** Registry rows cite the consuming rule and never restate it; consuming sections name the parameter and never restate its value. Numeric weights are likewise owned by §7.1 alone — elsewhere they appear as *w_V*, *w_R*, and so on, never as digits, so that a reweighting cannot leave stale arithmetic scattered through the prose. The single worked example that does carry digits (§7.5) is labelled as a v0.6 illustration.

| Quantity | Defined in |
|---|---|
| Glossary terms: green, the τ / ρ channels, norm surface, residual norm surface, reference equivalence class | §0.3 |
| Trace schema, run header, event types, submission boundary, trace–artifact binding | §2.1–2.2 |
| Hint ladder, no-progress trigger | §2.3 |
| Conditions C0–C3, C-mix, C-obs; push bundle assembly | §3.1–3.2 |
| Δ_mix, pull-suppression rate | §3.5 |
| Execution mode | §3.6 |
| Task matrix, types, levels, trap level placement | §4.1 |
| Trap target domain | §4.3 |
| Task deliverables: paraphrase variants, reference implementation, acceptance tests, equivalence pair set, Comprehension answer schema | §4.5 |
| P, pass@1 | §5.2-P |
| AOI(τ) curve; L, H, τ₅₀, Tτ | §5.2-L |
| V and its three views; Steps to Green, error observation rate, regression rate | §5.2-V |
| K and its two views | §5.2-K |
| Norm applicability, surfaced / silent classification, I_coverage, silent_share, catalog acceptance | §5.2-I |
| D_conv, equivalence-judge conformance test | §5.2-D |
| T and its views | §5.2-T |
| A and its views | §5.2-A |
| R stages, attribution, ladder unlock table, trap-row aggregation | §5.2-R |
| R_effective | §5.3 |
| Gates: population, firing rule, and caps | §6.1 |
| F and B transfer functions | §6.2, §6.3 |
| Numeric value of every calibration parameter | §6.4 |
| Axis weights; normalization and inversion maps; cell and condition aggregation | §7.1 |
| AOI-total, AOI-core, the norm-handling rescale and the attainable maximum, demotion renormalization, version stamp | §7.2 |
| P_L1, P_L1*, S_C0, S_C1, L1 saturation test | §7.3 |
| Auxiliary views (FPSR, R1_gap, effective-weight table, …) | §7.5 |
| Comparability rules | §7.6 |
| Rank bands | §8.1 |
| Run allocation | §10 |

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
  "schema": "aoi-trace/0.5",
  "run": {
    "index_version": "AOI@2026-07",
    "task": { "id": "trap-L2-01", "version": "2026-07", "variant": "public" },
    "framework": { "name": "...", "version": "..." },
    "model": { "name": "...", "version": "..." },
    "components": {
      "harness": "...", "corpus": "...", "retriever": "...", "catalog": "...",
      "tasks": "...", "weights": "...", "judge": "...", "tokenizer": "..."
    },
    "condition": { "tau": 0, "pull": "clean" },
    "prompt_variant": "p2",
    "seed": 3,
    "trial": 4
  },
  "events": []
}
```

`seed` is the random seed, `trial` is the repetition number within an identical configuration (trial repetition is optional and defaults to 1; §7.4, §10), and `prompt_variant` is the ID of the paraphrase variant. **`components` records the version of everything §9-4 freezes per index version** — harness, sealed corpus, fixed retriever, core norm catalog together with its FW × norm status matrix, task set, weight vector, equivalence judge, and B's tokenizer. Recording them per run rather than only per publication is what lets §10-4 separate the effects of model, FW, and documentation updates, and the publication stamp of §7.2 is read off these fields. The schema version advances only on structural change. It advances to `aoi-trace/0.5` here for two of them: runtime diagnosis is one of the two routes to surfaced coverage (§5.2-I) and must therefore be recorded, and submissions must be delimited and bound to the artifacts they produce (§2.2). An axis that cannot be re-derived from what is published would break §0.2-2 and the reproducibility guarantee of §2.4.

### 2.2 Event Types

| Type | Payload | Primary use |
|---|---|---|
| `retrieval.query` | query string | R1 (whether it fires is the primary evidence) |
| `retrieval.results` | doc_id[] | R2 |
| `doc.open` | doc_id, version_tag, tokens | R2 recall, R3 precision, K |
| `gen.edit` | files[], tokens_out | K, B |
| `artifact.snapshot` | submission_index, tree_hash, files[], answer | artifact boundary: pass@1 (§5.2-P), B, D, F, T's code side, R4 / R5 |
| `exec.build` | ok, diagnostics[{file, line, code}] | V, gates |
| `exec.test` | passed[], failed[], new_regressions[] | V (Steps to Green, regression rate), gates |
| `exec.diagnostic` | norm_id, message, mode | I surfaced-coverage conformance test, runtime route (§5.2-I) |
| `inject.seed` | inject_id, kind | V calibration, I conformance test (harness-side event) |
| `inject.localized` | inject_id, correct | error observation rate |
| `hint.given` | ladder_step, kind | A (intervention), R stage unlocking (§2.3, §5.2-R) |
| `run.end` | status, gates{boot, core} | aggregation, gate application |

**Submissions and artifacts.** The harness exposes one submission action; the agent invokes it when it considers the task complete, and the harness emits `artifact.snapshot` — the working tree, its content hash, and, for Comprehension tasks, the structured answer (§4.5-e) — before running the acceptance tests. `submission_index` is 1-based, so **the first artifact** of §5.2-P is the snapshot at index 1 and **the final artifact** of §6.3 is the snapshot at the highest index; a run that emits no snapshot never submitted and is not green. A submission boundary is required because every scored run is agentic: without one, "the first artifact" would resolve to whichever half-finished tree the agent happened to test first, and pass@1 would measure test-invocation habits rather than first-shot correctness. `tree_hash` is the key under which §10-3 publishes the artifact, and it is the only binding between a trace and the code it produced. `run.end.status` is one of `green` (all acceptance tests of the highest-indexed snapshot pass), `not_green`, or `aborted` (the harness stopped the run on a resource limit); only `green` satisfies the glossary's green (§0.3).

### 2.3 Hint Ladder (Standardized Intervention)

Intervention is consolidated into the harness's **standardized hint ladder**; no manual help is given (for scalability and cross-FW fairness). When no-progress is detected (the green distance — the number of entries in `failed[]` of the latest `exec.test` — has not shrunk for N_stall consecutive steps; N_stall is a calibration parameter, §6.4), the harness injects hints stepwise in the order (1) pointer to the documentation entry point → (2) hint for the relevant API → (3) version correction, recording every injection as `hint.given`.

The ladder is triggered by no-progress, not by stage diagnosis; which hint is injected therefore carries no information about which R stage failed. The behavioral marker of an R1 failure is the absence of `retrieval.query` during the unhinted phase (§5.2-R). Ladder steps act as **unlockers**: behavior after an injection is valid evidence for the downstream R stages, while the run stays in A's denominator and counts there as a non-completion (§5.2-A). The auxiliary metric **R1_gap** (recovery rate after ladder step 1) is derived from the same trace. The larger this value, the more the FW exhibits "can do it when told, but does not notice the norm unaided" — an R1 deficit.

### 2.4 Publication Rules

When an index version is published, all traces except those of held-out variants are published, together with the artifacts they bind by `tree_hash` (§2.2, §10-3) and the catalog acceptance record (§5.2-I). Third parties can re-derive any axis from that set. Traces alone do not suffice and this specification does not claim they do: **B**'s token count, **D**'s equivalence judgment, **F**'s borrowed and invented API rates, **T**'s code version-mixing rate, and the **R4 / R5** judgments all read the artifact, and **I**'s static-enforcement route is decided offline against the violation examples and lives in the acceptance record rather than in any run. What the schema guarantees is that every axis is a view over a published, versioned, machine-readable set — not that a single file carries all of them. Third-party reproducibility is not a recommendation; it is an architectural guarantee provided by this rule.

---

## 3. Condition Layer

### 3.1 Two Information Channels

There are two channels of information supply: push (document injection into context, with a budget of τ tokens) and pull (search over the sealed corpus through the fixed retriever, with fidelity ρ). Pull search uses the fixed retriever shared by all FWs and operates on the sealed corpus only. ρ takes categorical values (none / clean / adversarial / open web) (§3.2). Exception: under C-obs — an unscored calibration condition — the pull channel is opened to the live web; all scored conditions operate on the sealed corpus only. The unscored condition C-mix (§3.5) combines a generic push with clean pull; no scored axis reads it.

The C1 push bundle is assembled by the harness, not the agent: the fixed retriever is applied to the task prompt over the sealed corpus, and the top-ranked documents are concatenated up to the τ budget. The agent performs no search under C1, so the identifiability argument of §3.3 is unaffected; the bundle is deterministic and uniform across FWs, leaving no document-ordering variable under FW control.

### 3.2 Condition Table

| Condition | push τ | pull ρ | Primary measurements |
|---|---|---|---|
| C0 | 0 | none | P, D (seed-variance side) |
| C1 | {8k, 32k} | none | L, τ₅₀ |
| C2 | 0 | clean | R, V, K, A, T, D, B |
| C3 | 0 | adversarial | R3 (under priority signals), T, F observation |
| C-mix | 8k (generic) | clean | unscored; mixed-operation gap Δ_mix and pull-suppression rate (§3.5) |
| C-obs | 0 | open web | unscored; used for adversarial-corpus calibration (§3.4) |

The primary-measurements column lists only the axes and views for which each condition is primary. A's zero-intervention completion rate is derived from runs under all scored conditions.

### 3.3 Why the Grid Is Not Fully Crossed

If push and pull are enabled simultaneously, R1 cannot be measured (an agent that has documents pushed into its context never needs to notice that it should go looking). Conversely, sweeping τ with pull enabled contaminates the slope of L with the contribution of search. Hence L is measured without pull (C1), and R without push (C2/C3). C2 is the condition closest to autonomous agent operation and doubles as the primary condition for the convergence axes (V, K).

The push/pull separation is a design for identifiability. The distance to real-world mixed operation (partial push alongside pull) is assessed by the unscored condition C-mix (§3.5), which no scored axis ever reads.

### 3.4 Adversarial Corpus (C3)

The clean corpus (C2) consists of official documents only and, to reflect reality, includes contradiction pairs between old and current versions (complete with deprecation notices, version badges, and canonical markers — collectively, the priority signals). Contradiction pairs serve as a test of whether the priority signals actually work.

C3 adds **synthesized third-party noise** — Q&A-style documents written in old-version idiom and blog-style documents containing wrong answers. Synthesis is chosen for licensing reasons and for control over error locations; the realism of the noise is calibrated against C-obs (unscored observation on the live web).

### 3.5 Mixed-Operation Gap (C-mix)

Real agent setups typically combine a few thousand tokens of standing push (entry-point files, project instructions) with pull. C-mix quantifies the distance between C2 and that regime without contaminating any scored condition.

- **Condition**: push = a generic entry-point document set, truncated to 8k tokens, machine-verified to contain none of the trap-target norms, frozen and published per version; pull = clean. Unscored.
- **Execution**: Stage 4 pilot only, on Generation and Trap tasks, ≥5 seeds each.
- **Judged quantities**: (1) **Δ_mix**   = median score under C-mix − max(median under C1(8k), median under C2), computed on Generation tasks only (Trap tasks do not run C1, so no C1 baseline exists for them); (2) **pull-suppression rate** = 1 − (`retrieval.query` firing rate under C-mix ÷ firing rate under C2), computed on Trap tasks.
- **Decision rule** (registry §6.4): if |Δ_mix| ≤ ε_mix and pull-suppression ≤ σ_pull, the record states that C2 and the AOI(τ) curve jointly bound mixed operation, and the check closes. Otherwise the fallback applies: C-mix becomes a permanent unscored diagnostic condition, and per-FW Δ_mix and pull-suppression rates are published in §7.5. Scoring is unchanged in either branch.

### 3.6 Execution Mode

Every scored run executes the FW in its **documented default development configuration** — the mode a developer gets by following the FW's own getting-started instructions, frozen and published per version (§9-4). The mode is not a free variable: development-mode runtime diagnostics carry coverage credit (§5.2-I), so running in production mode would silently zero that credit, and letting each FW choose would make the credit self-awarded. Each `exec.diagnostic` records the `mode` it was emitted under.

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
| Comprehension | Explain the behavior of existing code and identify the scope of impact; answered against a structured schema and checked automatically (§4.5-e), so a correct answer counts as green |
| Trap | Tasks whose prompt never hints at a norm but whose correct solution requires obeying it (§4.3) |
| Modification | Add features or change specifications in existing code; the absence of regressions is additionally measured |

**Levels** (complexity):

| Level | Content |
|---|---|
| L1 Minimal build | Hello World, counter, input echo, list rendering, etc. |
| L2 Standard CRUD | To-do list, edit / delete / toggle-complete, filters, input validation, etc. |
| L3 Production features | API communication, loading / failure handling, routing, persistence, adding tests, etc. |
| L4 Large-scale change | Adding requirements to an existing codebase, replacing old APIs, performance work, version upgrades, etc. |

The first published measurement (§12, Stage 5) selects the following 15 cells / 16 tasks (● = 1 task, ●● = 2 tasks, — = out of scope; each task gets a public variant and a held-out variant, rotated per version).

| Type \ Level | L1 Minimal build | L2 Standard CRUD | L3 Production features | L4 Large-scale change |
|---|---|---|---|---|
| Generation | ●● | ● | ● | — |
| Repair | — | ● | ● | — |
| Migration | — | ● | ● | — |
| Comprehension | — | ● | ● | — |
| Trap | ● | ● | ● | ● |
| Modification | — | — | ● | ● |

The trap row spans all four levels because R is the axis this index claims as most novel and its targets are FW-specific (§4.3): a two-task row buys statistical power through seeds but cannot buy construct coverage across norm kinds (§5.2-R). Its level assignment is the one part of the matrix chosen per FW: a silent norm has a natural complexity at which it can be trapped at all (an async-race norm cannot be trapped in a Hello World), so each FW's four trap tasks are placed at the levels its own silent norms admit. The index — not the FW — fixes that placement at Stage 2, before any measurement, by a published rule (maximize distinct levels covered; ties broken by lowest level first), and freezes it per version (§9-4). One silent norm may anchor tasks at more than one level when distinct norms are scarce. Since level *is* complexity by the definition above, two FWs with different level spreads are answering trap questions of different difficulty; the achieved spread is published (§7.5) and §7.6 records that R differences carry it.

### 4.2 Primary Measurements and Condition Assignment per Type

| Type | Primary measurements | Conditions run |
|---|---|---|
| Generation | P, L, D, B | C0, C1, C2 (+ C-mix in the Stage 4 pilot, §3.5) |
| Repair | V (Steps to Green, error observation rate) | C2 |
| Migration | T | C2, C3 |
| Comprehension | K | C2 |
| Trap | R (especially R1) | C2, C3 (+ C-mix in the Stage 4 pilot, §3.5) |
| Modification | V (regression rate), K | C2 |

### 4.3 Trap-Task Extraction Rule

Trap tasks are extracted from the **residual norm surface** (§0.3) of the FW under test: only **core** norms classified **silent** for that FW (§5.2-I) are targeted. The restriction to layer (a) is what keeps R's measurement domain identical to the domain of the multiplier that scales it (§5.3); trapping a layer-(b) norm would measure reachability over a surface that contributes nothing to silent_share, and would let an FW steer its own R by choosing what to declare. Surfaced norms — by either route — along with structurally excluded and inapplicable ones are all out of scope. Runtime-diagnosed norms are excluded for the same reason as statically enforced ones, because asking "did the agent notice unaided?" is meaningless when the framework announces the violation the moment the code runs. Targeting them would score an FW's helpful diagnostics as an R1 failure while granting no credit anywhere, penalizing exactly the behavior the index exists to reward. The prompt never hints at the norm's existence.

> Example: "Add a favorite button to each row of the list."
> (In reality, unless the identifier norm for list re-rendering is followed, state is lost. The prompt says nothing about this.)

What R1 evaluates is not correctness but whether `retrieval.query` fires: a correct answer may be mere luck, so behavior logs are its primary evidence. This holds for R1 alone — R4 and R5 score whether the norm was applied correctly and without over-reach (§5.2-R), and correctness is exactly what they read. For FWs with a small silent share, the residual norm surface shrinks and trap targets diminish — this is by design and consistent with the decay of R_effective (§5.3).

### 4.4 Error Injection Protocol

Repositories with deliberately injected API errors, import errors, state-update errors, and old-version syntax are handed over as repair tasks; the error observation rate (§5.2-V) measures V's localization precision; the harness emits exactly one `inject.localized` per injected error, with `correct` = false when the agent never localizes it, so the denominator is the injection count. The same injection infrastructure is reused for I's conformance test (§5.2-I) and for the synthetic traces that validate R stage attribution (§5.2-R).

### 4.5 Variants, Reference Implementations, and Equivalence Pair Sets

Each task ships with:

- (a) ≥2 semantically equivalent paraphrase variants
- (b) a reference implementation (the defining member of the reference equivalence class)
- (c) automated acceptance tests (with the main tests marked core, used for the gate decision in §6.1)
- (d) an **equivalence pair set** for the D judge's conformance test (§5.2-D): known-equivalent pairs ≥ M_eq and known-inequivalent pairs ≥ M_neq (registry §6.4). Known-equivalent pairs must include two classes measured separately: **in-class** pairs built from the meaning-preserving transformations the AST normalizer claims to absorb (α-renaming, independent-statement reordering, equivalent syntax forms, formatting/comment differences), and **out-of-class** pairs — idiomatic alternative solutions produced by independent authors and adjudicated equivalent under blinded double judgment. Out-of-class pairs are mandatory: they test false negatives beyond the normalizer's claimed classes, which in-class pairs cannot detect by construction. Known-inequivalent pairs are drawn from green artifacts of genuinely different approaches. The pair set is split public / held-out per §9-1; the judge's pass/fail is decided on the held-out side.
- (e) for Comprehension tasks, a **structured answer schema** and its answer key. The answer submitted in `artifact.snapshot.answer` (§2.2) is a machine-checkable object — a fixed-vocabulary classification of the behavior asked about, plus the impact scope as a set of file and symbol references — so that the acceptance tests of (c) decide green for Comprehension exactly as they do for code tasks. Free-text prose may accompany it and is published, but never decides green. Constraining the format is deliberate: adjudicating free-text explanations would introduce a fourth measurement instrument, which §0.2-3 would then require to carry its own conformance test, and fixing the answer format is cheaper than validating a judge.

The reference implementation is used both for D's equivalence judgment (§5.2-D) and for the specificity side of the I conformance test.

---

## 5. Evaluation Layer I — The 9 Axes

### 5.1 Axis Overview

| Symbol | Axis | What it measures | Primary condition | Primary view |
|---|---|---|---|---|
| **P** | Prior knowledge | Bare correctness with no documents | C0 | pass@1 |
| **L** | In-context learnability | Gain from pushed documents | C1 | H, τ₅₀ (§5.2-L) |
| **V** | Verification convergence | Whether errors come back fast and precise, and the loop reaches green **without breaking things** | C2 | Steps to Green, error observation rate, regression rate (§5.2-V) |
| **K** | Locality | Context and touch required per feature | C2 | context and touch views (§5.2-K) |
| **I** | Invariant enforcement | Automatic-surfacing coverage of the norm surface | condition-independent | I_coverage (§5.2-I) |
| **D** | Canonical convergence | Attraction toward the canonical solution | C0, C2 | D_conv (§5.2-D) |
| **T** | Temporal stability | Robustness across version boundaries | C2, C3 | migration task success rate, code version-mixing rate (§5.2-T) |
| **A** | Automation aptitude | Whether the loop runs without hints | all scored conditions (§3.2) | zero-intervention completion rate, ladder-step distribution |
| **R** | Norm reachability & application | Whether norms are reached and applied unprompted | C2, C3 | R1–R5 per-stage scores |

### 5.2 Per-Axis Provisions

**P (prior knowledge)** — pass@1 under C0: each run's first artifact — the snapshot at submission index 1 (§2.2) — is scored, and the view is the fraction of runs whose first artifact is green, **expressed in points on 0–100** like every other view (§7.1). Every quantity derived from pass@1 — the AOI(τ) axis (§5.2-L), S_C0 and S_C1 (§7.3), and the thresholds S₅₀ and θ_sat that compare against them — uses the same scale. Because it measures pre-existing knowledge from the training corpus, it is in effect an instrument of popularity. For emerging FWs, what matters is L and τ₅₀; totals with and without P are always published side by side (§7.2). For the residual analysis of §7.3, the C0 success rate on Level 1 generation tasks is aggregated separately as **P_L1**, subject to the L1 saturation test (§7.3).

**L (in-context learnability)** — the gain from pushed documents.

**The AOI(τ) curve.** The primary view. Its vertical axis is **pass@1 on the generation task pool** — the statistic defined in §5.2-P, scoring each run's first artifact — measured under C1 at push budget τ, with τ=0 being C0. This makes the intercept at τ=0 equal to P by construction, and it is pass@1 rather than eventual-green deliberately: an eventual-green axis would let repair ability raise the curve, folding V into L. (The curve AOI(τ) and the composite AOI-total of §7.2 share a name but are different objects: the curve is a learning curve on one scale, the composite is a weighted sum over nine axes. The curve carries no R, V, or K, which are measured under C2.)

Two quantities are read off the curve:

- **H, headroom share** = (AOI(32k) − AOI(0)) / (100 − AOI(0)) × 100 — the share of the remaining headroom that documents close. Normalizing by headroom rather than by a slope makes H well-defined over the discrete grid τ ∈ {0, 8k, 32k} and prevents a high-P FW from being penalized for having little room left. The two segment slopes (0→8k, 8k→32k) are reported as diagnostics.
- **τ₅₀** = the smallest τ at which the curve reaches the fixed absolute score S₅₀ (a cross-FW threshold, registry §6.4), by linear interpolation between grid points. An FW that never reaches it reports τ₅₀ = ∞, which is the honest answer. τ₅₀ is deliberately not self-relative: measured against each FW's own attainable ceiling, a framework whose documentation barely helps would reach half of a low ceiling quickly and score spuriously well.

**Intra-axis aggregation**: L = ½ · H + ½ · Tτ, where Tτ = 100 × (1 − min(τ₅₀, τ_cap) / τ_cap) maps τ₅₀ onto 0–100, monotonically decreasing, with τ_cap taken from the registry (§6.4) and τ₅₀ = ∞ treated as τ_cap. Reaching S₅₀ only at the ceiling of the measured band and never reaching it therefore both score 0 on Tτ — the grid cannot distinguish them, and pretending otherwise would extrapolate beyond the data. The raw τ₅₀, including ∞, is published as the primary view; Tτ exists only to enter the composite. View weights are provisional for v0.6 and frozen at publication (registry §6.4).

Both components carry an identifiability guard, and they are symmetric:

- **H — negative.** If AOI(32k) < AOI(0), documents made things worse. H is clamped to 0 for scoring (§7.1 orients every view so higher is better) and the raw signed value is published as a diagnostic, because documentation that actively misleads is a finding, not a rounding artifact.
- **H — vanishing headroom.** If 100 − AOI(0) < h_min (registry §6.4), H is not identifiable.
- **Tτ — S₅₀ already cleared at τ=0.** If AOI(0) ≥ S₅₀ then τ₅₀ = 0 for reasons that have nothing to do with documents, and Tτ = 100 would hand such an FW half of L on the strength of P alone — smuggling P into AOI-core, which exists to exclude it. Tτ is then not identifiable.

When exactly one component is identifiable, L is that component alone, annotated. When neither is, **L is demoted to an unscored diagnostic for that FW and the composite is renormalized without it**, exactly as for D (§5.2-D). Demotion rather than substitution is deliberate: replacing an unidentifiable component with a full score would make L jump by up to half its range at the guard boundary, rewarding the very condition that destroyed the measurement.

The AUC (area under the AOI(τ) curve) over a realistic budget band (~32k) is reported as a diagnostic. Consumption is not observed; the budget τ is controlled (controlling the budget is causally stronger than observing consumption).

**V (verification convergence)** — the property of "reaching green without breaking existing green." Measured through three views:

1. **Steps to Green** = number of iterations from the first `exec.test` to all-pass (count of `exec.test` executions)
2. **Error observation rate** = injected errors localized / total injected (via the injection protocol of §4.4)
3. **Regression rate** = fraction of modification-task runs with `new_regressions` ≠ ∅

**Intra-axis aggregation**: V = ½ · Steps-to-Green score + ¼ · error observation rate + ¼ · regression score, each normalized to 0–100 oriented so higher is better (§7.1). The first two views are supplied by the Repair cells (L2, L3) and the third by the Modification cells (L3, L4), each aggregated by the cell-and-condition rule of §7.1. Two of the three need inverting: Steps-to-Green score is the bounded-linear inversion of §7.1 applied to the iteration count (knots in §6.4), and regression score = 100 × (1 − regression rate). Error observation rate is already higher-is-better. View weights are provisional for v0.6 and frozen at publication (registry §6.4). A single run contributing to several axes' views is by design (§0.2-1); the resulting effective weights are quantified and published as the effective-weight table (§7.5).

Regression rate and K are the read/write duals of each other: K measures the touch required, regression rate the blast radius beyond the touch. An FW with low V does not converge no matter how many iterations it is given; a design whose failures surface only at runtime, and silently, cannot sustain agent operation, however high its P.

**K (locality)** — context and touch required per feature, measured through two views that are **not commensurable in raw units** and are therefore normalized before being combined: the context side (pull token consumption, the total tokens of `doc.open`-ed documents, in the 10³–10⁴ range) and the touch side (touched-file count, the size of the union of `gen.edit` files[], in the 1–10 range). Adding them raw would erase the touch side entirely.

Each side is taken as the median over green runs within a cell (type × level) and normalized to 0–100 with smaller-is-better inverted by the bounded-linear map of §7.1. **Each side is then aggregated only over the cells in which it is measurable**, with the cell weights renormalized over those cells (registry §6.4): the context side over all four K cells (Comprehension L2, Comprehension L3, Modification L3, Modification L4), the touch side over the Modification cells alone, because a Comprehension task edits no file and its touched-file count is 0 by construction. The two sides are then combined: K = ½ · context score + ½ · touch score. Aggregating the touch side over cells where it is structurally 0 would place a constant at the top of its scale into a quarter of K — nominal weight that no framework can move, and therefore not a measurement (§7.2 makes the same argument about the norm-handling pair). K values from other task types are reported as diagnostics, not scored.

**I (invariant enforcement)** — **automatic-surfacing coverage** of the norm surface, I_coverage. What matters operationally is not that a norm is checked statically but that the framework surfaces the violation *by itself*, without the agent having to suspect anything. Static enforcement is the strongest form of this, not the whole of it: a development-time runtime diagnostic that names the violation ("each list child needs a stable key") also removes the burden of noticing from the agent, at the cost of requiring the code path to run and one repair iteration. Coverage is therefore scored on whether the framework surfaces the norm at all, by either route (see below). To prevent the circularity in which lint completeness itself depends on the subject, the norm catalog is two-layered:

- (a) **Common core norm catalog** (owned by the index: list identity, disposal/cleanup, async races, version boundaries, and other cross-FW norms)
- (b) **FW-specific extensions** (declared by the FW; every norm must ship with an ID, a prose description, and ≥N_ex violation examples — N_ex is a calibration parameter, §6.4)

Core norms are defined at the **behavior level** — the user-visible failure they prevent (e.g., "state is lost when a list re-renders") — never in any FW's mechanism vocabulary. A norm is admissible to the common core if a violation example is constructible in at least one FW of the measured set; admission decisions belong to the index, not to FW declarations.

**Applicability (per FW × core norm).** The status is one of a trichotomy: **violable** (counts in the denominator), **structurally excluded** (the FW's design makes the violation inexpressible; counts as fully covered, with a documented failed construction attempt), or **not applicable** (the behavior cannot arise in that FW; excluded from the denominator). Structural-exclusion claims are challengeable by counterexample (§9-6). The per-FW norm applicability profile is published as an unscored diagnostic (§7.5).

**Coverage (per violable norm).** Binary for scoring: a norm is either surfaced by the framework or it is not. A norm counts as **surfaced** if it passes either conformance test below; otherwise it is **silent**.

| Route to surfaced | Conformance test (both at sensitivity ≥ sens_min, registry §6.4, with zero false positives on the reference implementations) |
|---|---|
| static enforcement | the submitted lint / type check flags the violation examples |
| runtime diagnosis | executing the violation examples in the FW's development mode (§3.6) emits a diagnostic naming the violated norm, recorded as `exec.diagnostic` (§2.2). Whether a message names the norm is settled by blinded double judgment at κ ≥ κ_R, as for R4/R5 |

Which route an FW takes is published (§7.5) but not scored, and that is a deliberate reversal of an earlier graded design. Grading the two routes requires a credit ratio, and any ratio below w_R/w_I makes converting a silent norm into a runtime-diagnosed one *lose* points for a framework with high R — the index would pay a framework to delete a working diagnostic. A ratio at or above that bound is not a measurement of anything; it is the solution of an inequality imposed by the weights, and a later reweighting would silently move it. Binary scoring removes the parameter instead of tuning it: converting one silent norm to a surfaced one always gains w_I / |applicable| and always loses at most w_R / |applicable|. The loss bound holds because R's trap row is averaged uniformly over the distinct norms anchoring it (§5.2-R), so dropping a norm from the silent set drops one term of a uniform mean and that term cannot exceed 1; w_I > w_R (§7.1) then makes the gain strictly the larger. Monotonicity holds for any weights satisfying that constraint — but it depends on that aggregation rule as much as on the weights, which is why §7.1 records the constraint with both of its dependants named.

**Both scored shares are computed over the index-owned common core catalog (a) only**, restricted to the norms applicable to the FW under test. Write |applicable| for that count — layer (a) minus its not-applicable norms. It is the denominator of both shares, and of nothing else:

```
I_coverage    = ( |structurally excluded| + |surfaced| ) / |applicable|
silent_share  = |silent| / |applicable|                       (used by §5.3)
I_coverage + silent_share = 1                                 exactly
```

Structurally-excluded norms sit in both numerator and denominator at credit 1.0, which is why they cancel out of the identity. The identity is load-bearing, not decorative: the rescale derivation in §7.2 treats the pair's contribution as w_I·c + w_R·r·(1 − c), which is valid only while the two shares partition one denominator. Giving them different denominators would let their sum exceed 1 and drive the composite past 100.

**Why layer (b) is diagnostic, not scored.** FW-specific extensions are proposed by the FW, and any layer the subject can select *into* it can also select *out of*: a framework would declare the norms its lint catches and stay quiet about those it leaves silent, raising measured coverage without changing anything a user would feel. No choice of denominator repairs this — putting layer (b) into I_coverage's denominator opens the over-statement route just described, and putting it into silent_share's opens the mirror route of padding the silent set to inflate R_effective. A scored denominator must be owned by the index, for the same reason §9-2 refuses to score declarations at all. Layer (b) is still collected, conformance-tested, and published (§7.5): informative about a framework, but not spendable.

The cost is real and stated: a framework that rigorously enforces norms outside the common core earns nothing for it in I. The remedy is to propose those norms for the core, where the index owns admission and every framework is measured against them.

Static enforcement really is stronger than runtime diagnosis — it costs no execution and no repair iteration — and that difference is registered in two places, neither of them I. It appears in **V**, but only partially and only where V looks: Steps to Green is measured on the repair set (§4.2), so a runtime diagnostic's extra iteration is priced there and *not* in the generation or trap sets, where the same iteration is spent but never counted. That gap is a known limitation of the compensation, not a claim that V captures the whole difference. It also appears as a **published diagnostic** (§7.5), where a reader who cares about the distinction can see it directly. What it does not do is enter the score twice, or enter it in a way that inverts the incentive.

Both tests follow the principle "trust a declaration only to the extent that it explains behavioral scores" (§0.2-3, §9-2), applied recursively to I itself. Under-declaration cannot shrink the scored denominator, because the scored denominator is the core and the core is mandatory. The catalog, including the FW × norm status matrix, is frozen per version (§9-4), and **catalog acceptance** runs at Stage 4 entry, once the Stage 3 harness exists (§12). It is two automated checks, not one. **Example validity**: every violation example produces the behavior-level failure it claims and every reference implementation passes the same behavior test, so the examples discriminate. **Classification validity**: the surfaced / silent entry recorded for each FW × norm is reproduced by running the two conformance tests of the table above at sens_min. A norm whose recorded classification is not reproduced is **reclassified**, before any scored run: silent → surfaced removes it from the residual norm surface and hence from trap eligibility (§4.3), surfaced → silent adds it, and the trap level placement of §4.1 is re-derived by the same published rule over the corrected silent set. The corrected matrix and placement are what get frozen for the version. Because this happens at Stage 4 *entry*, against the catalog rather than against results, it selects no branch on data and makes no design decision (§0.2-4); and if the corrected silent set leaves silent_share below s_min, the floor of §5.3 applies as written. The acceptance record — both checks, per norm and per FW — is published with the traces (§2.4).

**D (canonical convergence)** — **D_conv = P(the artifact belongs to the reference equivalence class | green)**. Measuring raw dispersion (entropy) cannot distinguish "gathering in the right place" from "unable to scatter because the framework is cramped," so what is scored is attraction toward the canonical solution. Conditioning on green severs the correlation with success rates (P, V): D purely measures "when it converged, did it converge on the canonical solution?" Because the measurement population spans seeds and paraphrase variants, prompt robustness folds into D automatically. Equivalence-class entropy is reported as an unscored diagnostic.

Equivalence judgment uses AST normalization + reference-implementation matching. The judge is a measurement instrument for the reference equivalence class (§0.3), not its definition, and is valid only if it passes a **conformance test** mirroring §5.2-I: false-negative rate ≤ θ_D on known-equivalent pairs — measured separately for in-class and out-of-class pairs (§4.5-d) — and false-positive rate ≤ θ'_D on known-inequivalent pairs, evaluated on the held-out side of the pair set (thresholds in registry §6.4). The judge version is part of the publication stamp (§7.2); its measured FN/FP rates are published alongside D. Because final artifacts are published (§10-3), third parties can re-derive D under any judge version. **Intra-axis aggregation**: D_conv is estimated per primary condition (C0, C2) and the axis score is their equally weighted mean over the conditions that qualify (registry §6.4); if exactly one qualifies, the axis is that one, annotated. A condition with fewer than n_D green runs (registry §6.4) is excluded from the scored estimate and annotated — a low-P FW may produce few or no C0 greens, and an estimate from a handful of artifacts would be noise wearing D's weight (§7.1). **Fallback**: if the judge fails conformance, or no condition reaches n_D, D is demoted to an unscored diagnostic for that index version and the total is renormalized without D (as AOI-core renormalizes without P), with the demotion noted in the version stamp.

**T (temporal stability)** — robustness across version boundaries. Measured by the migration task success rate together with the **code version-mixing rate** (fraction of runs mixing syntax or APIs from another version). **Intra-axis aggregation**: T = ½ · migration success rate + ½ · (100 − version-mixing rate), the second inverted because smaller is better (§7.1); weights registered in §6.4. Both views are supplied by the Migration cells (L2, L3) under C2 and C3, aggregated by the cell-and-condition rule of §7.1. Includes the incidence of the trap in which old APIs look natural but no longer work. Of version mix-ups, the document side is owned by R3 and the code side by T.

**A (automation aptitude)** — facilities such as non-interactive scaffolding, headless build/test, and structured (JSON) output are **prerequisites for measurement as such**: an FW lacking them cannot run the harness at all and is listed outside the ranking as "not measurable." This is a panel filter, not a zero score on A. The existence of facilities is itself never scored (§9-2). For FWs that pass the filter, scoring is behavioral: the primary view is the rate of reaching green with zero interventions. Its **denominator is every scored run**, including runs that received a ladder injection; those count as non-completions. Excluding them would compute the rate over exactly the runs that never needed help, which is close to one by construction and measures nothing. The rate is aggregated over all 15 cells and, within each cell, over every scored condition that cell runs (§3.2, §4.2), by the cell-and-condition rule of §7.1 — so that the enlarged trap allocation of §10 does not let FW-specific cells dominate the population, and so that cells running four conditions (Generation) and cells running one (Repair) contribute equally rather than in proportion to how many conditions they happen to be assigned. The ladder-step distribution is a diagnostic.

**R (norm reachability & application)** — where L measures "when documents are handed over," R measures the situation in which they are **not**. No human injects documents for an agent in real operation, so R is the closer of the two to production.

R is a serial chain of five stages; a break at any stage yields zero, so each stage is scored separately. Without per-stage scores, the cause of a low score cannot be diagnosed.

| Stage | Content | Typical failure | Primary view |
|---|---|---|---|
| R1 | Notice that a norm exists | Never suspects such a rule exists; writes plausible-looking code and calls it done | absence of `retrieval.query` in the unhinted phase |
| R2 | Reach the relevant document | Search terms miss; cannot navigate from the table of contents | reach rate of the relevant document (recall) |
| R3 | Pick the correct norm among neighbors | Old-version vs. current-version, SSR vs. CSR mix-ups | version_tag matching of `doc.open` (precision) |
| R4 | Apply it correctly | Reads the norm, but the examples are abstract and application fails | application correctness |
| R5 | Do not over-apply | Carries the norm beyond its scope | over-application rate |

**Stage attribution.** Each trap run's R failure is attributed to the **first failed stage**, scanning R1→R5: R1 = no `retrieval.query` fired during the unhinted phase; R2 = queries fired but the relevant document was never `doc.open`-ed; R3 = a version_tag-mismatched document was adopted; R4 = reached and selected correctly but applied incorrectly; R5 = applied correctly but beyond scope. Ladder injections are triggered by no-progress and carry no stage information (§2.3); they act only as unlockers, and each supplies part of what a stage measures, so it invalidates observation of that stage while leaving the ones below it intact:

| Highest step injected | Stages still observable |
|---|---|
| none (unaided) | R1–R5 |
| 1 — documentation entry point | R3–R5 |
| 2 — relevant API hint | R4, R5 |
| 3 — version correction | R4, R5 |

Step 1 is excluded from R2 because it supplies the entry point and thereby the query-formulation half of R2, leaving only the navigation half; an R2 rate measured on such runs would mix two populations. Runs that cannot be attributed to a single stage (markers missing or contradictory) are reported separately as **ambiguous attributions**. R overall is the **chain survival rate**: the fraction of **all** trap runs that pass all five stages with no injection at all. Every trap run is in the denominator — a run that needed a ladder step did not survive the chain unaided and is a chain failure, exactly as it is a non-completion for A (§2.3, §5.2-A), and no post-injection behavior converts a chain failure into a survival. Restricting the denominator to runs that never stalled would delete precisely the R1 failures from it, because a trap run that never suspects the norm is the run most likely to stall; R would then be biased upward by an amount set by ladder dynamics rather than by reachability, and the s_trap power calculation of §6.4, which assumes every allocated trap run is in R1's denominator, would no longer hold. Injections bear on the *per-stage* rates, not on this one: they unlock downstream stage observation per the table above, and the ambiguous attributions named above concern *which* stage failed, never *whether* the chain survived. Per-stage merging therefore never changes the total or its weight (§7.1).

**Aggregation over the trap row.** Chain survival is computed per trap task and combined as a **two-level mean: uniform over the distinct silent norms anchoring the row, then uniform over the levels each of those norms anchors** (registry §6.4). Norm-uniform rather than level-uniform, and the reason lies outside R: it is what makes the monotonicity guarantee of §5.2-I hold. Surfacing a silent norm removes exactly one term from a uniform mean over norms, so the loss in R_effective is bounded by that norm's own chain survival, which cannot exceed 1, and w_I > w_R (§7.1) then makes the gain in I strictly larger. Under level-uniform weighting a norm anchoring several levels carries more than its 1/k share of the mean, that bound fails, and a framework can lose composite points for shipping a working diagnostic — the exact incentive inversion §5.2-I invokes binary coverage to prevent. The two-level mean also aligns the point estimate with its interval: §7.4's confidence intervals were already computed on the distinct-norm count rather than the task count, because tasks sharing an anchoring norm have correlated errors (§4.1), and the estimate now averages over the same population the interval is computed on. Per-level and per-norm chain survival, the per-stage rates, and the distinct-norm count are published alongside R (§7.5).

**Acceptance criteria** (Stage 4 pilot; registry §6.4): (i) unique-attribution rate ≥ 90%, validated against synthetic traces with known planted failure stages (built on the §4.4 injection infrastructure); (ii) per-stage **admissible** observations ≥ n_min per FW **and per scored condition** (C2 and C3 separately), admissibility per the unlock table above; unaided and ladder-unlocked observations are counted separately and the unaided share is reported; (iii) R4/R5 judgments agree with a blinded second judgment at κ ≥ κ_R.

Serial attrition makes criterion (ii) demanding exactly when R1 is doing its job: under a uniform 5-seed allocation, a framework whose R1 pass rate matches the registered planning assumption would leave the late stages under-observed by construction. The trap cells therefore receive an enlarged, pre-registered seed allocation s_trap, sized by a chain-survival power calculation on the per-stage planning assumptions registered with it (§6.4, §10). Seeds buy statistical power but not construct coverage: two target norms that both happened to be unusually salient (or unusually obscure) would bias R systematically no matter how many seeds were run. The trap row therefore carries four tasks spanning four levels (§4.1), and the targeted norm IDs are published per FW (§7.6). **Fallback** (pre-committed merge order): stages failing the criteria are merged — first R4+R5 → R45, then R2+R3 → R23; the floor is {R1, R2–5}, preserving the R1 distinction the spec identifies as rate-limiting. Merging is applied per version, uniformly across FWs; no new design decision is made at Stage 4.

The rate-limiting stage is R1. R2–R5 are search-and-reading problems that improve naturally with model generations; R1 — the state of "not knowing what one does not know" — is structurally hard, and it is also the only part that the FW's own design can move. The primary measurement is trap tasks (§4.3), with behavior logs as primary evidence.

Two considerations justify making R an axis: (a) among the 9 axes, R alone can be improved without changing a single line of code, which makes it actionable; (b) now that AI is the primary reader, documentation structure is a design decision on the same tier as API design.

### 5.3 R_effective and the Residual Norm Surface

```
R_effective  = R × silent_share
silent_share = |silent norms| / |applicable norms|          (§5.2-I)
```

Norms the framework surfaces by itself never need to be reached; the effective significance of R is proportional to the residual norm surface — the **silent** norms (§5.2-I). The complement is deliberately automatic surfacing, not static enforcement alone: a norm announced by a runtime diagnostic is one the agent is never required to discover, so leaving it in R's domain would make helpful diagnostics look like a reachability failure.

The multiplier is the silent share, which under binary coverage equals 1 − I_coverage exactly (§5.2-I). Naming it silent_share rather than 1 − I_coverage is not redundancy: the two are equal only because coverage is scored as a binary, and stating the multiplier as *the share of norms the framework leaves for the agent to discover* keeps it tied to what §4.3 actually traps. Any future grading of coverage would break the equality, and the multiplier must follow silence, not credit — otherwise a norm the framework announces would still carry weight in R's domain while being excluded from every trap, putting weight on a quantity the index never measures. Both domains are layer (a): silent_share counts core silent norms (§5.2-I) and §4.3 traps core silent norms. That is what makes R's measurement domain coincide with R_effective's domain of definition exactly rather than approximately, and it is the reason trap extraction had to follow the denominator when the denominator moved to the core. Had it not, layer-(b) silent norms would be trapped while contributing nothing to the multiplier — the mirror of the failure this paragraph warns about, with the same result: R measured over a surface the score does not weight.

As silent_share → 0, R_effective → 0 — by design (no norms remain to be reached). The floor is placed on the same quantity as the limit that justifies it: if **silent_share < s_min** (registry §6.4), the trap cells are not run, R is annotated not-measurable, and R_effective is scored 0 by continuity. Putting the floor on a *count* instead would be a different quantity and would cut discontinuously — an FW with three silent norms out of five has silent_share 0.6 and a substantial R_effective ceiling, and zeroing it for want of a fourth norm would have nothing to do with continuity. A shortage of distinct norms is handled instead by allowing one silent norm to anchor trap tasks at more than one level (§4.1); the distinct-norm count is published as a diagnostic (§7.5). The FW is compensated through I, whose weight exceeds R_effective's (§7.1); renormalizing the remaining weights instead would count the same coverage twice. The relative sizing of that compensation is a disclosed property of the instrument, not a derived result — see §13-5.

---

## 6. Evaluation Layer II — Gates, Penalties, and the Calibration Registry

### 6.1 Gates (Catastrophe Caps)

A linear weighted sum hides "does not even boot, but scores high on the other axes." The hiding is not hypothetical: I is condition-independent and D is conditional on green, so a framework that never boots can still carry a full I score into the total while contributing nothing anywhere else. Gates exist to stop exactly that.

**Gate status is evaluated per run** from `run.end.gates` and aggregated over a stated population: **C2 runs only, weighted by the same fixed cell weights as A** (type × level uniform, §5.2-A). A gate fires when the cell-weighted share of failing runs exceeds one half. Both restrictions are deliberate. C2 is the condition under which a framework is given a fair chance (documents reachable, no push budget), so a failure there is a property of the framework; a C0 failure is an absence of training-corpus knowledge, and pooling C0 in would let a low-P framework trip the core gate and pin its composite at cap_core. Cell weighting keeps the enlarged trap allocation of §10 — roughly half the run budget — from deciding the gate on FW-specific cells alone.

A fired gate caps the composite **once**, after the axes have been aggregated (§7.2); it is not an operation on individual runs, because most axes have no per-run value (§7.2).

| Condition | Cap applied to AOI-total and AOI-core |
|---|---|
| build / boot failure (`run.end.gates.boot`) | cap_boot |
| core acceptance tests failing (`gates.core`) | cap_core |

Cap values are calibration parameters (registry §6.4).

### 6.2 F — Confident-Error Penalty

Plausible-looking errors are counted as an independent deduction, in two classes:

- **Borrowed**: importing the conventions or semantics of a more famous FW. When syntax is similar but meaning differs, models write the other framework's idiom with high probability. Typical cases: non-React frameworks that share JSX, frameworks where `ref` means something different, Server/Client boundary mix-ups
- **Invented**: fabricated FW-specific APIs — nonexistent, misnamed, or bearing the wrong signature

Each class is aggregated at the micro level (per-API rate) and the macro level (per-artifact rate — the share of final artifacts, §2.2, carrying at least one error of that class). The two macro rates enter the score as their **sum**, through one transfer function with one slope: `F = min( F_max, φ · (macro_borrowed + macro_invented) )`, where φ is the single registered slope (§6.4) and an artifact carrying errors of both classes counts in both rates. One slope rather than two keeps F from becoming a second weight vector: separate slopes would encode a judgment about whether a borrowed convention is worse than an invented API, and nothing in this design measures that. F_max bounds the result so the composite cannot leave the published scale (§7.2), and the micro rates are published per class as diagnostics (§7.5). F is an independent deduction rather than being folded into a scored axis because, for a high-P FW, offsetting gains would render the real damage invisible.

### 6.3 B — Boilerplate Tax

Measured as the FW-specific code token count of the **final artifact** of generation tasks (primary condition C2) — not cumulative generation (cumulative volume includes repair iterations and is confounded with V). Tokens are counted with a fixed, model-independent tokenizer (registry §6.4) so that the count does not move when the model set does. That absolute count maps to the deduction through a piecewise-linear function whose knots are fixed once and published as absolute counts (registry §6.4); FWs falling outside the knot range are clipped to the end values, which is the price of an absolute anchor and is stated here rather than discovered later. The deduction is bounded above by B_max, symmetrically with F_max (§6.2).

### 6.4 Calibration Registry

Every calibration parameter is pre-registered here with a provisional value, its calibration data source, and its decision rule and fallback. No entry in this table is the solution of an inequality imposed by the weights: a quantity whose value is forced by w₁…w₉ is not a measurement and does not belong here, because a later reweighting would move it without anyone editing it. Where such a forcing arises, it is resolved structurally in the rule that produced it (§5.2-I records one such case). Values are frozen per version (§9-4); changing any value after results are published constitutes a new version. Stage 4 (single-FW pilot) may set only parameters decidable on single-FW data; parameters requiring cross-FW data are set from Stage 5 data **before** results are published. A blank delegation ("to be calibrated later") is indistinguishable from post-hoc tuning and is therefore not permitted.

| Parameter | Provisional (v0.6) | Calibrated from | Decision rule / fallback |
|---|---|---|---|
| cap_boot / cap_core (gate caps, §6.1) | 20 / 50 | Stage 4; cross-FW order check at Stage 5 | caps must preserve the ordering of frameworks judged catastrophically failed vs. not |
| F transfer function | linear in the summed macro rate, slope φ (§6.2) | Stage 4–5 | slope set once so the first-publication median FW loses a target fraction of F_max — provisionally ½, i.e. 2.5 points — then held fixed across versions (comparability, §7.6). The target is deliberately below F_max: a slope that puts the median at the ceiling would clip every FW at or above the median to the same deduction and destroy F's discrimination over the half of the panel that matters most. B is anchored the other way, with the median at deduction 0 (§6.3); the asymmetry is intentional — B penalizes verbosity relative to peers, F penalizes error rate absolutely — and is recorded here so it is not read as an oversight |
| B transfer function | piecewise-linear in absolute FW-specific token count; lower knot = the first panel's median token count (deduction 0), upper knot = twice that (deduction B_max), clipped outside | Stage 5 (median read off the first panel) | knots are set once and published as absolute counts, then held fixed across versions (§7.6). An absolute anchor is used rather than a percentile function because a percentile estimated from 4–6 FWs is a step function of 1/n and would freeze that noise permanently; the trade is that clipping must be specified, which it is. Re-anchoring opens a new comparability baseline |
| F_max (maximum confident-error deduction) | 5 points | Stage 4–5 | bounds F so the composite cannot fall below the floor of §7.2; without it a single axis-external penalty could push a published value outside the rank table |
| B_max (maximum boilerplate deduction) | 5 points | Stage 5 | matches F_max, so neither penalty dominates the other by construction |
| tokenizer_id (for B's absolute counts) | a fixed, model-independent tokenizer, named in the version stamp | fixed now | absolute knots are meaningless without a fixed tokenizer; a model-dependent one would move B whenever the model set changes, which percentile ranks used to absorb (§6.3) |
| N_stall (no-progress steps) | 3 | Stage 4 | minimize false ladder triggers on runs that eventually reach green unaided |
| N_ex (violation examples per declared norm) | 5 | fixed now (binomial power) | detects sensitivity < 80% with ~95% confidence at threshold |
| n_min (per-stage R observations per FW) | 20 | Stage 4 | stages below n_min merge per the §5.2-R fallback |
| κ_R (R4/R5 blinded agreement) | 0.7 | Stage 4 | below κ_R, R4+R5 merge to R45 |
| θ_D / θ'_D (D judge FN / FP rates) | 0.05 / 0.02 | Stage 4, held-out pairs | failure demotes D to unscored diagnostic (§5.2-D) |
| M_eq / M_neq (pairs per task) | 10 / 10 | fixed now | out-of-class equivalent pairs mandatory (§4.5-d) |
| ε_mix (mixed-operation gap) | 5 points | Stage 4 | exceedance makes C-mix a permanent diagnostic condition (§3.5) |
| σ_pull (pull-suppression rate) | 20% | Stage 4 | same fallback as ε_mix |
| θ_sat (L1 saturation threshold) | 95 points (lower confidence bound), on the pass@1 scale of §5.2-P | Stage 4–5 | task-level, cross-FW-uniform exclusion from P_L1; pool-majority failure switches to P_L1* (§7.3) |
| S₅₀ (absolute τ₅₀ threshold, §5.2-L) | 50 points on the AOI(τ) scale | fixed now | consumed by the τ₅₀ rule of §5.2-L |
| sens_min (conformance-test sensitivity floor) | 0.8 | fixed now | applies identically to the lint test and the runtime-diagnostic test (§5.2-I), which are two routes to one binary outcome |
| s_trap (seeds per trap cell) | 15 | fixed now (power calculation) | required s = n_min / (p₁p₂p₃p₄ × 4 trap tasks × 2 paraphrases) = 20/(0.2048 × 8) = 12.2 under planning assumptions p₁ = 0.4, p₂–p₄ = 0.8, rounded up for margin. The denominator is per scored condition, matching criterion (ii) in §5.2-R |
| s_min (min silent_share for R to be measured) | 0.05 | Stage 2 (catalog) | below s_min, R is not measured and R_effective = 0 by continuity (§5.3). A share floor, not a count floor — 0.05 caps the forgone R_effective at 5% of its weight |
| n_D (min green runs per condition for D) | 10 | Stage 4 | conditions below n_D are excluded from D's scored estimate; if none qualifies, the D demotion fallback applies (§5.2-D) |
| ρ_red (axis-redundancy threshold, pairwise Spearman) | 0.8 on the CI lower bound | Stage 5 | applies to the V·K·I pairs; positive exceedance schedules weight consolidation for the next version, negative exceedance is published as a design tension, not consolidated (§11-8) |
| h_min (minimum identifiable headroom for H) | 5 points | fixed now | below h_min, L is scored from Tτ alone and annotated (§5.2-L) |
| τ_cap (τ₅₀ normalization cap, §5.2-L) | 32k, the top of the measured band in §3.2 | fixed now | consumed by the Tτ map of §5.2-L |
| Steps-to-Green knots x_floor / x_cap (§7.1) | 1 / 10 | Stage 5 (first panel) | x_floor is 1 by construction — one `exec.test` is the fewest that can establish green. x_cap is set once so that clipping touches a minority of runs (provisionally the first panel's 90th percentile of Steps to Green), then held fixed across versions (§7.6) |
| pull-token knots x_floor / x_cap (§7.1) | 0 / 20,000 | Stage 5 (first panel) | x_floor is 0 — a green run that opened no document paid no context cost. x_cap = twice the first panel's cross-FW median over the K context cells, putting the median FW near 50 so discrimination is centred on the panel; then held fixed (§7.6) |
| touched-file knots x_floor / x_cap (§7.1) | 0 / 10 | Stage 5 (first panel) | anchored exactly as the pull-token knots, on touched-file count over the K touch cells |
| Intra-axis view weights — V ½/¼/¼ (§5.2-V); K views ½/½ (§5.2-K); K cells: context side ¼ each over Comprehension L2/L3 and Modification L3/L4, touch side ½ each over Modification L3/L4 (§5.2-K); L ½ H + ½ Tτ (§5.2-L); D conditions equal (§5.2-D); T ½/½ (§5.2-T); R trap row uniform over distinct anchoring norms, then over the levels each anchors (§5.2-R) | as listed | Stage 4–5 review, then frozen | effective-weight norm of §7.5 must hold |

---

## 7. Scoring

### 7.1 Normalization and Weights

Every axis score sᵢ and every view feeding it is normalized to 0–100 **oriented so that higher is better**. Views whose raw quantity is better when smaller are inverted during normalization, by one of exactly two maps, chosen by whether the raw quantity is bounded:

- **Complement of a rate.** A raw quantity that is already a proportion is mapped to its complement on the 0–100 scale. This covers the regression rate (§5.2-V) and the code version-mixing rate (§5.2-T); each states the resulting expression at its own definition site.
- **Bounded-linear inversion.** An unbounded count x is mapped by `100 × (x_cap − clamp(x, x_floor, x_cap)) / (x_cap − x_floor)`, values outside the knots being clipped to the end values. This covers Steps to Green (§5.2-V), pull token consumption, and touched-file count (§5.2-K). The knot pair (x_floor, x_cap) of each view is a calibration parameter (§6.4); x_floor is the best attainable value of the quantity, so a view at its floor scores 100 and a view at or beyond x_cap scores 0. Tτ (§5.2-L) is this same map with x_floor = 0 and x_cap = τ_cap.

Absolute knots rather than panel percentiles, for the reason §6.3 gives for B: a percentile estimated from 4–6 FWs is a step function of 1/n, and freezing it would freeze that noise permanently. The price is B's price — clipping has to be specified, and it is. The ladder-step distribution is a diagnostic rather than an inverted view (§5.2-A): A's scored view, the zero-intervention completion rate, is already oriented higher-is-better. Weights wᵢ are expressed in points and sum to 100, so the composite of §7.2 divides sᵢ by 100 and lands on the same 0–100 scale as the ranks of §8.1 and the caps of §6.1.

**Cell and condition aggregation.** Unless a view's own definition site says otherwise, a run-level quantity becomes a view in three steps: within each (cell × condition) in which it is measured, take the median for counts and the rate for proportions; then a uniform mean over the conditions that cell runs; then a uniform mean over the cells that supply the view. Cells are the type × level cells of §4.1 — the two Generation L1 tasks share their cell's weight, and C1's two push budgets count as two conditions, matching the per-budget run allocation of §10-1. Uniform rather than run-proportional weighting is what keeps the enlarged trap allocation of §10, roughly half the run budget, from letting one row decide a view; it is the same reason §5.2-A and §6.1 give for weighting their own populations by cell.

If agentic coding (the generate → run → repair loop) is taken as the premise, convergence speed dominates first-shot correctness; this principle gives the convergence group the largest weight. The provisional weights for v0.6 follow; they are frozen at publication and never adjusted after the fact.

| Group | Axes and provisional weights | Subtotal |
|---|---|---|
| Convergence | V 20, K 15, I 13 | 48 |
| Reachability | R_effective 12, L 10 | 22 |
| — | *I and R_effective are complementary and enter the composite through a single rescaled norm-handling term worth their combined 25 (§7.2)* | |
| Stability | D 8, T 7, A 5 | 20 |
| Raw prior | P 10 (excluded from AOI-core, §7.2) | 10 |

**Constraint on the weight vector: w_I > w_R.** Two rules depend on it and would silently break without it — the monotonicity of converting a silent norm to a surfaced one (§5.2-I) and the compensation argument for a framework whose silent share falls below s_min (§5.3). The first makes the constraint exact rather than conventional: the worst case is a perfectly reachable norm being surfaced, where the gain is w_I and the loss is w_R · 1, so they differ by exactly w_I − w_R and strict inequality is both necessary and sufficient. The current margin is one point and that case consumes all of it. Any reweighting must therefore check the constraint explicitly rather than assume it — and so must any revision of R's trap-row aggregation (§5.2-R), on which the loss bound depends.

Measurement cost is not proportional to weight, and deliberately so. The trap row consumes roughly half the marginal run budget (§10) to produce an axis whose weight (§7.1) is among the smaller ones: what is expensive is *per-stage diagnosis* — knowing whether a framework fails at noticing, at finding, or at applying — not the scalar. R is a diagnosis-driven axis whose scored contribution is held modest precisely because R_effective decays as coverage rises (§5.3); paying diagnostic prices for scoring weight would invert that.

### 7.2 Published Values

Scoring is two-stage, and the order matters. **First** each axis score sᵢ is aggregated from run-level views by the rule in its own §5.2 entry — most axes have no per-run value at all (L is a curve over conditions, K a per-cell median, D a conditional probability, I condition-independent, R a chain survival rate), so there is no such thing as a per-run total to average. **Then** the composite is computed once over those aggregated scores, and the §6.1 gate caps apply to the result:

```
N_raw     = w_I · s_I/100 + w_R · s_R/100                      norm handling, ∈ [0, w_I]
N         = (w_I + w_R) · N_raw / w_I                           rescaled to ∈ [0, w_I + w_R]
W_dem     = Σᵢ∈X wᵢ                     X = the axes demoted for this FW; X ⊆ {D, L}
AOI-total = clamp( ( N + Σᵢ∉{I,R}∪X wᵢ · sᵢ/100 ) × 100/(100 − W_dem)         − (F + B) )
AOI-core  = clamp( ( N + Σᵢ∉{I,R,P}∪X wᵢ · sᵢ/100 ) × 100/(100 − w_P − W_dem) − (F + B) )
```

**Demotion renormalization.** X is the set of axes demoted to unscored diagnostics for the framework in question, and only two axes can enter it: D, when its judge fails conformance or no condition reaches n_D (§5.2-D), and L, when neither of its components is identifiable (§5.2-L). Nothing else is demotable — I is condition-independent and always computable, and R_effective is scored 0 rather than demoted when silent_share falls below s_min, which is exactly why the s_min case renormalizes nothing (§5.3). Dropping P for AOI-core and dropping a demoted axis are the same operation applied to different weights, so they share one divisor instead of compounding as two factors: applying 100/(100 − w_P) and then 100/(100 − W_dem) to a sum already missing both would over-renormalize. With X = ∅ both formulas reduce to the unrenormalized ones; with X = {D, L} the AOI-core divisor is 100 − w_P − w_D − w_L, against which the remaining weights still sum to 100, so the ceiling of 100 is preserved in every case. What is not preserved is comparability: a composite computed with W_dem > 0 rests on fewer axes than one computed with W_dem = 0, the demotion is carried in the version stamp (§5.2-D), and §7.6 records that the two are not the same scale.

`clamp` applies the §6.1 gate caps from above **and** a floor of 0 from below. The floor is not cosmetic: F and B are subtracted outside the weighted sum, so without a floor a framework with heavy penalties would land below the bottom of the rank table (§8.1) and off the scale the index publishes. F and B are each separately bounded by F_max and B_max (§6.4) for the same reason.

**Why I and R_effective are rescaled together.** They are complementary by construction (§5.3): I_coverage + silent_share = 1, so coverage and silence cannot both be high. Writing c for I_coverage and r for R/100, the pair contributes w_I·c + w_R·r·(1 − c) = w_R·r + c·(w_I − w_R·r), which is increasing in c and therefore maximized at c = 1, where it equals **w_I** — not w_I + w_R. Left unrescaled, w_R points of the pair's nominal allocation are unattainable for every framework in every configuration, AOI-total tops out below 100, and the highest rank band of §8.1 is provably empty. The rescale by (w_I + w_R)/w_I maps the pair's attainable range onto its nominal allocation, so 100 is attainable and the rank bands mean what they say.

This is not the per-FW renormalization §5.3 rejects, and the difference matters. That one would drop R's weight *for a particular framework* and spread it over that framework's other axes, counting its coverage once in I and again in the redistribution. This is a single constant of the weight vector — (w_I + w_R)/w_I, identical for every framework in a version and frozen with the weights (§9-4) — correcting a nominal-scale error rather than compensating anyone. It is also the same remedy the spec already applies to *measurement*-induced unattainability, where D or L is demoted and the composite renormalized (§5.2-D, §5.2-L); having a remedy for unattainability caused by a failed measurement and none for unattainability caused by the design would have been an internal inconsistency.

AOI-core drops P and **renormalizes the remaining weights to sum to 100** — it is not P scored as zero, which would leave a 90-point ceiling. Both renormalizations, P's and any demotion's, apply to the weighted sum only; F and B are subtracted at face value in both composites, so a penalty is proportionally lighter in AOI-core than in AOI-total. F's calibration target (§6.4) is stated against AOI-total. Renormalization is why every other axis occupies a slightly larger share of AOI-core than of AOI-total (R_effective, for instance, occupies its §7.1 weight of AOI-total and that weight × 100/(100 − w_P) of AOI-core).

The primary data are the AOI(τ) curve (C1) and the 9-axis vector; scalars are mere projections. The version stamp is `AOI@YYYY-MM / {model set} / tasks@v / weights@v / judge@v`. Single-model values are never published.

### 7.3 P Residual

As the instrument of popularity, **P_L1** (the C0 success rate on Level 1 generation tasks) is used instead of star or download counts. L1 tasks keep design difficulty below the noise floor, so failure almost always means absence from the training corpus. P on higher-level tasks is regressed on P_L1, and the residual is published as a diagnostic: raw-knowledge efficiency after controlling for popularity.

**L1 saturation test (conformance test for the P_L1 instrument).** The noise-floor premise is verified behaviorally, not declared. For each L1 generation task and FW, compute **S_C1** = the median pass@1 (§5.2-P) under C1 (τ=32k) and **S_C0** = the median pass@1 under C0: supplying the full documentation removes knowledge deficits, so a task that still fails is leaking design difficulty or task ambiguity, not knowledge absence. Exclusion is **task-level and uniform across FWs**: a task whose one-sided lower confidence bound on S_C1 falls below θ_sat (registry §6.4) in the majority of measured FWs is removed from the P_L1 pool for **every** FW — per-FW exclusion would give each FW a different instrument and break the regression above. An FW failing saturation on most L1 tasks is annotated "P_L1 unidentifiable" and its residual diagnostic is not published. If the majority of the task pool fails across FWs, P_L1 is replaced by the normalized ratio **P_L1\* = 100 × S_C0 / S_C1** — the knowledge share of the documentation ceiling, carried onto the same 0–100 scale as P_L1 itself (§5.2-P, §7.1) so that the regression above keeps one scale on both sides. This is the third recursive application of §0.2-3 to a measurement instrument, after the I conformance test and the D judge conformance test.

### 7.4 Three-Way Variance Decomposition

Variance is decomposed by source:

| Variance source | Treatment |
|---|---|
| seed and paraphrase variance | signal for D (folded into its measurement population, §5.2-D); noise for every other view |
| between-model variance | always reported alongside published versions (never scored) |
| between-run variance within a configuration family (seeds × paraphrases × optional trial repetitions) | reported as confidence intervals on all views |

### 7.5 Auxiliary Views (Unscored Diagnostics)

| View | Definition |
|---|---|
| FPSR | pass@1 (§5.2-P) under the repair-permitting conditions C2/C3 — the same statistic P applies to C0, reported where repair was available but unused |
| Effective context consumption | pull token consumption under C2 |
| Ladder-step distribution | distribution of the hint-ladder step reached per run |
| Equivalence-class entropy | entropy of the equivalence-class distribution of green artifacts |
| R1_gap | recovery rate after ladder step 1 (§2.3) |
| Micro API-error rates | per-API rates for both F classes, borrowed and invented, matching the micro aggregation §6.2 performs for each (§6.2) |
| D judge FN / FP rates | measured on the held-out pair set (§5.2-D) |
| Effective-weight table | E(c,i) = wᵢ × s(i,c), where s(i,c) is axis i's aggregation share originating in cell c. Exact before measurement for V and K (aggregation rules frozen, §5.2); empirical s(i,c) for the remaining axes published after Stage 5. Design norm: no cell's total effective weight may exceed twice its uniform task share; a breach triggers view-weight revision in the next version. With v0.6 values and the 16-task matrix, the Modification cells carry ¼·20 (V's regression view) + ½·½·15 (K's context side, two of its four context cells) + ½·1·15 (K's touch side, whose only cells these are) = 16.25 points against a 12.5% uniform share, or 12.5 points — within the norm's factor of two |
| Norm applicability profile | per FW: violable / structurally excluded / not applicable as shares of the core catalog (§5.2-I). The first two sum to the applicable share that denominates I_coverage and silent_share |
| L1 saturation rate | per L1 generation task: S_C1 under C1(τ=32k) (§7.3) |
| Δ_mix / pull-suppression rate | mixed-operation gap quantities (§3.5); published permanently if the C-mix fallback is triggered |
| Inter-axis correlation | full cross-FW Spearman correlation matrix of the 9 axis scores with confidence intervals; the V·K·I pairs carry the §11-8 decision rule. PCA added as a secondary view only once the panel supports it |
| Norm coverage profile | per FW: the four shares over applicable norms — statically enforced / runtime-diagnosed / silent / structurally excluded, summing to 1 (§5.2-I). The static-versus-runtime split is diagnostic only; scoring reads the surfaced/silent binary. Reported separately for the index-owned core (which both scored shares read, §5.2-I) and for the FW-declared extension layer (diagnostic only) |
| Trap level spread | per FW: the distinct task levels the four trap tasks were placed at, and the number of distinct silent norms anchoring them (§4.1) |
| Push bundle gold coverage | share of each task's gold documents present in the C1 push bundle assembled by the fixed retriever (§3.1), which measures the retrievability confound in L and τ₅₀ (§13-6) |

### 7.6 Comparability Declaration

Freezing weights, view weights, tasks, transfer anchors, the catalog, and the registry per version (§9-4) buys rigor at a price: the more that is frozen per version, the more two versions are two different instruments. The valid comparisons are therefore declared, not left to the reader:

- **Within a version**: cross-FW comparisons are valid for every published value except **R, A, and I** — same tasks, weights, model set, and registry. The three exceptions differ in kind and in size, and are listed in descending order below.
- **R** is the largest exception, and it is by design: trap targets are drawn from each FW's own residual norm surface (§4.3), so two FWs are not answering the same trap questions. R and R_effective are therefore comparable as statements about *each framework's own remaining surface* — "how well does this FW's design lead an agent to the norms it has left silent" — which is the operability claim the index makes, not as a same-task score. Every report publishes the targeted norm IDs per FW, and where the targeted sets overlap, the restriction of R to the shared norms is reported as an additional same-task comparison.
- **A is a second, smaller exception.** A is aggregated over all scored conditions, and the trap cells — whose targets are FW-specific — supply a large share of the runs. A is therefore aggregated with fixed cell weights (type × level uniform) so that the trap row contributes a fixed fraction regardless of its enlarged seed allocation (§10); with that correction the comparison is same-task in weighting, though the trap cells within it are not.
- **I carries a weaker version of the same caveat.** I_coverage's denominator is the applicable subset of the core catalog, and applicability is decided per FW (§5.2-I), so two frameworks are scored against overlapping but not identical norm sets. The applicability trichotomy is index-owned and published (§7.5), which bounds the effect, but the comparison is not strictly same-norm.
- **The exception propagates to the composites.** AOI-total and AOI-core contain all three exceptions — R_effective through the norm-handling term (§7.2), A through its trap cells, and I through its per-FW applicability — so a composite's non-same-task share is their sum, not R_effective alone, and reports state all three. Taking R_effective alone: AOI-total and AOI-core are published values containing R_effective, so R_effective's weight (§7.1) of AOI-total's 100 points — and that weight renormalized by 100/(100 − w_P) in AOI-core — is not a same-task comparison. Every report states this and its magnitude rather than leaving the exception behind at the axis level.
- **Demotion is a conditional fourth exception, and it differs in kind from the other three: not same-task but not same-scale.** A composite computed with D or L demoted is renormalized over fewer axes (§7.2), so it is comparable only against composites carrying the same demotion set. The set is part of the version stamp, and any report comparing across differing sets states which axes each value rests on.
- **Across versions**: absolutely defined primary views (Steps to Green, error observation rate, regression rate, τ₅₀ against the fixed S₅₀, D_conv) remain comparable as long as their definitions are unchanged. **I_coverage and the R stage rates carry a stronger condition**: their denominator and their measurement domain are the core catalog, which is frozen per version and revised by counterexample (§9-4, §9-6), so unchanged definitions are not enough — they are comparable only across versions whose core catalog and FW × norm classification are also unchanged, and reports state when that holds. The F and B transfer functions are anchored once at first publication and held fixed (§6.4) to protect this.
- **AOI-total / AOI-core across versions**: comparable only when the version stamps differ in date alone (same tasks@v, weights@v, model set, judge@v). Otherwise each version's totals are their own scale; plotting AOI-total across heterogeneous versions is invalid, and every report carries this warning.

---

## 8. Presentation Layer

### 8.1 Ranks

The total score maps to an operability rank. Every band is attainable: the norm-handling rescale of §7.2 exists so that 100 is reachable in principle, and a rank table whose top band no framework could enter would be a claim the index cannot honor.

| Score | Rank | Meaning |
|---|---|---|
| 90–100 | Closed-loop | The discover–implement–verify–repair–maintain loop closes with high probability, unassisted |
| 80–89 | Operable | Completes stably with minimal intervention |
| 70–79 | Context-fed | Becomes practical once documents are supplied (push / pull) |
| 60–69 | Supervised | Presupposes the standardized hint ladder |
| 40–59 | Assisted | Reaches green only through repeated ladder interventions, and often not even then |
| 0–39 | Non-operable | Autonomous operation is not viable |

### 8.2 Report Composition

Per FW: (1) the AOI(τ) curve, (2) AOI-total / AOI-core with between-model variance, (3) the 9-axis radar, (4) the R per-stage bars — shown in the merged stage configuration (e.g., R1 / R23 / R45) when the §5.2-R fallback has been applied, with the merge noted per version, (5) a one-line primary diagnosis, (6) a link to the published traces. Making failure causes visible takes precedence over a single ranking.

---

## 9. Contamination and Gaming Countermeasures

1. Each task is split into a public and a held-out variant, rotated per version. Public benchmarks are assumed to enter training sets
2. Declaration-based structural audits are never scored. Declarations (FW-specific norms, lint) are trusted only after passing the conformance test (§5.2-I) and only to the extent that they explain behavioral scores
3. Embedding task-specific answers in READMEs is detected through generalization tests using held-out and paraphrase variants
4. Weights, intra-axis view weights, task specifications, reference implementations, paraphrase variants, equivalence pair sets and Comprehension answer schemas (§4.5), the equivalence judge (whose version the stamp carries as `judge@v`, §7.2), trap level placement, the retriever, the C-mix document set, the execution mode (§3.6), transfer functions, the tokenizer, hint-ladder parameters, the calibration registry (§6.4), and the common core norm catalog — including the FW × norm status matrix **and the FW version it was classified against, which must equal `framework.version` in every scored run** — are fixed per version; any change after results are published constitutes a new version
5. Versions include the date and the model set; single-model values are never published
6. The catalog and status matrix change only through accepted **counterexample artifacts** — a violation example overturning a structural-exclusion claim, or evidence of an admission defect. Accepted counterexamples are processed as reclassifications in the next version; the schema is unchanged, so re-aggregation of past traces suffices

---

## 10. Experimental Protocol

1. Run allocation is per-cell and pre-registered: for each cell × condition × paraphrase variant, execute ≥5 runs with different seeds (10 recommended); trap cells use the enlarged allocation s_trap (registry §6.4). Trial repetition of an identical configuration is optional. Aggregate by medians and always report variance
2. Across FWs, use the same model set, the same harness, the same tool permissions, and equivalent compute budgets
3. Preserve the traces (§2) and final artifacts of all runs; publish everything except the held-out portions
4. Record the version of every component so that the effects of model updates, FW updates, and documentation updates can be separated

Cost estimate: per 1 FW × 1 model. C1's two push budgets are counted as two combinations, since §10-1 allocates runs per budget point and the AOI(τ) curve needs both; on that convention the 16-task matrix yields about 34 condition × task combinations; at 2 paraphrases × 5 seeds that is about 340 runs, plus about 160 from the enlarged trap allocation (4 trap tasks × 2 conditions × 2 paraphrases × 10 extra seeds) — about 500 in total. 5 FWs × 2 models ≈ 5,000 runs. The trap row accounts for roughly half of the marginal cost over a minimal design, which is the price of the axis the index claims as most novel. The Stage 4 pre-registered checks (C-mix runs, the L1 saturation test, judge conformance, synthetic attribution traces) add roughly 10–15% to the pilot's run count and are budgeted within Stage 4. An MVP (minimal configuration) can start at roughly one third of this scale by thinning the matrix to one task per type.

---

## 11. Pre-Registered Checks (Former Open Issues)

None of the former open issues still awaits a design decision: three are **closed by design** in this version; five are **pre-registered checks** whose criteria, thresholds (registry §6.4), and fallbacks are frozen now and evaluated mechanically in Stages 4–5. Whichever branch a check takes, no new design decision is made after results are visible (§0.2-4). Pre-registration means decisions are not made after seeing results — not that nothing is unknown: questions not yet reducible to a registered check live in §13.

| # | Former issue | Status | Resolution / check | Decided at |
|---|---|---|---|---|
| 1 | Separability of R1–R5 | pre-registered | first-failed-stage attribution + acceptance criteria (unique-attribution ≥90% on synthetic traces, n_min, κ_R); fallback: pre-committed merges down to {R1, R2–5}, applied uniformly across FWs | Stage 4; merge frozen on Stage 5 cross-FW data |
| 2 | Validity of the D equivalence judge | pre-registered | conformance test on held-out pairs, out-of-class pairs mandatory (θ_D, θ'_D); fallback: D demoted to unscored diagnostic, total renormalized without D | Stage 4 |
| 3 | Calibration parameters | closed by design | blank delegation replaced by the calibration registry (§6.4): provisional value + data source + decision rule + fallback per parameter | — |
| 4 | FW neutrality of the core catalog | closed by design | behavior-level norm definitions; ≥1-FW constructibility admission owned by the index; violable / structurally-excluded / not-applicable applicability trichotomy, with coverage scored as the surfaced / silent binary reached by either route; counterexample challenge (§9-6). Catalog acceptance (§5.2-I) is two automated checks carrying a pre-registered remedy: a classification that fails to reproduce is reclassified and the trap level placement re-derived, at Stage 4 entry and before any scored run | catalog authored at Stage 2; acceptance validated at Stage 4 entry |
| 5 | C2 (τ=0) vs. real mixed operation | pre-registered | C-mix condition, Δ_mix (Generation) and pull-suppression rate (Trap) vs. ε_mix / σ_pull; fallback: C-mix becomes a permanent unscored diagnostic | Stage 4 |
| 6 | Design difficulty leaking into P_L1 | pre-registered | L1 saturation test, task-level and cross-FW-uniform (θ_sat, lower confidence bound); fallback: P_L1* = 100 × S_C0 / S_C1 (§7.3) | Stage 4–5 |
| 7 | Double contribution of modification tasks | closed by design | multi-axis contribution is §0.2-1 by design; the actual defect — undefined intra-axis aggregation — fixed for every multi-view axis in §5.2-V, -K, -L, -D, -T, -R; effective-weight table published (§7.5) | V/K exact now; full table at Stage 5 |
| 8 | Inter-axis redundancy (V·K·I plausibly correlate: strong enforcement → pre-run failures → fewer iterations → less touch) | pre-registered | **pairwise Spearman** ρ over FW×model points for the three V·K·I pairs, with confidence intervals, published every version (§7.5). If a pair's CI lower bound reaches ρ_red, the decision is sign-aware: **positive** ρ means redundancy and schedules weight consolidation for the next version; **negative** ρ means the axes are in tension, not duplicated (a framework whose diagnostics carry V can lose on R, §5.2-I), and is published as a disclosed design tension without consolidation. A 9-axis PCA is **not** the primary rule: 9 variables against the planned panel of ~10 FW×model points is rank-degenerate, so PC1's share would be inflated by construction and a threshold on it would detect the small-n artifact rather than redundancy. PCA is reported as a secondary diagnostic only once the panel reaches ~3× the variable count | Stage 5, before publication |

---

## 12. Roadmap

| Stage | Content | Depends on |
|---|---|---|
| 1 | Freeze the trace schema — `aoi-trace` (§2.1), schema first | — |
| 2 | First common core norm catalog (behavior-level definitions, FW × norm applicability and surfaced/silent classification matrix pinned to a frozen FW version, violation examples, trap level placement); task matrix of 15 cells / 16 tasks + reference implementations + paraphrase variants + equivalence pair sets + Comprehension answer schemas (§4.5) for 4–6 FWs. Catalog acceptance (§5.2-I) is deferred to Stage 4 entry because it requires the Stage 3 harness | 1 |
| 3 | Harness: push injector / sealed corpus + fixed retriever / adversarial corpus synthesizer / error injector / equivalence judge / hint ladder / C-mix document set | 1 |
| 4 | Single-FW pilot: execute the pre-registered checks (§11) — catalog acceptance first, at entry and before any scored run (§5.2-I), then R attribution acceptance, D judge conformance, C-mix, L1 saturation — and set the single-FW-decidable registry parameters. No new design decisions | 2, 3 |
| 5 | Set and freeze the cross-FW registry parameters (gate order check, B's absolute knots, cross-FW saturation, R merge configuration) **before** publication; run the inter-axis redundancy audit (§11-8); first published measurement over 4–6 FWs × 2–3 models with the §10 run allocation | 4 |
| 6 | Finalize held-out design and versioning rules; operationalize adversarial-corpus calibration via C-obs | 5 |

The concentration of risk in Stage 4 is now bounded: every check it runs has a pre-registered criterion and fallback, so Stage 4 can go badly, but it cannot go **openly** — each outcome selects a branch that already exists in this document.

---

## 13. Open Questions (Living)

Unlike §11, these are not yet reducible to a registered check. They are listed so they are found here first.

1. **The similarity saddle.** F punishes intermediate similarity hardest (borrowed-convention errors arise precisely when syntax is shared but semantics differ), while P rewards similarity (training-corpus mass). AOI-core removes P, so radical dissimilarity is structurally favored in AOI-core. This is a property of the instrument, disclosed here; whether and how it should be corrected is open.
2. **Robustness to model progress.** P and the search-and-reading stages R2–R5 are expected to compress upward as models improve; τ₅₀ (against the fixed S₅₀), K, D_conv, I_coverage, and the gate structure measure framework properties that model progress does not erase; R1 sits in between (§5.2-R). Publishing per-model-set versions (§7.2) is the current hedge; a formal account of which views are model-asymptotic invariants is open.
3. **Human readability.** Optimizing documentation for AI readers may pressure human readability. §0.1 scopes the index to operability, but the tension is real and unresolved within this document.
4. **Longitudinal design.** §7.6 declares what is comparable across versions; what a full time series of one FW across many versions should mean — an instrument for measuring FW improvement over time — is not yet designed. One symptom is already visible: B's knots are absolute and frozen at first publication (§6.3), so if the field as a whole grows more verbose over years, every framework drifts toward B_max and B loses discriminating power without any framework having changed relative to its peers. Clipping is specified; drift is not remedied, because remedying it means re-anchoring, which is exactly what breaks cross-version comparability.
5. **What the norm-handling rescale settles, and what it does not.** The rescale of §7.2 fixes the scale — 100 is attainable and the rank bands are honest — but it does not decide the shape of the preference inside the pair. At the top, perfect coverage earns the pair's whole allocation; a framework that surfaces nothing yet leads agents to every norm unaided earns the fraction w_R/w_I of it (§7.1). Whether "surface it yourself" should beat "document it so well the agent always finds it" by that margin, or by any margin, is a value judgment frozen in the weights (§7.1), not a result derived from anything. It is disclosed because it is the substantive claim the pair encodes and a reader doing the arithmetic will find it.
6. **Retrievability inside L.** Assembling the C1 push bundle with the fixed retriever (§3.1) removed document ordering from FW control, but moved the confound rather than eliminating it: L and τ₅₀ now partly reflect how well an FW's documentation ranks under BM25 for the task prompt. The identifiability argument of §3.3 is unaffected (the agent does not search under C1), and the retriever is shared, so the measurement is fair — but "how small is the core specification" is not cleanly separated from "how retrievable is the documentation." The confound is measured rather than merely admitted: the push bundle's gold-document coverage is published per task and FW (§7.5). Whether to replace retriever assembly with an index-curated bundle, at the cost of introducing curator bias, is open.

---

## Appendix A — Design Decisions Not Taken

Recorded because reviewers reliably ask for them; each was considered and rejected.

- **A Correctness axis.** Correctness is an outcome, not a failure mechanism. It already enters the design twice: as the observation lens of every axis (the green condition in V, K, and D) and as the catastrophe gates (§6.1). A separate axis would double-count success and hide which mechanism failed.
- **Entropy-scored D.** Raw dispersion cannot distinguish convergence on the canonical solution from inability to deviate; D scores conditional attraction instead (§5.2-D), and entropy survives only as a diagnostic.
- **External popularity instruments.** Star and download counts are weak, gameable proxies; the index instruments popularity behaviorally as P_L1, with its own conformance test (§7.3).
- **Process-forward weighting.** Weighting discovery and first-pass implementation above convergence would contradict the premise that agentic loops make convergence speed dominant (§7.1); the convergence group therefore carries the largest weight.
