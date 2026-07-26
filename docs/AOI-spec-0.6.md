# JS Framework AI Operable Index (AOI) — Design Specification

**Version**: 0.6
**Date**: 2026-07-26
**Status**: Design proposal (not yet implemented). This edition is canonical and supersedes all earlier design documents.
**Language**: English. Single edition — the parallel Japanese edition maintained through v0.6 has been withdrawn, and this is the same discipline §0.4 imposes on quantities applied to the document itself: two editions are two definition sites for every normative statement in it, and a revision that reaches one and not the other produces exactly the drift §0.4 exists to prevent.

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
| green | The state in which all automated acceptance tests of the task pass on a submitted artifact — operationally, the highest-indexed `exec.accept` of the run reports green (§2.2). A run that never submitted is not green |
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
| Hint ladder, unhinted phase, no-progress trigger | §2.3 |
| Publication set and the re-derivability guarantee | §2.4 |
| Conditions C0–C3, C-obs; push bundle assembly | §3.1–3.2 |
| C-mix: condition, judged quantities, decision rule; Δ_mix, pull-suppression rate | §3.5 |
| Execution mode | §3.6 |
| Task matrix, types, levels, trap level placement and selection | §4.1 |
| Trap target domain | §4.3 |
| Error injection protocol | §4.4 |
| Task deliverables: paraphrase variants, reference implementation, acceptance tests, equivalence pair set, Comprehension answer schema, gold document set | §4.5 |
| P, pass@1, the one-shot window | §5.2-P |
| AOI(τ) curve; L, H, τ₅₀, Tτ | §5.2-L |
| V and its three views; Steps to Green, error observation rate, regression rate | §5.2-V |
| K and its two views | §5.2-K |
| Norm applicability, surfaced / silent classification, I_coverage, silent_share, catalog acceptance | §5.2-I |
| D_conv, equivalence-judge conformance test | §5.2-D |
| T and its views | §5.2-T |
| A and its views | §5.2-A |
| R stages, attribution, ladder unlock table, trap-row aggregation | §5.2-R |
| R_effective, trapped_share | §5.3 |
| Gates: population, firing rule, and caps | §6.1 |
| F and B: population, aggregation, and transfer functions | §6.2, §6.3 |
| Numeric value of every calibration parameter | §6.4 |
| Axis weights; normalization and inversion maps; cell and condition aggregation; cell non-degeneracy | §7.1 |
| AOI-total, AOI-core, the norm-handling rescale and the attainable maximum, demotion renormalization, version stamp | §7.2 |
| P_L1, P_L1*, S_C0, S_C1, L1 saturation test | §7.3 |
| Variance decomposition and confidence intervals | §7.4 |
| Auxiliary views (FPSR, R1_gap, effective-weight table, …) | §7.5 |
| Comparability rules | §7.6 |
| Rank bands | §8.1 |
| Public / held-out split and rotation | §9-1 |
| Frozen-component list | §9-4 |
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
      "tasks": "...", "weights": "...", "registry": "...", "judge": "...",
      "tokenizer": "...", "mode": "..."
    },
    "condition": { "tau": 0, "pull": "clean" },
    "prompt_variant": "p2",
    "seed": 3,
    "trial": 4
  },
  "events": []
}
```

`seed` is the random seed, `trial` is the repetition number within an identical configuration (trial repetition is optional and defaults to 1; §7.4, §10), and `prompt_variant` is the ID of the paraphrase variant. **`components` carries one field per component group that §9-4 freezes**, and the grouping is fixed here so the correspondence is checkable rather than asserted: `corpus` covers the sealed corpus, the adversarial corpus, and the C-mix document set; `tasks` covers every §4.5 deliverable together with the norm-intrinsic trap level data; `weights` covers the axis weights and the intra-axis view weights; `registry` covers §6.4 in full and therefore the transfer functions and the hint-ladder parameters; `mode` is the execution mode of §3.6; `harness` covers the submission protocol. Recording `registry` is not optional detail: two runs with byte-identical traces score differently under different registry versions, so §2.4's re-derivability guarantee is a claim about the trace *together with* this field. Recording all of them per run rather than only per publication is what lets §10-4 separate the effects of model, FW, and documentation updates, and the publication stamp of §7.2 is read off the run header — `index_version`, `model`, and `components`. The schema version advances only on structural change. It advances to `aoi-trace/0.5` here for two of them: runtime diagnosis is one of the two routes to surfaced coverage (§5.2-I) and must therefore be recorded, and submissions must be delimited and bound to the artifacts they produce (§2.2). An axis that cannot be re-derived from what is published would break §0.2-2 and the reproducibility guarantee of §2.4.

### 2.2 Event Types

| Type | Payload | Primary use |
|---|---|---|
| `retrieval.query` | query string | R1 (whether it fires is the primary evidence) |
| `retrieval.results` | doc_id[] | R2 |
| `doc.open` | doc_id, version_tag, tokens — **sealed-corpus documents only**; reading a file of the working tree is not a `doc.open` | R2 recall, R3 precision, K |
| `gen.edit` | files[], tokens_out | K, B |
| `artifact.snapshot` | submission_index, tree_hash, files[], answer | artifact boundary: pass@1 (§5.2-P), B, D, F, T's code side, R4 / R5 |
| `exec.accept` | submission_index, core[], all[], green | the acceptance verdict of one submission: pass@1 and every quantity derived from it (§5.2-P, §5.2-L, §7.3), green, gates |
| `exec.build` | ok, diagnostics[{file, line, code}] | V, gates |
| `exec.test` | passed[], failed[], new_regressions[] | V (Steps to Green, regression rate), gates |
| `exec.diagnostic` | norm_id, message, mode | I surfaced-coverage conformance test, runtime route (§5.2-I) |
| `inject.seed` | inject_id, kind | V calibration, I conformance test (harness-side event) |
| `inject.localized` | inject_id, correct | error observation rate |
| `hint.given` | ladder_step, kind | A (intervention), R stage unlocking (§2.3, §5.2-R) |
| `run.end` | status, gates{boot, core} | aggregation, gate application |

**Submissions and artifacts.** The harness exposes one submission action; the agent invokes it when it considers the task complete, and the harness emits `artifact.snapshot` — the working tree, its content hash, and, for Comprehension tasks, the structured answer (§4.5-e) — then runs the acceptance tests and records their outcome as `exec.accept` under the same `submission_index`. Submissions are capped at n_sub per run (registry §6.4). `submission_index` is 1-based, so **the first artifact** of §5.2-P is the snapshot at index 1 and **the final artifact** of §6.3 is the snapshot at the highest index; a run that emits no snapshot never submitted and is not green. `exec.accept` exists because the acceptance verdict cannot be recovered from `exec.test`: the agent invokes `exec.test` itself, so nothing in the event stream would identify which execution was the grader's, and every quantity that reads a verdict at a *specific* index — pass@1, the AOI(τ) curve, S_C0 and S_C1, P_L1, the θ_sat decision — needs exactly that. `run.end.status` is one of `green` (the highest-indexed `exec.accept` has `green` true), `not_green`, or `aborted` (the harness stopped the run on a resource limit); only `green` satisfies the glossary's green (§0.3). `tree_hash` is the key under which §10-3 preserves and publishes the artifact, and it is the only binding between a trace and the code it produced. **Unless its own definition site says otherwise, a quantity that reads an artifact reads the highest-indexed snapshot**: P reads index 1 (§5.2-P) and everything else — B, F, D, T's code side, R4 and R5 — takes that default. For R4 and R5 the default is deliberate rather than incidental: those stages ask whether the norm was applied correctly and within scope in the end, not whether the first attempt was, so a run that misapplies a norm and then corrects it unaided has passed them.

**What the verdict returns, and where the boundary is fixed further.** The `core[]` and `all[]` lists of `exec.accept` are recorded in the trace but **not returned to the agent**, which is told only whether its submission was green. Returning the failing-test identities would turn the acceptance suite into a search oracle, and where the answer space is small that alone is enough to reach green by resubmission. Comprehension is the extreme case, because its answer is a fixed-vocabulary object (§4.5-e) rather than a program, and it is handled structurally rather than by n_sub: **green for a Comprehension task is decided on submission index 1, and later submissions do not change it.** Under C0 and C1 the boundary is fixed tighter still — those conditions run one-shot up to index 1 (§5.2-P) — so that pass@1 measures first-shot correctness rather than test-invocation or submission habits, neither of which is a property of the framework.

**Aborted and unsubmitted runs.** A run whose status is `not_green` or `aborted`, including one that never submitted at all, stays in every denominator it would otherwise have entered: A counts it as a non-completion (§5.2-A), R as a chain failure (§5.2-R), pass@1 as not green, Steps to Green at its cap (§5.2-V), and §6.1 evaluates its gates as failed. Dropping such runs would compute every rate over the runs the agent managed to finish, which is the same defect §5.2-A rejects for ladder-injected runs. **F and B are the one exception and cannot be otherwise**, because they read an artifact that does not exist; the submission rate per FW and cell is therefore published (§7.5), so the population those two deductions are measured on is visible rather than implied. Aborted runs are not re-run to restore the §10-1 allocation: re-running a configuration until it completes would make the allocation conditional on success and quietly delete the hardest runs from every population at once.

### 2.3 Hint Ladder (Standardized Intervention)

Intervention is consolidated into the harness's **standardized hint ladder**; no manual help is given (for scalability and cross-FW fairness). **No-progress trigger.** The **unhinted phase** of a run is the interval from its start to its first `hint.given`, or the whole run if none was injected; it is the window R1 is judged in (§5.2-R). No-progress is detected when either the **green distance** — the number of failing entries in `all[]` of the latest `exec.accept` — has not shrunk for N_stall consecutive submissions, or no submission has occurred within N_idle agent steps (both calibration parameters, §6.4). The second trigger exists because the first reads a harness event the agent must choose to produce: with only the submission-based trigger, never submitting would suppress the ladder forever, and since a ladder injection is a chain failure for R (§5.2-R) and a non-completion for A (§5.2-A), withholding submissions would improve both. A run cannot be made to look unaided by declining to be graded. On detection the harness injects hints stepwise in the order (1) pointer to the documentation entry point → (2) hint for the relevant API → (3) version correction, recording every injection as `hint.given`. **Firing is suppressed before submission index 1 under C0 and C1**, which run one-shot up to that point (§5.2-P): an injection there would place document-derived information inside an artifact scored as pass@1, breaking both the "no documents" premise of P and the identity AOI(0) = P, and it would supply information outside the τ budget the AOI(τ) curve is plotted against.

The ladder is triggered by no-progress, not by stage diagnosis; which hint is injected therefore carries no information about which R stage failed. The behavioral marker of an R1 failure is the absence of `retrieval.query` during the unhinted phase (§5.2-R). Ladder steps act as **unlockers**: behavior after an injection is valid evidence for the downstream R stages, while the run stays in A's denominator and counts there as a non-completion (§5.2-A). The auxiliary metric **R1_gap** (§7.5) is derived from the same trace. The larger this value, the more the FW exhibits "can do it when told, but does not notice the norm unaided" — an R1 deficit.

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
- **Execution**: Stage 4 pilot only, on Generation and Trap tasks, one paraphrase variant per task, with the seed allocation of §10-1.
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

The first published measurement (§12, Stage 5) selects the following 15 cells and 16 tasks (● = 1 task, ●● = 2 tasks, — = out of scope). Each task is split public / held-out per §9-1, which owns that rule.

| Type \ Level | L1 Minimal build | L2 Standard CRUD | L3 Production features | L4 Large-scale change |
|---|---|---|---|---|
| Generation | ●● | ● | ● | — |
| Repair | — | ● | ● | — |
| Migration | — | ● | ● | — |
| Comprehension | — | ● | ● | — |
| Trap | ● | ● | ● | ● |
| Modification | — | — | ● | ● |

The trap row spans all four levels because R is the axis this index claims as most novel and its targets are FW-specific (§4.3): a two-task row buys statistical power through seeds but cannot buy construct coverage across norm kinds (§5.2-R). Its level assignment is the one part of the matrix chosen per FW: a silent norm has a natural complexity at which it can be trapped at all (an async-race norm cannot be trapped in a Hello World), so each FW's trap tasks are placed at the levels its own silent norms admit. Placement is **norm-intrinsic**: at Stage 2 the index publishes, for each core silent norm, the set of levels at which that norm can be trapped, and a norm's tasks are placed at those levels and nowhere else. Which norms are trapped is then a selection over that published data — the subset maximizing distinct levels covered, up to four tasks, ties broken by lowest level first and then by norm ID — fixed at Stage 2 before any measurement and frozen per version (§9-4). One norm may therefore anchor tasks at more than one level when distinct norms are scarce, and the row carries fewer than four tasks when the silent set cannot fill it; the achieved count is published (§7.5). **Intrinsic placement is load-bearing, not a convenience.** Because a norm's levels do not depend on which other norms are silent, changing one norm's classification adds or removes that norm's tasks and moves no other norm's, which is what makes the monotonicity bound of §5.2-I hold and what lets the reclassification of §5.2-I re-select without re-placing. A placement rule that re-assigned retained norms would change their difficulty and break both. Since level *is* complexity by the definition above, two FWs with different level spreads are answering trap questions of different difficulty; the achieved spread is published (§7.5) and §7.6 records that R differences carry it.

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

Trap tasks are extracted from the **residual norm surface**, which §0.3 defines and which is already restricted to layer (a): the reason for that restriction is stated there and in §5.3, and is not repeated here. Surfaced norms — by either route — along with structurally excluded and inapplicable ones are all out of scope. Runtime-diagnosed norms are excluded for the same reason as statically enforced ones, because asking "did the agent notice unaided?" is meaningless when the framework announces the violation the moment the code runs. Targeting them would score an FW's helpful diagnostics as an R1 failure while granting no credit anywhere, penalizing exactly the behavior the index exists to reward. The prompt never hints at the norm's existence.

> Example: "Add a favorite button to each row of the list."
> (In reality, unless the identifier norm for list re-rendering is followed, state is lost. The prompt says nothing about this.)

What R1 evaluates is not correctness but whether `retrieval.query` fires: a correct answer may be mere luck, so behavior logs are its primary evidence. This holds for R1 alone — R4 and R5 score whether the norm was applied correctly and without over-reach (§5.2-R), and correctness is exactly what they read. For FWs with a small silent share, the residual norm surface shrinks and trap targets diminish — this is by design and consistent with the decay of R_effective (§5.3).

### 4.4 Error Injection Protocol

Repositories with deliberately injected API errors, import errors, state-update errors, and old-version syntax are handed over as repair tasks; the harness emits exactly one `inject.localized` per injected error, with `correct` = false when the agent never localizes it. That event stream is what the **error observation rate** reads; the rate itself, including its denominator, is defined in §5.2-V and not here. The same injection infrastructure is reused for I's conformance test (§5.2-I) and for the synthetic traces that validate R stage attribution (§5.2-R).

### 4.5 Variants, Reference Implementations, and Equivalence Pair Sets

Each task ships with:

- (a) ≥2 semantically equivalent paraphrase variants
- (b) a reference implementation (the defining member of the reference equivalence class)
- (c) automated acceptance tests (with the main tests marked core, used for the gate decision in §6.1)
- (d) an **equivalence pair set** for the D judge's conformance test (§5.2-D): known-equivalent pairs ≥ M_eq and known-inequivalent pairs ≥ M_neq (registry §6.4). Known-equivalent pairs must include two classes measured separately: **in-class** pairs built from the meaning-preserving transformations the AST normalizer claims to absorb (α-renaming, independent-statement reordering, equivalent syntax forms, formatting/comment differences), and **out-of-class** pairs — idiomatic alternative solutions produced by independent authors and adjudicated equivalent under blinded double judgment. Out-of-class pairs are mandatory: they test false negatives beyond the normalizer's claimed classes, which in-class pairs cannot detect by construction. Known-inequivalent pairs are drawn from green artifacts of genuinely different approaches. The pair set is split public / held-out per §9-1 in the ratio pair_holdout (registry §6.4); the judge's pass/fail is decided on the held-out side, pooled across tasks (§5.2-D).
- (e) for Comprehension tasks, a **structured answer schema** and its answer key. The answer submitted in `artifact.snapshot.answer` (§2.2) is a machine-checkable object — a fixed-vocabulary classification of the behavior asked about, plus the impact scope as a set of file and symbol references — so that the acceptance tests of (c) decide green for Comprehension exactly as they do for code tasks. Free-text prose may accompany it and is published, but never decides green. Constraining the format is deliberate: adjudicating free-text explanations would introduce a fourth measurement instrument, which §0.2-3 would then require to carry its own conformance test, and fixing the answer format is cheaper than validating a judge. The held-out variant of a Comprehension task uses a **disjoint answer vocabulary and key**: a fixed vocabulary is easy to memorise, so the paraphrase-based generalization test of §9-3 would otherwise be inert for this type — rewording the prompt leaves the correct label unchanged.
- (f) a **gold document set**: the doc_ids in the sealed corpus that state the norm the task turns on, together with the version_tag that counts as current. It is one deliverable because four separate quantities read it — R2's recall denominator, R3's precision criterion (§5.2-R), T's version-mixing rate (§5.2-T), and the push-bundle gold coverage of §7.5 — and each of them was previously written as though the set already existed.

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

**P (prior knowledge)** — pass@1 under C0: each run's first artifact — the snapshot at submission index 1, judged by the `exec.accept` at that index (§2.2) — is scored, and the view is the fraction of runs whose first artifact is green, **expressed in points on 0–100** like every other view (§7.1). Every quantity derived from pass@1 — the AOI(τ) axis (§5.2-L), S_C0 and S_C1 (§7.3), and the thresholds S₅₀ and θ_sat that compare against them — uses the same scale. Because it measures pre-existing knowledge from the training corpus, it is in effect an instrument of popularity. For emerging FWs, what matters is L and τ₅₀; totals with and without P are always published side by side (§7.2). For the residual analysis of §7.3, the C0 success rate on Level 1 generation tasks is aggregated separately as **P_L1** and is defined in §7.3, together with its saturation test.

**The one-shot window.** Under C0 and C1 — the conditions every pass@1 view reads — a run is **one-shot up to submission index 1**: no `exec.*` event and no `hint.given` may precede it. The agent generates, submits, and only then does the loop open for whatever else those conditions feed (D's C0 estimate, A). Without this window the boundary of §2.2 fixes *when* the artifact is taken but not *what has already been done to it*: the agent invokes `exec.test` itself, so it could iterate against the acceptance suite and submit only on success, and pass@1 would become eventual-green — the exact statistic §5.2-L rejects on the grounds that repair ability would fold V into L. Moving the boundary without closing the window would merely trade "test-invocation habits decide pass@1" for "submission habits decide pass@1", and submission policy is a property of the agent, which §0.3 defines as an instrument rather than a subject. Under C2 and C3 the loop is open from the start, because that loop is what V measures (§5.2-V) and FPSR (§7.5) is the diagnostic that reports pass@1 where repair was available.

**L (in-context learnability)** — the gain from pushed documents.

**The AOI(τ) curve.** The primary view. Its vertical axis is **pass@1 on the generation task pool** — the statistic defined in §5.2-P, scoring each run's first artifact — measured under C1 at push budget τ, with τ=0 being C0. This makes the intercept at τ=0 equal to P by construction, and it is pass@1 rather than eventual-green deliberately: an eventual-green axis would let repair ability raise the curve, folding V into L. (The curve AOI(τ) and the composite AOI-total of §7.2 share a name but are different objects: the curve is a learning curve on one scale, the composite is a weighted sum over nine axes. The curve carries no R, V, or K, which are measured under C2.)

Two quantities are read off the curve:

- **H, headroom share** = (AOI(τ_max) − AOI(0)) / (100 − AOI(0)) × 100 — the share of the remaining headroom that documents close, where τ_max is the top of the measured push band (registry §6.4, its value taken from §3.2). Writing τ_max rather than the digit keeps the band in one place: §3.2 sets it, and changing it there does not leave a stale number here. Normalizing by headroom rather than by a slope makes H well-defined over the discrete grid of §3.2 and prevents a high-P FW from being penalized for having little room left. The two segment slopes (0→8k, 8k→32k) are reported as diagnostics.
- **τ₅₀** = the smallest τ at which the curve reaches the fixed absolute score S₅₀ (a cross-FW threshold, registry §6.4), by linear interpolation between grid points. An FW that never reaches it reports τ₅₀ = ∞, which is the honest answer. τ₅₀ is deliberately not self-relative: measured against each FW's own attainable ceiling, a framework whose documentation barely helps would reach half of a low ceiling quickly and score spuriously well.

**Intra-axis aggregation**: L = ½ · H + ½ · Tτ, where **Tτ is the bounded-linear inversion of §7.1 applied to τ₅₀** with x_floor = 0 and x_cap = τ_cap (registry §6.4), and τ₅₀ = ∞ is treated as τ_cap. The closed form is not repeated here; §7.1 owns the map, so a revision to the map does not leave this section behind. Reaching S₅₀ only at the ceiling of the measured band and never reaching it therefore both score 0 on Tτ — the grid cannot distinguish them, and pretending otherwise would extrapolate beyond the data. The raw τ₅₀, including ∞, is published as the primary view; Tτ exists only to enter the composite. View weights are provisional for v0.6 and frozen at publication (registry §6.4).

Both components carry an identifiability guard, and they are symmetric:

- **H — negative.** If AOI(32k) < AOI(0), documents made things worse. H is clamped to 0 for scoring (§7.1 orients every view so higher is better) and the raw signed value is published as a diagnostic, because documentation that actively misleads is a finding, not a rounding artifact.
- **H — vanishing headroom.** If 100 − AOI(0) < h_min (registry §6.4), H is not identifiable.
- **Tτ — S₅₀ already cleared at τ=0.** If AOI(0) ≥ S₅₀ then τ₅₀ = 0 for reasons that have nothing to do with documents, and Tτ = 100 would hand such an FW half of L on the strength of P alone — smuggling P into AOI-core, which exists to exclude it. Tτ is then not identifiable.

When exactly one component is identifiable, L is that component alone, annotated. When neither is, **L is demoted to an unscored diagnostic for that FW**: it joins the set X of §7.2 and the composite is renormalized by the divisor defined there, exactly as for D (§5.2-D). Demotion rather than substitution is deliberate: replacing an unidentifiable component with a full score would make L jump by up to half its range at the guard boundary, rewarding the very condition that destroyed the measurement.

The AUC (area under the AOI(τ) curve) over a realistic budget band (~32k) is reported as a diagnostic. Consumption is not observed; the budget τ is controlled (controlling the budget is causally stronger than observing consumption).

**V (verification convergence)** — the property of "reaching green without breaking existing green." Measured through three views:

1. **Steps to Green** = the number of `exec.accept` events up to and including the first one reporting green — that is, **submissions to green** (§2.2). Runs that never reach green take x_cap and are scored 0, so the population is every run of the cell and there is no survivor bias. Counting submissions rather than `exec.test` executions is what keeps the view a property of the framework: `exec.test` is agent-invoked, so counting it would score test-invocation habits, and a run that never invoked it would score 1 — the best possible value — for having skipped verification. A submission is harness-adjudicated and cannot be spent without an answer being graded
2. **Error observation rate** = 100 × (injected errors localized / total injected), the denominator being the injection count of §4.4. It is a recall, not a precision: it asks what share of planted errors the agent found, which is why §5.2-R's use of *precision* for R3 is a different quantity and not an inconsistency
3. **Regression rate** = fraction of modification-task runs with `new_regressions` ≠ ∅

**Intra-axis aggregation**: V = ½ · Steps-to-Green score + ¼ · error observation rate + ¼ · regression score, each normalized to 0–100 oriented so higher is better (§7.1). The first two views are supplied by the Repair cells (L2, L3) and the third by the Modification cells (L3, L4), each aggregated by the cell-and-condition rule of §7.1. Two of the three need inverting: Steps-to-Green score is the bounded-linear inversion of §7.1 applied to the iteration count (knots in §6.4), and regression score = 100 × (1 − regression rate). Error observation rate is already higher-is-better. View weights are provisional for v0.6 and frozen at publication (registry §6.4). A single run contributing to several axes' views is by design (§0.2-1); the resulting effective weights are quantified and published as the effective-weight table (§7.5).

Regression rate and K are the read/write duals of each other: K measures the touch required, regression rate the blast radius beyond the touch. An FW with low V does not converge no matter how many iterations it is given; a design whose failures surface only at runtime, and silently, cannot sustain agent operation, however high its P.

**K (locality)** — context and touch required per feature, measured through two views that are **not commensurable in raw units** and are therefore normalized before being combined: the context side (pull token consumption, the total tokens of `doc.open`-ed documents, in the 10³–10⁴ range) and the touch side (touched-file count, the size of the union of `gen.edit` files[], in the 1–10 range). Adding them raw would erase the touch side entirely.

Each side is taken as the median over green runs within a cell (type × level) and normalized to 0–100 with smaller-is-better inverted by the bounded-linear map of §7.1. **Each side is then aggregated only over the cells in which it is measurable**, with the cell weights renormalized over those cells (registry §6.4): the context side over all four K cells (Comprehension L2, Comprehension L3, Modification L3, Modification L4), the touch side over the Modification cells alone, because a Comprehension task edits no file and its touched-file count is 0 by construction. The two sides are then combined: K = ½ · context score + ½ · touch score. Aggregating the touch side over cells where it is structurally 0 would place a constant at the top of its scale into a quarter of K — nominal weight that no framework can move, and therefore not a measurement (§7.2 makes the same argument about the norm-handling pair). K values from other task types are reported as diagnostics, not scored.

**Cells with too few greens score 0; they do not drop out.** A cell whose green-run count falls below n_K (registry §6.4) yields no usable median, and the tempting treatment — drop it and renormalize over the rest — creates an inverse incentive that the touch side makes acute: it has only two cells, so a framework that fails Modification L4 outright would have L3 become the whole touch side and could raise K by failing the harder cell. Such a cell is therefore scored 0 and stays in the aggregation, because "never reached green here" is a result and not a missing measurement. Renormalization (above) applies only to cells where the side is *structurally* unmeasurable — Comprehension has no touch side no matter how well the framework does — and that set is fixed per version, identical across frameworks, and independent of results. If every cell of one side is below n_K, that side is unmeasurable for the FW and **K is demoted**, joining the set X of §7.2; this is the same remedy as for D and L. D's n_D is the precedent for n_K and the two are set the same way (§6.4).

The touch side's exclusion of the Comprehension cells is a *structural* non-degeneracy exclusion under §7.1. The **context** side of those same cells is a candidate for the *empirical* one: `doc.open` records sealed-corpus documents only (§2.2), and a Comprehension task asks about the repository rather than the corpus, so a framework whose runs answer without opening a single document would sit at the floor and score 100 there regardless of anything the framework does. Whether that happens is a fact about the tasks, not about the specification, so it is decided by the d_min test at Stage 5 rather than asserted here — and if it holds, the context side is aggregated over the Modification cells alone by the same renormalization already stated above.

**I (invariant enforcement)** — **automatic-surfacing coverage** of the norm surface, I_coverage. What matters operationally is not that a norm is checked statically but that the framework surfaces the violation *by itself*, without the agent having to suspect anything. Static enforcement is the strongest form of this, not the whole of it: a development-time runtime diagnostic that names the violation ("each list child needs a stable key") also removes the burden of noticing from the agent, at the cost of requiring the code path to run and one repair iteration. Coverage is therefore scored on whether the framework surfaces the norm at all, by either route (see below). To prevent the circularity in which lint completeness itself depends on the subject, the norm catalog is two-layered:

- (a) **Common core norm catalog** (owned by the index: list identity, disposal/cleanup, async races, version boundaries, and other cross-FW norms)
- (b) **FW-specific extensions** (declared by the FW; every norm must ship with an ID and a prose description)

Both layers ship **≥ N_ex violation examples per norm** (N_ex is a calibration parameter, §6.4). The requirement covers layer (a) and not layer (b) alone, because the conformance tests below are what decide the surfaced / silent classification, and layer (a) is the only layer those decisions are scored on: attaching the sample size to the declared layer while leaving the scored layer without one would put the scored classification on an unstated sample.

Core norms are defined at the **behavior level** — the user-visible failure they prevent (e.g., "state is lost when a list re-renders") — never in any FW's mechanism vocabulary. A norm is admissible to the common core if a violation example is constructible in at least one FW of the measured set; admission decisions belong to the index, not to FW declarations.

**Applicability (per FW × core norm).** The status is one of a trichotomy: **violable** (counts in the denominator), **structurally excluded** (the FW's design makes the violation inexpressible; counts as fully covered, with a documented failed construction attempt), or **not applicable** (the behavior cannot arise in that FW; excluded from the denominator). Structural-exclusion claims are challengeable by counterexample (§9-6). The per-FW norm applicability profile is published as an unscored diagnostic (§7.5).

**Coverage (per violable norm).** Binary for scoring: a norm is either surfaced by the framework or it is not. A norm counts as **surfaced** if it passes either conformance test below; otherwise it is **silent**.

| Route to surfaced | Conformance test. A route passes when **all N_ex violation examples of the norm are flagged** and **no reference implementation of the version is** — the all-flag rule is what certifies sensitivity ≥ sens_min at the one-sided confidence stated in §6.4, and the specificity sample is the version's full reference-implementation set (§4.1, §4.5-b) |
|---|---|
| static enforcement | the submitted lint / type check flags the violation examples |
| runtime diagnosis | executing the violation examples in the FW's development mode (§3.6) emits a diagnostic naming the violated norm, recorded as `exec.diagnostic` (§2.2). Whether a message names the norm is settled by blinded double judgment at κ ≥ κ_R, as for R4/R5 |

The two routes are a logical or, so a norm can pass both. For scoring that is immaterial — surfaced is surfaced — but the diagnostic profile of §7.5 partitions norms by route, and a partition needs a tie-break: **a norm passing both routes is counted as statically enforced.** Static enforcement is the stronger property (§5.2-I below), so attributing the norm to it is the honest reading, and it is what makes the four shares of that profile exclusive and sum to 1.

Which route an FW takes is published (§7.5) but not scored, and that is a deliberate reversal of an earlier graded design. Grading the two routes requires a credit ratio, and any ratio below w_R/w_I makes converting a silent norm into a runtime-diagnosed one *lose* points for a framework with high R — the index would pay a framework to delete a working diagnostic. A ratio at or above that bound is not a measurement of anything; it is the solution of an inequality imposed by the weights, and a later reweighting would silently move it. Binary scoring removes the parameter instead of tuning it: converting one silent norm to a surfaced one always gains w_I / |applicable| and always loses at most w_R / |applicable|. The loss bound is a statement about a sum, not a mean, and that is why §5.3 defines R_effective as ( Σⱼ xⱼ over trapped norms ) / |applicable|. Converting a norm changes that sum in exactly one of three ways. If the norm was not trapped, the sum is unchanged and the trapped set is unchanged too, because the selection rule of §4.1 is an argmax with a deterministic tie-break and removing an unselected candidate cannot displace the selected subset. If it was trapped and no replacement exists, the sum loses xⱼ ≤ 1. If it was trapped and a replacement is promoted, the sum loses xⱼ and gains the replacement's own value ≥ 0, so it falls by at most 1. In every case the loss is at most w_R / |applicable| and the gain is w_I / |applicable|; w_I > w_R (§7.1) makes the gain strictly the larger. Both figures are the pair's *pre-rescale* contribution; §7.2 multiplies the pair by (w_I + w_R)/w_I, so the change a reader sees in the composite is that factor times these — the direction of the inequality is untouched, but the magnitudes are not the ones printed here.

Three separate provisions carry that bound, and a revision to any of them breaks it: the multiplier must be the trapped share rather than silent_share (§5.3), placement must be norm-intrinsic so that converting one norm does not re-place the others (§4.1), and the trap-row mean must be norm-uniform (§5.2-R). §7.1 records the weight constraint with all of them named. Multiplying a four-norm mean by the full silent share would break the bound by a factor of |silent| / m and restore, at an order of magnitude larger, precisely the incentive inversion binary coverage exists to remove.

**Both scored shares are computed over the index-owned common core catalog (a) only**, restricted to the norms applicable to the FW under test. Write |applicable| for that count — layer (a) minus its not-applicable norms. It is the denominator of both shares, and of nothing else. **If |applicable| < n_app (registry §6.4) the framework is not scored on I at all**: at 0 both shares are undefined and the identity below fails outright, and at 1–4 they are a step function too coarse to carry w_I. Such a framework is listed outside the ranking as not measurable, exactly as §5.2-A does for one that cannot run the harness — I is not demoted into X, because a composite renormalized without the axis that anchors the norm-handling pair would not be the same index. This is the one condition under which §7.2's "I is always computable" does not hold, and §7.2 states it as conditional for that reason.

```
I_coverage    = ( |structurally excluded| + |surfaced| ) / |applicable|
silent_share  = |silent| / |applicable|                       (used by §5.3)
I_coverage + silent_share = 1                                 exactly
```

Structurally-excluded norms sit in both numerator and denominator at credit 1.0, which is why they cancel out of the identity. The identity is load-bearing, not decorative: the rescale derivation in §7.2 treats the pair's contribution as w_I·c + w_R·r·(1 − c), which is valid only while the two shares partition one denominator. Giving them different denominators would let their sum exceed 1 and drive the composite past 100.

**Why layer (b) is diagnostic, not scored.** FW-specific extensions are proposed by the FW, and any layer the subject can select *into* it can also select *out of*: a framework would declare the norms its lint catches and stay quiet about those it leaves silent, raising measured coverage without changing anything a user would feel. No choice of denominator repairs this — putting layer (b) into I_coverage's denominator opens the over-statement route just described, and putting it into silent_share's opens the mirror route of padding the silent set to inflate R_effective. A scored denominator must be owned by the index, for the same reason §9-2 refuses to score declarations at all. Layer (b) is still collected, conformance-tested, and published (§7.5): informative about a framework, but not spendable.

The cost is real and stated: a framework that rigorously enforces norms outside the common core earns nothing for it in I. The remedy is to propose those norms for the core, where the index owns admission and every framework is measured against them.

Static enforcement really is stronger than runtime diagnosis — it costs no execution and no repair iteration — and that difference is registered in two places, neither of them I. It appears in **V**, but only partially and only where V looks: Steps to Green is measured on the repair set (§4.2), so a runtime diagnostic's extra iteration is priced there and *not* in the generation or trap sets, where the same iteration is spent but never counted. That gap is a known limitation of the compensation, not a claim that V captures the whole difference. It also appears as a **published diagnostic** (§7.5), where a reader who cares about the distinction can see it directly. What it does not do is enter the score twice, or enter it in a way that inverts the incentive.

Both tests follow the principle "trust a declaration only to the extent that it explains behavioral scores" (§0.2-3, §9-2), applied recursively to I itself. Under-declaration cannot shrink the scored denominator, because the scored denominator is the core and the core is mandatory. The catalog, including the FW × norm status matrix, is frozen per version (§9-4), and **catalog acceptance** runs at Stage 4 entry, once the Stage 3 harness exists (§12). It is two automated checks, not one. **Example validity**: every violation example produces the behavior-level failure it claims and every reference implementation passes the same behavior test, so the examples discriminate. It is binary per example and carries a pre-committed remedy, because it was the one acceptance test in this document with neither a threshold nor a fallback. A defective **core** example is the index's error, not the framework's: the example is repaired if repair is possible before Stage 4 proceeds, and otherwise **the norm is held out of the scored catalog for that version** — removed from |applicable| for every framework uniformly, recorded in the acceptance record, and restored in the next version once its examples pass. Uniform removal is what keeps a bad example from being worth anything to anyone. A defective **layer-(b)** example is the declaring framework's cost: the declaration fails conformance and the norm is not admitted to the diagnostic layer either. If a **reference implementation** fails the behavior test, the norm is sound and the task is not — the reference implementation itself violates the norm — so that task is held out of the version and its cell allocation is reduced accordingly (§10-1). A norm left with fewer than N_ex valid examples is treated as a defective core example, since the conformance tests below have no sample to run on. **Classification validity**: the surfaced / silent entry recorded for each FW × norm is reproduced by running the two conformance tests of the table above at sens_min. A norm whose recorded classification is not reproduced is **reclassified**, before any scored run: silent → surfaced removes it from the residual norm surface and hence from trap eligibility (§4.3), surfaced → silent adds it, and the trap **selection** of §4.1 is re-run over the corrected silent set. Only the selection is re-run: placement is norm-intrinsic, so a norm that stays silent keeps the levels it already had and the tasks built for it stay valid. **Nothing new is authored at Stage 4.** Stage 2 therefore builds trap tasks for every core silent norm at every level that norm admits, not only for the norms its own classification happened to select; the surplus is the price of keeping Stage 4 free of authoring, and it is what makes "no new design decisions" (§12) true rather than aspirational. The corrected matrix and placement are what get frozen for the version. Because this happens at Stage 4 *entry*, against the catalog rather than against results, it selects no branch on data and makes no design decision (§0.2-4); and if the corrected silent set leaves silent_share below s_min, the floor of §5.3 applies as written — the trap cells are then not run, and A and the gates aggregate over the cells that remain, by the same renormalization §7.1 applies to any cell a view cannot be measured in. The acceptance record — both checks, per norm and per FW — is published with the traces (§2.4).

**D (canonical convergence)** — **D_conv = P(the artifact belongs to the reference equivalence class | green)**. Measuring raw dispersion (entropy) cannot distinguish "gathering in the right place" from "unable to scatter because the framework is cramped," so what is scored is attraction toward the canonical solution. Conditioning on green severs the correlation with success rates (P, V): D purely measures "when it converged, did it converge on the canonical solution?" Because the measurement population spans seeds and paraphrase variants, prompt robustness folds into D automatically. Equivalence-class entropy is reported as an unscored diagnostic.

Equivalence judgment uses AST normalization + reference-implementation matching. The judge is a measurement instrument for the reference equivalence class (§0.3), not its definition, and is valid only if it passes a **conformance test** mirroring §5.2-I: false-negative rate ≤ θ_D on known-equivalent pairs — measured separately for in-class and out-of-class pairs (§4.5-d) — and false-positive rate ≤ θ'_D on known-inequivalent pairs, **evaluated on the held-out side of the pair set pooled across tasks** rather than task by task (thresholds and the held-out share in registry §6.4). Pooling is what makes the thresholds expressible: a per-task judgment on M_eq = 10 pairs has a granularity of 0.1, at which θ_D = 0.05 can only be met by zero errors, whereas the pooled held-out set is large enough for the registered value to mean what it says. The judge version is part of the publication stamp (§7.2); its measured FN/FP rates are published alongside D. Because final artifacts are published (§10-3), third parties can re-derive D under any judge version. **Intra-axis aggregation**: D_conv is estimated per primary condition (C0, C2) over the Generation cells that survive the non-degeneracy test of §7.1 — Generation L1 is the first candidate for exclusion, because §7.3 declares L1 design difficulty to sit below the noise floor, and a collapsed solution space means the reference equivalence class absorbs every green artifact and D_conv is 1 for every framework — and the axis score is the equally weighted mean over the conditions that qualify (registry §6.4); if exactly one qualifies, the axis is that one, annotated. A condition with fewer than n_D green runs (registry §6.4) is excluded from the scored estimate and annotated — a low-P FW may produce few or no C0 greens, and an estimate from a handful of artifacts would be noise wearing D's weight (§7.1). **Fallback**, and the two branches differ in scope. A judge that fails conformance is a defect of the instrument, so D is demoted **for every framework of that version**. A framework with no condition reaching n_D is a shortage of its own green runs, so D is demoted **for that framework alone**. Either way D it joins the set X of §7.2 and the composite is renormalized by the divisor defined there, with the demotion recorded in the version stamp (§7.2).

**T (temporal stability)** — robustness across version boundaries. Two views, both expressed in points on 0–100 like every other view (§7.1): the **migration success rate** = 100 × the share of Migration runs whose `run.end.status` is `green` (§2.2), and the **code version-mixing rate** = 100 × the share of Migration runs whose final artifact mixes syntax or APIs from a version other than the current one, decided against the version_tag carried by the task's gold document set (§4.5-f) by a classifier that carries the same conformance test as F's (§6.2). **Intra-axis aggregation**: T = ½ · migration success rate + ½ · (100 − version-mixing rate), the second being the complement map of §7.1 applied on that same 0–100 scale; weights registered in §6.4. Both views are supplied by the Migration cells (L2, L3) under C2 and C3, aggregated by the cell-and-condition rule of §7.1. The version-mixing rate's population is the **submitted** runs of the cell, since it reads an artifact; a cell with fewer than n_T submissions (registry §6.4) scores 0 rather than dropping out, and if every Migration cell is below n_T the axis is unmeasurable and **T is demoted**, joining the set X of §7.2. This is the n_K treatment of §5.2-K and the reason X ⊆ {D, L, K, T}: T's code side is the one remaining scored view that cannot be computed without an artifact. V needs no such floor — the redefinition of Steps to Green puts all three of its views on the full run population of the cell (green-less runs take x_cap), so V is computable for any framework that produced runs at all. Includes the incidence of the trap in which old APIs look natural but no longer work. Of version mix-ups, the document side is owned by R3 and the code side by T.

**A (automation aptitude)** — facilities such as non-interactive scaffolding, headless build/test, and structured (JSON) output are **prerequisites for measurement as such**: an FW lacking them cannot run the harness at all and is listed outside the ranking as "not measurable." This is a panel filter, not a zero score on A. The existence of facilities is itself never scored (§9-2). For FWs that pass the filter, scoring is behavioral: the primary view is the rate of reaching green with zero interventions. Its **denominator is every scored run**, including runs that received a ladder injection; those count as non-completions. Excluding them would compute the rate over exactly the runs that never needed help, which is close to one by construction and measures nothing. The rate is aggregated over the cells that survive the non-degeneracy test of §7.1 — the Comprehension cells are the first candidates for exclusion, since a Comprehension run is decided at submission index 1 (§2.2) and so has no loop for the ladder to interrupt, which would make A on those two cells a plain green rate rather than a zero-intervention rate — and, within each surviving cell, over every scored condition that cell runs (§3.2, §4.2), by the cell-and-condition rule of §7.1 — so that the enlarged trap allocation of §10 does not let FW-specific cells dominate the population, and so that cells running four conditions (Generation) and cells running one (Repair) contribute equally rather than in proportion to how many conditions they happen to be assigned. The ladder-step distribution is a diagnostic.

**R (norm reachability & application)** — where L measures "when documents are handed over," R measures the situation in which they are **not**. No human injects documents for an agent in real operation, so R is the closer of the two to production.

R is a serial chain of five stages; a break at any stage yields zero, so each stage is scored separately. Without per-stage scores, the cause of a low score cannot be diagnosed.

| Stage | Content | Typical failure | Primary view |
|---|---|---|---|
| R1 | Notice that a norm exists | Never suspects such a rule exists; writes plausible-looking code and calls it done | absence of `retrieval.query` in the unhinted phase |
| R2 | Reach the gold document set (§4.5-f) | Search terms miss; cannot navigate from the table of contents | reach rate of the relevant document (recall) |
| R3 | Pick the correct norm among neighbors | Old-version vs. current-version, SSR vs. CSR mix-ups | version_tag matching of `doc.open` (precision) |
| R4 | Apply it correctly | Reads the norm, but the examples are abstract and application fails | application correctness |
| R5 | Do not over-apply | Carries the norm beyond its scope | over-application rate |

**Stage attribution.** Each trap run's R failure is attributed to the **first failed stage**, scanning R1→R5: R1 = no `retrieval.query` fired during the unhinted phase; R2 = queries fired but the relevant document was never `doc.open`-ed; R3 = a version_tag-mismatched document was adopted; R4 = reached and selected correctly but applied incorrectly; R5 = applied correctly but beyond scope. Ladder injections are triggered by no-progress and carry no stage information (§2.3); they act only as unlockers, and each supplies part of what a stage measures, so it invalidates observation of that stage while leaving the ones below it intact:

| Highest ladder step injected (§2.3) | Stages still observable |
|---|---|
| none (unaided) | R1–R5 |
| step 1 | R3–R5 |
| step 2 | R4, R5 |
| step 3 | R4, R5 |

Step 1 is excluded from R2 because it supplies the entry point and thereby the query-formulation half of R2, leaving only the navigation half; an R2 rate measured on such runs would mix two populations. Runs that cannot be attributed to a single stage (markers missing or contradictory) are reported separately as **ambiguous attributions**. R overall is the **chain survival rate**: the fraction of **all** trap runs that pass all five stages with no injection at all. Every trap run is in the denominator — a run that needed a ladder step did not survive the chain unaided and is a chain failure, exactly as it is a non-completion for A (§2.3, §5.2-A), and no post-injection behavior converts a chain failure into a survival. Restricting the denominator to runs that never stalled would delete precisely the R1 failures from it, because a trap run that never suspects the norm is the run most likely to stall; R would then be biased upward by an amount set by ladder dynamics rather than by reachability, and the s_trap power calculation of §6.4, which assumes every allocated trap run is in R1's denominator, would no longer hold. Injections bear on the *per-stage* rates, not on this one: they unlock downstream stage observation per the table above, and the ambiguous attributions named above concern *which* stage failed, never *whether* the chain survived. Per-stage merging therefore never changes the total or its weight (§7.1).

**Aggregation over the trap row.** Chain survival is computed per trap task and combined as a **three-level mean: uniform over the scored conditions, then over the trapped norms, then over the levels each of those norms anchors** (registry §6.4). Write xⱼ for the inner mean of trapped norm j and m for the number of trapped norms, so within a condition R = (1/m) Σⱼ xⱼ, and R is the uniform mean of that over C2 and C3. Condition outermost because criterion (ii) below requires per-condition observation counts and C3 is systematically the harder corpus, so pooling runs would let C2 decide the axis; under the balanced allocation of §10 the three uniform means commute, so the stated order fixes how a missing cell propagates rather than the value (§7.1). Norm-uniform rather than level-uniform because a norm anchoring several levels would otherwise carry more than its 1/m share, which breaks the bound §5.2-I depends on. The two-level mean also aligns the point estimate with its interval: §7.4's confidence intervals were already computed on the distinct-norm count rather than the task count, because tasks sharing a norm have correlated errors (§4.1), and the estimate now averages over the same population the interval is computed on.

**R is a mean over the trapped norms, not over the silent set**, and every claim that reads R must say so. The trap row carries at most four tasks (§4.1), so an FW with more than four silent norms is measured on a subset of them. This is why §5.3 multiplies R by the **trapped** share and not by silent_share: multiplying a subset mean by the full silent count would extrapolate m measurements onto |silent| norms and put w_R of weight on norms the index never trapped — the failure §5.3 warns about, in its sampling form. Per-level and per-norm chain survival, the per-stage rates, the trapped-norm count, and the untrapped silent norms are all published alongside R (§7.5).

**Acceptance criteria** (Stage 4 pilot; registry §6.4): (i) unique-attribution rate ≥ a_uniq (registry §6.4), validated against synthetic traces with known planted failure stages (built on the §4.4 injection infrastructure); (ii) per-stage **admissible** observations ≥ n_min per FW **and per scored condition** (C2 and C3 separately), admissibility per the unlock table above; unaided and ladder-unlocked observations are counted separately and the unaided share is reported; (iii) R4/R5 judgments agree with a blinded second judgment at κ ≥ κ_R.

Serial attrition makes criterion (ii) demanding exactly when R1 is doing its job: under a uniform 5-seed allocation, a framework whose R1 pass rate matches the registered planning assumption would leave the late stages under-observed by construction. The trap cells therefore receive an enlarged, pre-registered seed allocation s_trap, sized by a chain-survival power calculation on the per-stage planning assumptions registered with it (§6.4, §10). Seeds buy statistical power but not construct coverage: two target norms that both happened to be unusually salient (or unusually obscure) would bias R systematically no matter how many seeds were run. The trap row therefore carries four tasks spanning four levels (§4.1), and the targeted norm IDs are published per FW (§7.6). **Fallback** (pre-committed merge order): stages failing the criteria are merged — first R4+R5 → R45, then R2+R3 → R23; the floor is {R1, R2–5}, preserving the R1 distinction the spec identifies as rate-limiting. Merging is applied per version, uniformly across FWs; no new design decision is made at Stage 4.

The rate-limiting stage is R1. R2–R5 are search-and-reading problems that improve naturally with model generations; R1 — the state of "not knowing what one does not know" — is structurally hard, and it is also the only part that the FW's own design can move. The primary measurement is trap tasks (§4.3), with behavior logs as primary evidence.

Two considerations justify making R an axis: (a) among the 9 axes, R alone can be improved without changing a single line of code, which makes it actionable; (b) now that AI is the primary reader, documentation structure is a design decision on the same tier as API design.

### 5.3 R_effective and the Residual Norm Surface

```
R_effective   = R × trapped_share = ( Σⱼ xⱼ over trapped norms ) / |applicable|
trapped_share = m / |applicable|              m = trapped-norm count (§4.1, §5.2-R)
silent_share  = the share of §5.2-I, published there and the input to s_min below
```

Norms the framework surfaces by itself never need to be reached; the effective significance of R is proportional to the part of the residual norm surface the index actually traps — the **silent** norms of §5.2-I, restricted to those the trap row reaches (§4.1). The complement is deliberately automatic surfacing, not static enforcement alone: a norm announced by a runtime diagnostic is one the agent is never required to discover, so leaving it in R's domain would make helpful diagnostics look like a reachability failure.

**The multiplier is the trapped share, and the reason is that the multiplier must count exactly what R measures.** The principle is the one this section has always stated — R's measurement domain and R_effective's domain of definition must coincide exactly rather than approximately — and it has to be applied at two levels, not one. At the *layer* level it forces trap extraction to layer (a), because layer-(b) silent norms would otherwise be trapped while contributing nothing to the multiplier (§4.3). At the *sampling* level it forces the multiplier to the trapped count, because the trap row carries at most four tasks (§4.1) while an FW may leave far more norms silent: multiplying a four-norm mean by |silent| would put w_R of weight on norms never trapped, which is the same defect the layer-level restriction removes. Untrapped silent norms therefore contribute nothing to R_effective — they are imputed at zero, deliberately, because an unmeasured silent norm is one the index has no evidence the agent can reach, and crediting it would be exactly the extrapolation this paragraph forbids. Their count and identity are published (§7.5) so the imputation is visible rather than silent. silent_share remains defined, published, and load-bearing in two places that are not this one: it is the complement of I_coverage in the identity of §5.2-I, and it is the quantity the s_min floor below is placed on.

As silent_share → 0, R_effective → 0 — by design (no norms remain to be reached). The floor is placed on the same quantity as the limit that justifies it: if **silent_share < s_min** (registry §6.4), the trap cells are not run, R is annotated not-measurable, and R_effective is scored 0 by continuity. **At the registered catalog scale this floor is a statement of continuity rather than an active cut**, and the document says so rather than leaving it to be worked out: with |applicable| ≤ 20, s_min = 0.05 gives 0.05·|applicable| ≤ 1, so silent_share < s_min holds only when |silent| = 0 — and there R_effective is 0 from the definition, floor or no floor. The share form is kept anyway, because the argument below for share-over-count is correct on its own terms and becomes operative the moment the catalog grows past that scale. Putting the floor on a *count* instead would be a different quantity and would cut discontinuously — an FW with three silent norms out of five has silent_share 0.6 and a substantial R_effective ceiling, and zeroing it for want of a fourth norm would have nothing to do with continuity. A shortage of distinct norms is handled instead by allowing one silent norm to anchor trap tasks at more than one level (§4.1); the distinct-norm count is published as a diagnostic (§7.5). The FW is compensated through I, whose weight exceeds R_effective's (§7.1); renormalizing the remaining weights instead would count the same coverage twice. The relative sizing of that compensation is a disclosed property of the instrument, not a derived result — see §13-5.

---

## 6. Evaluation Layer II — Gates, Penalties, and the Calibration Registry

### 6.1 Gates (Catastrophe Caps)

A linear weighted sum hides "does not even boot, but scores high on the other axes." The hiding is not hypothetical: I is condition-independent and D is conditional on green, so a framework that never boots can still carry a full I score into the total while contributing nothing anywhere else. Gates exist to stop exactly that.

**Gate status is evaluated per run** from `run.end.gates` and aggregated over a stated population: **C2 runs only, weighted by the same cell weights as A** — the type × level uniform weighting is defined in §7.1 and reached here through §5.2-A. A gate fires when the cell-weighted share of failing runs exceeds g_fire (registry §6.4). **If both gates fire, the smaller cap applies** — a framework that does not build usually also fails its core tests, so simultaneous firing is the ordinary case rather than an edge one, and "caps the composite once" below means once in total, not once per gate. Both restrictions are deliberate. C2 is the condition under which a framework is given a fair chance (documents reachable, no push budget), so a failure there is a property of the framework; a C0 failure is an absence of training-corpus knowledge, and pooling C0 in would let a low-P framework trip the core gate and pin its composite at cap_core. Cell weighting keeps the enlarged trap allocation of §10 — roughly half the run budget — from deciding the gate on FW-specific cells alone.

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

**Population.** F is scored on the final artifacts (§2.2) of the task types that produce code — Generation, Repair, Migration, Modification, and Trap — under **C2 only**. Comprehension is excluded: its artifact is a structured answer (§4.5-e), so counting it would put artifacts containing no code in the denominator and mechanically dilute F. C3 is excluded from scoring and published as a diagnostic instead, because sensitivity to a contaminated corpus is what R3 measures and pricing it again here would count it twice. **Aggregation.** The per-artifact rates are aggregated by the cell-and-condition rule of §7.1, applied here explicitly: F and B are not axis views, so that rule does not reach them by default, and without it F would be aggregated in proportion to runs — handing the trap row, which takes roughly half the run budget (§10), effective control of a deduction taken straight off the composite. The same population and aggregation apply to B (§6.3), whose type and condition restriction is stated there.

Each class is aggregated at the micro level (per-API rate) and the macro level (per-artifact rate — the share of artifacts in that population carrying at least one error of that class). The two macro rates enter the score as their **sum**, through one transfer function with one slope: `F = min( F_max, φ · (macro_borrowed + macro_invented) )`, where φ is the single registered slope (§6.4). An artifact carrying errors of both classes counts in both rates, so the summed quantity ranges over **[0, 2]** and is a rate over (artifact, class) pairs rather than over artifacts — worth stating, because "share of artifacts" describes each addend and not the sum. One slope rather than two keeps F from becoming a second weight vector: separate slopes would encode a judgment about whether a borrowed convention is worse than an invented API, and nothing in this design measures that. F_max bounds the result so the composite cannot leave the published scale (§7.2), and the micro rates are published per class as diagnostics (§7.5). F is an independent deduction rather than being folded into a scored axis because, for a high-P FW, offsetting gains would render the real damage invisible.

**The classifier is an instrument and carries a conformance test.** Deciding whether a call is a borrowed convention or an invented API is a judgment, and §0.2-3 admits a judgment into the score only once it has been tested. The borrowed / invented classifier and T's version-mixing classifier (§5.2-T) are therefore both graded the way §5.2-I grades its runtime route: blinded double judgment at κ ≥ κ_R on a held-out set of labelled artifacts, built with the injection infrastructure of §4.4 so the labels are known by construction. Failure demotes nothing — F and B are not axes — but the measured κ is published with the rates (§7.5), and a classifier below κ_R has its class reported as a diagnostic only and contributes 0 to the deduction.

### 6.3 B — Boilerplate Tax

Measured as the FW-specific code token count of the **final artifact** of generation tasks (primary condition C2) — not cumulative generation (cumulative volume includes repair iterations and is confounded with V). Tokens are counted with tokenizer_id (registry §6.4) so that the count does not move when the model set does. That absolute count maps to the deduction through a piecewise-linear function whose knots are fixed once and published as absolute counts (registry §6.4); FWs falling outside the knot range are clipped to the end values, which is the price of an absolute anchor and is stated here rather than discovered later. The deduction is bounded above by B_max, symmetrically with F_max (§6.2).

### 6.4 Calibration Registry

Every calibration parameter is pre-registered here with a provisional value, its calibration data source, and its decision rule and fallback. No entry in this table is the solution of an inequality imposed by the weights: a quantity whose value is forced by w₁…w₉ is not a measurement and does not belong here, because a later reweighting would move it without anyone editing it. Where such a forcing arises, it is resolved structurally in the rule that produced it (§5.2-I records one such case). Values are frozen per version (§9-4); changing any value after results are published constitutes a new version. Stage 4 (single-FW pilot) may set only parameters decidable on single-FW data; parameters requiring cross-FW data are set from Stage 5 data **before** results are published. A blank delegation ("to be calibrated later") is indistinguishable from post-hoc tuning and is therefore not permitted.

| Parameter | Provisional (v0.6) | Calibrated from | Decision rule / fallback |
|---|---|---|---|
| cap_boot / cap_core (gate caps, §6.1) | 20 / 50 | Stage 4; cross-FW order check at Stage 5 | caps must preserve the ordering of frameworks judged catastrophically failed vs. not |
| F transfer function | linear in the summed macro rate, slope φ (§6.2) | Stage 4–5 | slope set once so the first-publication median FW loses a target fraction of F_max — provisionally ½, i.e. 2.5 points — subject to the constraint that the 90th-percentile FW of the first panel still falls **below** F_max, and then held fixed across versions (comparability, §7.6). The added constraint matters because the summed macro rate has a long right tail (§6.2): a slope fixed only at the median can saturate everything above it, which is the discrimination loss this row already refuses to accept at the median. The target is deliberately below F_max: a slope that puts the median at the ceiling would clip every FW at or above the median to the same deduction and destroy F's discrimination over the half of the panel that matters most. B is anchored the other way, with the median at deduction 0 (§6.3); the asymmetry is intentional — B penalizes verbosity relative to peers, F penalizes error rate absolutely — and is recorded here so it is not read as an oversight |
| B transfer function | piecewise-linear in absolute FW-specific token count; lower knot = the first panel's median token count (deduction 0), upper knot = twice that (deduction B_max), clipped outside | Stage 5 (median read off the first panel) | knots are set once and published as absolute counts, then held fixed across versions (§7.6). An absolute anchor is used rather than a percentile function because a percentile estimated from 4–6 FWs is a step function of 1/n and would freeze that noise permanently; the trade is that clipping must be specified, which it is. Re-anchoring opens a new comparability baseline. **B has the mirror of the discrimination problem the F row describes, and it is stated here rather than discovered:** the lower knot sits at the panel median with deduction 0 and values below it are clipped, so the lower half of the panel is at exactly 0 and B does not discriminate within it at all. B's effective discriminating band is [median, 2 × median]. Accepted deliberately — B's purpose is to price verbosity *relative to peers*, and a framework at or below the median is not verbose relative to them — but a reader comparing two low-B frameworks should know the two zeros carry no information |
| F_max (maximum confident-error deduction) | 5 points | Stage 4–5 | caps the share of the published scale that an axis-external deduction may take — F and B together at most 10 of 100 points. The range itself is guaranteed by §7.2's clamp, not by this bound, so the earlier rationale was circular and is replaced |
| B_max (maximum boilerplate deduction) | 5 points | Stage 5 | matches F_max so that neither deduction can dominate the other. The equality is a choice about how much weight each may carry, not a claim that the two raw distributions are on the same scale — they are not, and nothing here assumes they are |
| tokenizer_id (for B's absolute counts) | a fixed, model-independent tokenizer, named in the version stamp | fixed now | absolute knots are meaningless without a fixed tokenizer; a model-dependent one would move B whenever the model set changes, which percentile ranks used to absorb (§6.3) |
| N_stall (no-progress submissions, §2.3) | 3 | Stage 4 | minimize false ladder triggers on runs that eventually reach green unaided |
| N_idle (agent steps without a submission before the ladder fires, §2.3) | 30 | Stage 4 | the alternative trigger; set so that a run working steadily toward a first submission is not interrupted, while a run that never submits cannot suppress the ladder indefinitely |
| N_ex (violation examples per norm, both layers, §5.2-I) | 14 | fixed now (binomial power) | under the all-flag rule of §5.2-I, a norm whose true sensitivity equals sens_min passes with probability 0.8¹⁴ = 0.044, so the test rejects at threshold with ~95% confidence and the one-sided 95% lower bound on a passing route is 0.05^(1/14) = 0.807 ≥ sens_min. N_ex = 5 would give 0.8⁵ = 0.328 — rejection at threshold only 67% of the time, and a lower bound of 0.55, which does not support sens_min at all |
| n_min (per-stage R observations, **per FW and per scored condition**) | 20 | Stage 4 | the unit is the one §5.2-R criterion (ii) uses — C2 and C3 counted separately — and s_trap's sizing below assumes it. Stages below n_min merge per the §5.2-R fallback |
| κ_R (blinded double-judgment agreement) | 0.7 | Stage 4 | three procedures consume it and each now carries its own branch. (1) §5.2-R's R4/R5 judgments: below κ_R, R4+R5 merge to R45. (2) §5.2-I's runtime-diagnosis route, where the judges decide whether a message names the norm: below κ_R the route cannot be settled, so the norm is classified on the static route alone — silent if static enforcement also fails, which is the conservative direction and gives the FW nothing for an unsettled judgment. (3) §4.5-d's out-of-class equivalent pairs: below κ_R the pair leaves the pair set, and the set must still meet M_eq after every such removal |
| g_fire (gate firing threshold, §6.1) | 0.5 | Stage 4 | the cell-weighted share of failing runs above which a gate fires; registered because §0.2-4 admits no numeric constant outside this table |
| s_floor (minimum S_C1 for a task to enter the P_L1* pool, §7.3) | 20 points on the pass@1 scale | Stage 4–5 | P_L1* divides by S_C1 and is triggered precisely when S_C1 is small, so the ratio is least stable exactly where it is used. Tasks below s_floor — including S_C1 = 0, where the ratio is undefined — leave the P_L1* pool, and an FW left with no pool is annotated P_L1 unidentifiable |
| pair_holdout (held-out share of each task's equivalence pair set, §4.5-d) | ½ | fixed now | fixes the sample the D judge is graded on. With the task count of §4.1, M_eq = 10 and this share, the pooled held-out set carries 80 equivalent pairs, 40 per measured class, so θ_D = 0.05 is expressible at 2/40; per-task judgment would give a granularity of 0.1 and put θ_D out of reach except at zero errors (§5.2-D) |
| θ_D / θ'_D (D judge FN / FP rates) | 0.05 / 0.02 | Stage 4, held-out pairs | failure demotes D to unscored diagnostic (§5.2-D) |
| M_eq / M_neq (pairs per task) | 10 / 10 | fixed now | out-of-class equivalent pairs mandatory (§4.5-d) |
| ε_mix (mixed-operation gap) | 5 points | Stage 4 | exceedance makes C-mix a permanent diagnostic condition (§3.5) |
| σ_pull (pull-suppression rate) | 20% | Stage 4 | same fallback as ε_mix |
| θ_sat (L1 saturation threshold) | 95 points (lower confidence bound), on the pass@1 scale of §5.2-P | Stage 4–5 | task-level, cross-FW-uniform exclusion from P_L1; pool-majority failure switches to P_L1* (§7.3) |
| S₅₀ (absolute τ₅₀ threshold, §5.2-L) | 50 points on the AOI(τ) scale | fixed now | consumed by the τ₅₀ rule of §5.2-L |
| sens_min (conformance-test sensitivity floor) | 0.8 | fixed now | applies identically to the lint test and the runtime-diagnostic test (§5.2-I), which are two routes to one binary outcome |
| a_uniq (minimum unique-attribution rate, §5.2-R criterion (i)) | 0.90 | Stage 4 (synthetic traces with planted stages) | below a_uniq, the pre-committed merge order of §5.2-R applies, exactly as for n_min and κ_R |
| s_trap (seeds per trap cell) | 15 at T = 4 | fixed now (expected-observation sufficiency, not a power calculation — no significance level or effect size is registered, and none is claimed) | required s = ⌈ n_min / (p₁p₂p₃p₄ × T × 2 paraphrases) ⌉ where T is the FW's trap task count (§4.1, at most 4), under planning assumptions p₁ = 0.4, p₂–p₄ = 0.8. At T = 4 this is 20/(0.2048 × 8) = 12.2 → 15 with margin. s rises when a scarce silent set gives T < 4, which is the price of holding n_min fixed rather than letting the late stages go under-observed. The denominator is per scored condition, matching criterion (ii) in §5.2-R |
| s_min (min silent_share for R to be measured) | 0.05 | Stage 2 (catalog) | below s_min, R is not measured and R_effective = 0 by continuity (§5.3). A share floor, not a count floor — 0.05 caps the forgone R_effective at 5% of its weight |
| n_D (min green runs per condition for D) | 10 | Stage 4 | conditions below n_D are excluded from D's scored estimate; if none qualifies, the D demotion fallback applies (§5.2-D) |
| ρ_red (axis-redundancy threshold, pairwise Spearman) | 0.8 on the CI lower bound | Stage 5 | applies to the V·K·I pairs; positive exceedance schedules weight consolidation for the next version, negative exceedance is published as a design tension, not consolidated (§11-8) |
| h_min (minimum identifiable headroom for H) | 5 points | fixed now | below h_min, L is scored from Tτ alone and annotated (§5.2-L) |
| τ_max (top of the measured push band) / τ_cap (τ₅₀ normalization cap) | both 32k, the top of the band §3.2 defines | fixed now | τ_max is consumed by H (§5.2-L), τ_cap by the Tτ map (§5.2-L, §7.1). Registered as parameters rather than written as digits so that a change to §3.2 reaches both consumers |
| Steps-to-Green knots x_floor / x_cap (§7.1) | 1 / n_sub | fixed now (structural) | x_floor is 1 by construction — one submission is the fewest that can establish green. x_cap = n_sub, because Steps to Green now counts submissions (§5.2-V) and a run that exhausts the submission budget without green is the worst observable outcome — it must score 0, and anchoring anywhere else would either make 0 unreachable or clip runs still inside their budget. **This is deliberately not the panel anchoring used for the two K knots**: token and file counts have no structural ceiling, so theirs must be estimated from the panel, while Steps to Green has one and it is n_sub |
| pull-token knots x_floor / x_cap (§7.1) | 0 / 20,000 | Stage 5 (first panel) | x_floor is 0 — a green run that opened no document paid no context cost. x_cap = twice the first panel's cross-FW median over the K context cells, putting the median FW near 50 so discrimination is centred on the panel; then held fixed (§7.6) |
| touched-file knots x_floor / x_cap (§7.1) | 1 / 10 | Stage 5 (first panel) | x_cap anchored as the pull-token knot, on touched-file count over the K touch cells. **x_floor is 1, not 0, and the difference from the pull-token row is structural**: the touch side is aggregated over the Modification cells alone (§5.2-K), and a Modification task cannot be completed without editing a file, so 0 is unreachable there. Leaving it at 0 would cap the touch side at 90 and make the "100 is attainable" claims of §7.2 and §8.1 false — pull tokens differ because a green run that opens no document really does pay no context cost |
| n_K (min green runs per K cell, §5.2-K) | 10 | Stage 4 | matches n_D and is set the same way. Cells below n_K score 0 and remain in the aggregation; if every cell of one side is below it, K is demoted and joins X (§7.2) |
| n_T (min submitted runs per Migration cell, §5.2-T) | 10 | Stage 4 | T's code side reads an artifact, so a cell with too few submissions cannot support a version-mixing rate. Same treatment as n_K: below it the cell scores 0, and if every Migration cell is below it, T is demoted and joins X |
| n_app (min applicable core norms for I to be scored, §5.2-I) | 5 | Stage 2 (catalog) | below n_app the two shares of §5.2-I rest on a step function too coarse to score, and at |applicable| = 0 they are undefined outright; such an FW is listed outside the ranking as not measurable, exactly as §5.2-A does for a framework that cannot run the harness |
| d_min (non-degeneracy variance floor for a (view, cell) pair, §7.1) | cross-FW variance corresponding to a 5-point spread | Stage 5 (first panel) | below d_min the pair is dropped from that view for every FW uniformly and frozen with the version. Set once from the first panel and held fixed (§7.6); per-FW exclusion is never permitted (§7.1) |
| n_sub (maximum submissions per run, §2.2) | 10 | Stage 4 | chosen against the Steps-to-Green cap so that a run clipped at x_cap is not also submission-limited; Comprehension is bounded structurally instead, its green being decided at index 1 (§2.2) |
| Intra-axis view weights — V ½/¼/¼ (§5.2-V); K views ½/½ (§5.2-K); K cells: context side ¼ each over Comprehension L2/L3 and Modification L3/L4, touch side ½ each over Modification L3/L4 (§5.2-K); L ½ H + ½ Tτ (§5.2-L); D conditions equal (§5.2-D); T ½/½ (§5.2-T); R trap row uniform over conditions, then over the trapped norms, then over the levels each anchors (§5.2-R) | as listed | Stage 4–5 review, then frozen | effective-weight norm of §7.5 must hold |

---

## 7. Scoring

### 7.1 Normalization and Weights

Every axis score sᵢ and every view feeding it is normalized to 0–100 **oriented so that higher is better**. Views whose raw quantity is better when smaller are inverted during normalization, by one of exactly two maps, chosen by whether the raw quantity is bounded:

- **Complement of a rate.** A proportion p ∈ [0, 1] is mapped by `100 × (1 − p)`. This covers the regression rate (§5.2-V) and the code version-mixing rate (§5.2-T). A view whose raw form is a proportion and which is *not* inverted — the error observation rate (§5.2-V), the migration success rate (§5.2-T) — is carried onto the scale by `100 × p`. Both maps live here so that no definition site has to restate the conversion, which is where it drifted before.
- **Bounded-linear inversion.** An unbounded count x is mapped by `100 × (x_cap − clamp(x, x_floor, x_cap)) / (x_cap − x_floor)`, values outside the knots being clipped to the end values. This covers Steps to Green (§5.2-V), pull token consumption, and touched-file count (§5.2-K). The knot pair (x_floor, x_cap) of each view is a calibration parameter (§6.4); x_floor is the best attainable value of the quantity, so a view at its floor scores 100 and a view at or beyond x_cap scores 0. Tτ (§5.2-L) is this same map with x_floor = 0 and x_cap = τ_cap.

Absolute knots rather than panel percentiles, for the reason §6.3 gives for B: a percentile estimated from 4–6 FWs is a step function of 1/n, and freezing it would freeze that noise permanently. The price is B's price — clipping has to be specified, and it is. The ladder-step distribution is a diagnostic rather than an inverted view (§5.2-A): A's scored view, the zero-intervention completion rate, is already oriented higher-is-better. Weights wᵢ are expressed in points and sum to 100, so the composite of §7.2 divides sᵢ by 100 and lands on the same 0–100 scale as the ranks of §8.1 and the caps of §6.1. Two axis scores are ratios at their definition sites and reach that scale here: **s_I = 100 × I_coverage** (§5.2-I) and **s_R = R_effective**, R itself being a chain survival rate already expressed on 0–100 (§5.2-R, §5.3). §7.2's derivation writes c for I_coverage and r for R/100 for readability; those are the same two quantities.

**Cell and condition aggregation.** Unless a view's own definition site says otherwise, a run-level quantity becomes a view in three steps: within each (cell × condition) in which it is measured, take the median for counts and the rate for proportions; then a uniform mean over the conditions that cell runs; then a uniform mean over the cells that supply the view. Cells are the type × level cells of §4.1 — the two Generation L1 tasks share their cell's weight, and C1's two push budgets count as two conditions, matching the per-budget run allocation of §10-1. Uniform rather than run-proportional weighting is what keeps the enlarged trap allocation of §10, roughly half the run budget, from letting one row decide a view; it is the same reason §5.2-A and §6.1 give for weighting their own populations by cell.

Four views depart from that default. The departures are listed here rather than left to be found at each site:

| View | Departure |
|---|---|
| L (§5.2-L) | The AOI(τ) curve is read separately at each τ and **no mean is taken over conditions** — averaging C1's two budget points would collapse AOI(8k) into AOI(32k) and leave H and τ₅₀ undefined |
| P (§5.2-P) | **Follows the default**: cell-uniform over the Generation cells, so the two Generation L1 tasks share one cell weight. Listed because §5.2-P's phrase "the fraction of runs" reads as run-proportional and is not |
| R (§5.2-R) | **Three** uniform means, condition outermost: condition → anchoring norm → level |
| K (§5.2-K) | Each side is aggregated only over the cells where it is measurable, with cell weights renormalized over those |

Under the balanced allocation of §10 — equal seeds per condition — uniform means commute, so R's stated order fixes how a missing cell propagates rather than the value.

**Non-degeneracy of cells.** A view carries nominal weight only where it can vary. Where a view is constant across frameworks *by construction*, that weight is not a measurement, and the remedy is the one §5.2-K already applies to its touch side: the cell leaves that view's aggregation and the weight is renormalized over the cells that remain. Two tiers decide it. **Structural** exclusion is settled now, from the task definition, wherever the constant is provable — a Comprehension task edits no file, so its touched-file count is 0 whatever the framework does. **Empirical** exclusion is settled once at Stage 5: a (view, cell) pair whose cross-FW variance falls below d_min (registry §6.4) is dropped from that view for **every** framework, uniformly, and the exclusion is frozen with the version. The precedent is θ_sat (§7.3), which removes an L1 task from the P_L1 pool on measured data, task-level and cross-FW-uniform, for exactly this reason: an instrument with no discriminating width is not an instrument. Three pairs are already suspected and are tested first — A over Comprehension L2/L3, K's context side over those same two cells, and D over Generation L1, whose difficulty §7.3 itself declares to sit below the noise floor. Per-FW exclusion is never permitted; that would give each framework its own instrument, the objection §7.3 raises against per-FW θ_sat.

If agentic coding (the generate → run → repair loop) is taken as the premise, convergence speed dominates first-shot correctness; this principle gives the convergence group the largest weight. The provisional weights for v0.6 follow; they are frozen at publication and never adjusted after the fact.

| Group | Axes and provisional weights | Subtotal |
|---|---|---|
| Convergence | V 20, K 15, I 13 | 48 |
| Reachability | R_effective 12, L 10 | 22 |
| — | *I and R_effective are complementary and enter the composite through a single rescaled norm-handling term worth their combined 25 (§7.2)* | |
| Stability | D 8, T 7, A 5 | 20 |
| Raw prior | P 10 (excluded from AOI-core, §7.2) | 10 |

**Constraint on the weight vector: w_I > w_R.** Three rules depend on it and would silently break without it: the monotonicity of converting a silent norm to a surfaced one (§5.2-I), the compensation argument for a framework whose silent share falls below s_min (§5.3), and the bound N_raw ≤ w_I on which §7.2's rescale constant rests — at w_I ≤ w_R the pair would reach w_R at c = 0, r = 1, the rescale would carry it past the pair's nominal allocation, and the composite would exceed 100. The first makes the constraint exact rather than conventional: the worst case is a perfectly reachable trapped norm being surfaced with no replacement promoted, where the gain is w_I and the loss is w_R · 1, so they differ by exactly w_I − w_R and strict inequality is both necessary and sufficient. The current margin is one point and that case consumes all of it. The bound is not a property of the weights alone — it also requires R_effective's multiplier to be the trapped share (§5.3), trap placement to be norm-intrinsic (§4.1), and the trap-row mean to be norm-uniform (§5.2-R). **Any reweighting, and any revision to those three provisions, must re-check this constraint explicitly rather than assume it.**

The nominal weights above are not the marginal weights, because the norm-handling pair is rescaled (§7.2). After the rescale by (w_I + w_R)/w_I, a one-point rise in s_I moves AOI-total by w_I·(w_I + w_R)/w_I = w_I + w_R per 100, and a one-point rise in s_R moves it by w_R·(w_I + w_R)/w_I — 25 and 23.08 points respectively at v0.6 values, against nominal 13 and 12. Wherever the size of I's or R_effective's contribution is reported (§7.2, §7.6), it is the rescaled figure that is meant.

Measurement cost is not proportional to weight, and deliberately so. The trap row consumes roughly half the marginal run budget (§10) to produce an axis whose weight (§7.1) is among the smaller ones: what is expensive is *per-stage diagnosis* — knowing whether a framework fails at noticing, at finding, or at applying — not the scalar. R is a diagnosis-driven axis whose scored contribution is held modest precisely because R_effective decays as coverage rises (§5.3); paying diagnostic prices for scoring weight would invert that.

### 7.2 Published Values

Scoring is two-stage, and the order matters. **First** each axis score sᵢ is aggregated from run-level views by the rule in its own §5.2 entry — most axes have no per-run value at all (L is a curve over conditions, K a per-cell median, D a conditional probability, I condition-independent, R a chain survival rate), so there is no such thing as a per-run total to average. **Then** the composite is computed once over those aggregated scores, and the §6.1 gate caps apply to the result:

```
N_raw     = w_I · s_I/100 + w_R · s_R/100                      norm handling, ∈ [0, w_I]
N         = (w_I + w_R) · N_raw / w_I                           rescaled to ∈ [0, w_I + w_R]
W_dem     = Σᵢ∈X wᵢ                     X = the axes demoted for this FW; X ⊆ {D, L, K, T}
π         = 100/(100 − W_dem)            demotion factor; π = 1 when X = ∅
AOI-total = clamp( ( N + Σᵢ∉{I,R}∪X wᵢ · sᵢ/100 ) × π                         − (F + B) · π )
AOI-core  = clamp( ( N + Σᵢ∉{I,R,P}∪X wᵢ · sᵢ/100 ) × 100/(100 − w_P − W_dem) − (F + B) · π )
```

**Demotion renormalization.** X is the set of axes demoted to unscored diagnostics for the framework in question, and only four axes can enter it: D, when its judge fails conformance or no condition reaches n_D (§5.2-D); L, when neither of its components is identifiable (§5.2-L); K, when every cell of one of its sides falls below n_K (§5.2-K); and T, when every Migration cell falls below n_T (§5.2-T). Nothing else is demotable, and the two exclusions are of different kinds. **R_effective** is scored 0 rather than demoted when silent_share falls below s_min, which is exactly why the s_min case renormalizes nothing (§5.3). **I** is condition-independent and computable for any framework the index scores at all — the qualification matters: a framework with fewer than n_app applicable core norms is not scored on I and is listed outside the ranking rather than renormalized (§5.2-I), because a composite missing the axis that anchors the norm-handling pair would not be this index. Dropping P for AOI-core and dropping a demoted axis are the same operation applied to different weights, so they share one divisor instead of compounding as two factors: applying 100/(100 − w_P) and then π to a sum already missing both would over-renormalize. With X = ∅ both formulas reduce to the unrenormalized ones; with X = {D, L, K, T} the AOI-core divisor is 100 − w_P − w_D − w_L − w_K − w_T = 50, against which the remaining weights (the pair's 25, V's 20, A's 5) still sum to 100, so the ceiling of 100 is preserved in every case.

Two properties of this operation are stated rather than left to be discovered. **It is imputation, not neutrality.** Multiplying the scored sum by π is arithmetically identical to scoring each demoted axis at the weighted mean of the FW's own scored axes; that is the choice made, and it is made because the alternative — a fixed default — would score a framework on a number no measurement of it produced. **Penalties are scaled by π too**, which is why F and B carry the factor above. Left unscaled they would be diluted by π relative to the weighted sum, so a framework with a high error rate would gain from having a measurement of its own fail. The asymmetry with w_P is deliberate: excluding P is a definitional statement about what AOI-core measures, applied identically to every framework, and §7.2 keeps penalties at face value there on purpose; a demotion is a per-FW measurement failure, and letting one move the relative weight of a penalty would let a failed measurement pay for an error rate. What is not preserved is comparability: a composite with W_dem > 0 rests on fewer axes than one with W_dem = 0, the demotion set is carried in the version stamp, and §7.6 records that the two are not the same scale.

`clamp` applies the §6.1 gate caps from above **and** a floor of 0 from below. The floor is not cosmetic: F and B are subtracted outside the weighted sum, so without a floor a framework with heavy penalties would land below the bottom of the rank table (§8.1) and off the scale the index publishes. F and B are each separately bounded by F_max and B_max (§6.4) for the same reason.

**Why I and R_effective are rescaled together.** They are complementary by construction (§5.3): I_coverage + silent_share = 1, so coverage and silence cannot both be high. Writing c for I_coverage and r for R/100, the pair contributes w_I·c + w_R·r·(1 − c) = w_R·r + c·(w_I − w_R·r), which is increasing in c and therefore maximized at c = 1, where it equals **w_I** — not w_I + w_R. Left unrescaled, w_R points of the pair's nominal allocation are unattainable for every framework in every configuration, AOI-total tops out below 100, and the highest rank band of §8.1 is provably empty. The rescale by (w_I + w_R)/w_I maps the pair's attainable range onto its nominal allocation, so 100 is attainable and the rank bands mean what they say.

This is not the per-FW renormalization §5.3 rejects, and the difference matters. That one would drop R's weight *for a particular framework* and spread it over that framework's other axes, counting its coverage once in I and again in the redistribution. This is a single constant of the weight vector — (w_I + w_R)/w_I, identical for every framework in a version and frozen with the weights (§9-4) — correcting a nominal-scale error rather than compensating anyone. It is also the same remedy the spec already applies to *measurement*-induced unattainability, where D or L is demoted and the composite renormalized (§5.2-D, §5.2-L); having a remedy for unattainability caused by a failed measurement and none for unattainability caused by the design would have been an internal inconsistency.

AOI-core drops P and **renormalizes the remaining weights to sum to 100** — it is not P scored as zero, which would leave a 90-point ceiling. Both renormalizations, P's and any demotion's, apply to the weighted sum only; F and B are subtracted at face value in both composites, so a penalty is proportionally lighter in AOI-core than in AOI-total. F's calibration target (§6.4) is stated against AOI-total. Renormalization is why every other axis occupies a slightly larger share of AOI-core than of AOI-total. The shares to quote for I and R_effective are the **rescaled** ones (§7.1), not the nominal weights: R_effective occupies w_R·(w_I + w_R)/w_I of AOI-total — 23.08 points at v0.6 values, not 12 — and that figure × 100/(100 − w_P) of AOI-core, 25.6 points.

The primary data are the AOI(τ) curve (C1) and the 9-axis vector; scalars are mere projections. The version stamp is `AOI@YYYY-MM / {model set} / tasks@v / weights@v / judge@v / catalog@v / registry@v / demoted={…}`. `demoted={…}` is the one per-FW field in an otherwise per-version stamp, and that is deliberate rather than an oversight: it is carried on each framework's published values, not on the version as a whole, because §5.2-D's judge branch demotes for the whole version while its n_D branch and §5.2-L's and §5.2-K's guards demote for one framework. A single per-version demotion set could not express the second kind. The last three fields are there because §7.6's rules cannot otherwise be applied mechanically: cross-version comparability of I_coverage and the R stage rates is conditioned on an unchanged core catalog, comparability of every calibrated quantity on an unchanged registry, and same-scale comparison of the composites on an identical demotion set. A rule whose precondition the stamp cannot express is a rule a reader has to take on trust. Single-model values are never published.

### 7.3 P Residual

As the instrument of popularity, **P_L1** (the C0 success rate on Level 1 generation tasks) is used instead of star or download counts. L1 tasks keep design difficulty below the noise floor, so failure almost always means absence from the training corpus. P on higher-level tasks is regressed on P_L1, and the residual is published as a diagnostic: raw-knowledge efficiency after controlling for popularity.

**L1 saturation test (conformance test for the P_L1 instrument).** The noise-floor premise is verified behaviorally, not declared. For each L1 generation task and FW, compute **S_C1** = the task's pass@1 (§5.2-P) under C1 (τ=32k) and **S_C0** = its pass@1 under C0 — pass@1 is already a rate over that task's runs, so no median is taken over anything: supplying the full documentation removes knowledge deficits, so a task that still fails is leaking design difficulty or task ambiguity, not knowledge absence. Exclusion is **task-level and uniform across FWs**: a task whose one-sided lower confidence bound on S_C1 falls below θ_sat (registry §6.4) in the majority of measured FWs is removed from the P_L1 pool for **every** FW — per-FW exclusion would give each FW a different instrument and break the regression above. An FW failing saturation on most L1 tasks is annotated "P_L1 unidentifiable" and its residual diagnostic is not published. If the majority of the task pool fails across FWs, P_L1 is replaced by the normalized ratio **P_L1\* = clamp(100 × S_C0 / S_C1, 0, 100)**, computed only over tasks whose S_C1 reaches s_floor (registry §6.4) — the knowledge share of the documentation ceiling, carried onto the same 0–100 scale as P_L1 itself (§5.2-P, §7.1) so that the regression above keeps one scale on both sides. Both guards are load-bearing rather than defensive. The clamp is needed because §5.2-L explicitly contemplates documents making things worse, and S_C0 > S_C1 would otherwise put P_L1\* above the scale it claims. The s_floor exclusion is needed because P_L1\* divides by S_C1 and is triggered *precisely* when the pool's S_C1 values are low, so without it the substitute would be least stable exactly in the branch that calls for it. This is one of five recursive applications of §0.2-3 to a measurement instrument, alongside the I conformance test, the D judge conformance test, and the F and T classifier tests (§6.2). The count is stated rather than left implicit because it was wrong once: an enumeration of instruments is itself a quantity, and adding an instrument without updating it is the drift §0.4 exists to stop.

### 7.4 Three-Way Variance Decomposition

Variance is decomposed by source:

| Variance source | Treatment |
|---|---|
| seed and paraphrase variance | signal for D (folded into its measurement population, §5.2-D); noise for every other view |
| between-model variance | always reported alongside published versions (never scored) |
| between-run variance within a configuration family (seeds × paraphrases × optional trial repetitions) | reported as confidence intervals on all views |

**Confidence intervals on the trap row.** Tasks that share an anchoring norm have correlated errors (§4.1), so R's intervals are computed on the **distinct anchoring-norm count**, not the task count — the same population its point estimate averages over (§5.2-R). Where a single norm anchors the whole row the count is 1, no interval is computable, and the report says so rather than printing one that assumes four independent observations.

### 7.5 Auxiliary Views (Unscored Diagnostics)

| View | Definition |
|---|---|
| FPSR | pass@1 (§5.2-P) under the repair-permitting conditions C2/C3 — the same statistic P applies to C0, reported where repair was available but unused |
| Effective context consumption | pull token consumption under C2 |
| Ladder-step distribution | distribution of the hint-ladder step reached per run |
| Equivalence-class entropy | entropy of the equivalence-class distribution of green artifacts |
| R1_gap | share of trap runs that received ladder step 1 and went on to reach green — numerator: those runs reaching green; denominator: all trap runs whose highest injected step was 1 or more. Defined here and referenced by name from §2.3, which previously carried a second, unquantified statement of it |
| R per-stage and per-norm detail | per-level and per-norm chain survival, the per-stage rates, the trapped-norm count, the untrapped silent norms, ambiguous attributions, and the unaided share (§5.2-R) |
| Trap-row effective weights | per FW: norm ID × the levels it anchors × its resulting share of R. The two-level mean gives every trapped norm the same weight regardless of how many levels it anchors (§5.2-R), so a norm admitting only one level carries as much as one admitting three; publishing the shares lets a reader check how far R's weight has drifted toward the levels a given FW's norms happen to admit |
| L diagnostics | the raw signed value of H when negative, the two segment slopes (0→8k, 8k→32k), and the AUC over the measured band (§5.2-L) |
| K outside the scored cells | K values for task types other than the four scored cells (§5.2-K) |
| P residual | the residual of higher-level P regressed on P_L1 (§7.3) |
| Submission rate | per FW and cell: the share of runs that submitted at least once, which is the population F and B are measured on (§2.2) |
| Classifier agreement | measured κ for the borrowed / invented classifier and for T's version-mixing classifier (§6.2) |
| exec.test invocations | distribution of agent-invoked `exec.test` per run, which makes visible whether a framework's workflow suppresses self-testing (§2.3) |
| Micro API-error rates | per-API rates for both F classes, borrowed and invented, matching the micro aggregation §6.2 performs for each (§6.2); the C3 macro rates, excluded from scoring, are reported here (§6.2) |
| Guard-boundary discontinuity | per FW whose L or D sits near an identifiability guard (§5.2-L, §5.2-D): the composite computed with the axis scored and with it demoted. The gap is the size of the jump the guard introduces, and publishing it is what keeps §13-6's disclosure checkable |
| D judge FN / FP rates | measured on the held-out pair set (§5.2-D) |
| Effective-weight table | E(c,i) = wᵢ × s(i,c), where s(i,c) is axis i's aggregation share originating in cell c. Exact before measurement for V, K **and A** — all three have aggregation rules frozen in §5.2 and §7.1 — with empirical s(i,c) for the remaining axes published after Stage 5. Design norm, stated **per cell**: no single cell's total effective weight may exceed twice its uniform task share; a breach triggers view-weight revision in the next version. With v0.6 values and the task matrix of §4.1, Modification L3 carries ⅛·20 (its half of V's regression view) + ¼·½·15 (K's context side) + ½·½·15 (K's touch side) + 1/15·5 (A) = 2.5 + 1.875 + 3.75 + 0.33 = **8.46 points** against a uniform task share of 1/16, or 6.25 points, and 2 × 6.25 = 12.5 — within the norm. Modification L4 is identical. The pair therefore carries 16.92 points, which is the figure to quote when the two cells are discussed together; the earlier version of this row compared a two-cell sum against a two-cell share and omitted A |
| Norm applicability profile | per FW: violable / structurally excluded / not applicable as shares of the core catalog (§5.2-I). The first two sum to the applicable share that denominates I_coverage and silent_share |
| L1 saturation rate | per L1 generation task: S_C1 under C1(τ=32k) (§7.3) |
| Δ_mix / pull-suppression rate | mixed-operation gap quantities (§3.5); published permanently if the C-mix fallback is triggered |
| Inter-axis correlation | full cross-FW Spearman correlation matrix of the 9 axis scores with confidence intervals; the V·K·I pairs carry the §11-8 decision rule. PCA added as a secondary view only once the panel supports it |
| Norm coverage profile | per FW: the four shares over applicable norms — statically enforced / runtime-diagnosed / silent / structurally excluded, summing to 1 (§5.2-I). The static-versus-runtime split is diagnostic only; scoring reads the surfaced/silent binary. Reported separately for the index-owned core (which both scored shares read, §5.2-I) and for the FW-declared extension layer (diagnostic only) |
| Trap coverage of the silent set | per FW: the trap task count T and the trapped-norm count m against |silent| (§4.1); the distinct levels covered; the identity of every **untrapped** silent norm, which R_effective imputes at zero (§5.3). This is the diagnostic that makes the gap between silent_share and trapped_share visible |
| Push bundle gold coverage | share of each task's gold document set (§4.5-f) present in the C1 push bundle assembled by the fixed retriever (§3.1), which measures the retrievability confound in L and τ₅₀ (§13-7) |

### 7.6 Comparability Declaration

Freezing everything §9-4 lists per version buys rigor at a price: the more that is frozen per version, the more two versions are two different instruments. The valid comparisons are therefore declared, not left to the reader:

- **Within a version**: cross-FW comparisons are valid for every published value except **R, A, and I** on same-task grounds, and **L and D** on same-instrument grounds — same tasks, weights, model set, and registry. The three exceptions differ in kind and in size, and are listed in descending order below.
- **R** is the largest exception, and it is by design: trap targets are drawn from each FW's own residual norm surface (§4.3), so two FWs are not answering the same trap questions. R and R_effective are therefore comparable as statements about *each framework's own remaining surface* — "how well does this FW's design lead an agent to the norms it has left silent" — which is the operability claim the index makes, not as a same-task score. Every report publishes the targeted norm IDs per FW and their effective weights (§7.5), and where the targeted sets overlap, the restriction of R to the shared norms is reported as an additional same-task comparison. The weight distribution is part of the exception, not separate from it: the trap row weights norms uniformly, so how much of R rests on easy levels depends on which levels a given FW's norms admit (§5.2-R).
- **A is a second, smaller exception.** A is aggregated over all scored conditions, and the trap cells — whose targets are FW-specific — supply a large share of the runs. A is therefore aggregated with the cell weights of §7.1 (type × level uniform) so that the trap row contributes a fixed fraction regardless of its enlarged seed allocation (§10); with that correction the comparison is same-task in weighting, though the trap cells within it are not.
- **I carries a weaker version of the same caveat.** I_coverage's denominator is the applicable subset of the core catalog, and applicability is decided per FW (§5.2-I), so two frameworks are scored against overlapping but not identical norm sets. The applicability trichotomy is index-owned and published (§7.5), which bounds the effect, but the comparison is not strictly same-norm.
- **The exception propagates to the composites.** AOI-total and AOI-core contain all three exceptions — R_effective through the norm-handling term (§7.2), A through its trap cells, and I through its per-FW applicability — so a composite's non-same-task share is their sum, not R_effective alone, and reports state all three. Taking R_effective alone: AOI-total and AOI-core are published values containing R_effective, so its **rescaled** weight w_R·(w_I + w_R)/w_I of AOI-total's 100 points — 23.08 points at v0.6 values, and that figure renormalized by 100/(100 − w_P) in AOI-core — is not a same-task comparison. The rescaled figure is the one to state; quoting the nominal w_R would under-report the non-same-task share by nearly half (§7.1). Every report states this and its magnitude rather than leaving the exception behind at the axis level.
- **L and D vary in instrument, not in task, and that is a fourth exception.** L is scored from ½H + ½Tτ, from one component alone, or not at all, depending on which identifiability guards fire (§5.2-L) — and those guards are functions of AOI(0), so within one version L is computed by two or three different formulas across the panel. D is the equally weighted mean over the conditions that reach n_D (§5.2-D), so a low-P framework is scored on C2 alone where a high-P one is scored on C0 and C2. Both are published with the component or condition set they rest on, and a comparison across differing sets states it. This is narrower than the R / A / I exceptions — same tasks, same weights — but it is not the same instrument.
- **Demotion is a conditional fifth exception, and it differs in kind from the others: not same-task but not same-scale.** A composite computed with D or L demoted is renormalized over fewer axes (§7.2), so it is comparable only against composites carrying the same demotion set. The set is part of the version stamp, and any report comparing across differing sets states which axes each value rests on.
- **Across versions**: absolutely defined primary views (Steps to Green, error observation rate, regression rate, τ₅₀ against the fixed S₅₀, D_conv) remain comparable as long as their definitions are unchanged. **I_coverage and the R stage rates carry a stronger condition**: their denominator and their measurement domain are the core catalog, which is frozen per version and revised by counterexample (§9-4, §9-6), so unchanged definitions are not enough — they are comparable only across versions whose core catalog and FW × norm classification are also unchanged, and reports state when that holds. The F and B transfer functions are anchored once at first publication and held fixed (§6.4) to protect this.
- **AOI-total / AOI-core across versions**: comparable only when the version stamps differ in date alone (same tasks@v, weights@v, model set, judge@v). Otherwise each version's totals are their own scale; plotting AOI-total across heterogeneous versions is invalid, and every report carries this warning.

---

## 8. Presentation Layer

### 8.1 Ranks

The total score maps to an operability rank. Every band is attainable: the norm-handling rescale of §7.2 exists so that 100 is reachable in principle, and a rank table whose top band no framework could enter would be a claim the index cannot honor. **What reaching 100 requires is worth stating, because it is not a generic best case.** N_raw = w_I holds only at I_coverage = 1 (§7.2), and there silent_share is 0, so the trap cells are not run and R is annotated not-measurable (§5.3). The top of the published scale therefore belongs to a configuration in which the axis this index claims as most novel is undefined. A framework whose R *is* measured has an attainable ceiling below 100 by the pair's shortfall at its own coverage, and reports state that rather than leaving a reader to infer that 100 was within reach.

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
4. **This clause is the only list of what is frozen; §2.1 and §7.6 name it rather than restating it.** The harness, the sealed corpus, the adversarial corpus (§3.4), weights, intra-axis view weights, task specifications, reference implementations, paraphrase variants, equivalence pair sets, Comprehension answer schemas and gold document sets (§4.5), the equivalence judge (whose version the stamp carries as `judge@v`, §7.2), the norm-intrinsic trap level data and the trap selection it feeds (§4.1), the retriever, the C-mix document set, the execution mode (§3.6), the submission protocol (§2.2), transfer functions, the tokenizer, hint-ladder parameters, the calibration registry (§6.4), and the common core norm catalog — including the FW × norm status matrix **and the FW version it was classified against, which must equal `framework.version` in every scored run** — are fixed per version; any change after results are published constitutes a new version
5. Versions include the date and the model set; single-model values are never published
6. The catalog and status matrix change only through accepted **counterexample artifacts** — a violation example overturning a structural-exclusion claim, or evidence of an admission defect. Accepted counterexamples are processed as reclassifications in the next version; the schema is unchanged, so re-aggregation of past traces suffices

---

## 10. Experimental Protocol

1. Run allocation is per-cell and pre-registered: for each cell × condition × paraphrase variant, execute ≥5 runs with different seeds (10 recommended); trap cells use the enlarged allocation s_trap (registry §6.4). Trial repetition of an identical configuration is optional. Aggregate by medians and always report variance
2. Across FWs, use the same model set, the same harness, the same tool permissions, and equivalent compute budgets
3. Preserve and publish exactly the set §2.4 defines — traces, every `artifact.snapshot` keyed by its `tree_hash`, and the catalog acceptance record, held-out portions excepted. **§2.4 is the sole definition of the publication set**; this clause names it rather than restating its contents, which is how the two came to disagree before
4. Record the version of every component so that the effects of model updates, FW updates, and documentation updates can be separated

Cost estimate: per 1 FW × 1 model. C1's two push budgets are counted as two combinations, since §10-1 allocates runs per budget point and the AOI(τ) curve needs both; on that convention the task matrix of §4.1 yields about 34 condition × task combinations. **At the 5-seed floor** of §10-1 that is about 340 runs, plus about 160 from the enlarged trap allocation (4 trap tasks × 2 conditions × 2 paraphrases × 10 extra seeds) — about 500 in total, or ≈5,000 for 5 FWs × 2 models. **At the 10 seeds §10-1 recommends** it is about 680 plus 80 extra trap seeds ≈ 760 per FW × model, or ≈7,600 for the same panel. The headline figure is the floor, not the recommendation, and both are given because quoting only the floor understates the recommended configuration by a third. The trap row accounts for roughly half of the marginal cost over a minimal design, which is the price of the axis the index claims as most novel. The Stage 4 pre-registered checks (C-mix runs, the L1 saturation test, judge conformance, synthetic attribution traces) add roughly 10–15% to the pilot's run count and are budgeted within Stage 4. C-mix dominates that addition and its size depends on a quantity §3.5 must fix: at 8 tasks × 5 seeds it is 40 runs, or 8% of the 5-seed floor, and at 2 paraphrases it is 80 runs, or 16% — outside the stated band. §3.5 therefore specifies **one paraphrase variant** for C-mix, which is sufficient because Δ_mix is a median-to-median comparison and not a robustness view. An MVP (minimal configuration) can start at roughly one third of this scale by thinning the matrix to one task per type.

---

## 11. Pre-Registered Checks (Former Open Issues)

None of the former open issues still awaits a design decision: three are **closed by design** in this version; five are **pre-registered checks** whose criteria, thresholds (registry §6.4), and fallbacks are frozen now and evaluated mechanically in Stages 4–5. Whichever branch a check takes, no new design decision is made after results are visible (§0.2-4). Pre-registration means decisions are not made after seeing results — not that nothing is unknown: questions not yet reducible to a registered check live in §13.

| # | Former issue | Status | Resolution / check | Decided at |
|---|---|---|---|---|
| 1 | Separability of R1–R5 | pre-registered | first-failed-stage attribution plus the acceptance criteria and merge fallback of §5.2-R (parameters a_uniq, n_min, κ_R) | Stage 4; merge frozen on Stage 5 cross-FW data |
| 2 | Validity of the D equivalence judge | pre-registered | the conformance test of §5.2-D on held-out pairs pooled across tasks, out-of-class pairs mandatory (θ_D, θ'_D, pair_holdout); fallback per §5.2-D and §7.2 | Stage 4 |
| 3 | Calibration parameters | closed by design | blank delegation replaced by the calibration registry (§6.4): provisional value + data source + decision rule + fallback per parameter | — |
| 4 | FW neutrality of the core catalog | closed by design | behavior-level norm definitions; ≥1-FW constructibility admission owned by the index; violable / structurally-excluded / not-applicable applicability trichotomy, with coverage scored as the surfaced / silent binary reached by either route; counterexample challenge (§9-6). Catalog acceptance (§5.2-I) is two automated checks carrying a pre-registered remedy: a classification that fails to reproduce is reclassified and the trap level placement re-derived, at Stage 4 entry and before any scored run | catalog authored at Stage 2; acceptance validated at Stage 4 entry |
| 5 | C2 (τ=0) vs. real mixed operation | pre-registered | the C-mix checks and fallback of §3.5 (ε_mix, σ_pull) | Stage 4 |
| 6 | Design difficulty leaking into P_L1 | pre-registered | the L1 saturation test of §7.3 and its P_L1* fallback (θ_sat, s_floor) | Stage 4–5 |
| 7 | Double contribution of modification tasks | closed by design | multi-axis contribution is §0.2-1 by design; the actual defect — undefined intra-axis aggregation — fixed for every multi-view axis in §5.2-V, -K, -L, -D, -T, -R; effective-weight table published (§7.5) | V/K exact now; full table at Stage 5 |
| 8 | Inter-axis redundancy (V·K·I plausibly correlate: strong enforcement → pre-run failures → fewer iterations → less touch) | pre-registered | **pairwise Spearman** ρ over FW×model points for the three V·K·I pairs, with confidence intervals, published every version (§7.5). If a pair's CI lower bound reaches ρ_red, the decision is sign-aware: **positive** ρ means redundancy and schedules weight consolidation for the next version; **negative** ρ means the axes are in tension, not duplicated (a framework whose diagnostics carry V can lose on R, §5.2-I), and is published as a disclosed design tension without consolidation. A 9-axis PCA is **not** the primary rule: 9 variables against the planned panel of ~10 FW×model points is rank-degenerate, so PC1's share would be inflated by construction and a threshold on it would detect the small-n artifact rather than redundancy. PCA is reported as a secondary diagnostic only once the panel reaches ~3× the variable count | Stage 5, before publication |

---

## 12. Roadmap

| Stage | Content | Depends on |
|---|---|---|
| 1 | Freeze the trace schema — `aoi-trace` (§2.1), schema first | — |
| 2 | First common core norm catalog (behavior-level definitions, FW × norm applicability and surfaced/silent classification matrix pinned to a frozen FW version, violation examples, the norm-intrinsic trap level data of §4.1 and a trap task for every core silent norm at every level it admits, so that Stage 4 selects rather than authors); the task matrix of §4.1 + reference implementations + paraphrase variants + equivalence pair sets + Comprehension answer schemas (§4.5) for 4–6 FWs. Catalog acceptance (§5.2-I) is deferred to Stage 4 entry because it requires the Stage 3 harness | 1 |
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
6. **P re-enters AOI-core through L's identifiability guard.** AOI-core exists to remove P, and it does so from the weighted sum — but L's guards are both functions of AOI(0), which *is* C0 pass@1 (§5.2-L). Tτ stops being identifiable at AOI(0) ≥ S₅₀ and H at 100 − AOI(0) < h_min, so a framework with AOI(0) above 95 has L demoted and its remaining axes multiplied by 100/(100 − w_L). High P therefore buys a favourable renormalization in the one composite built to exclude it. The region is narrow — it takes better than 95 points of pass@1 with no documents at all — and the effect is bounded by that factor, but it is a leak and not a rounding artifact. It is left open rather than patched because every available patch is a value judgment of the kind §7.1 owns: scoring L at 100 when documents have nothing left to close would assert that "needs no documentation" *is* learnability, and scoring it at 0 would assert the opposite. §7.5 publishes the boundary discontinuity so the size of the leak is visible per framework instead of argued about.
7. **Retrievability inside L.** Assembling the C1 push bundle with the fixed retriever (§3.1) removed document ordering from FW control, but moved the confound rather than eliminating it: L and τ₅₀ now partly reflect how well an FW's documentation ranks under BM25 for the task prompt. The identifiability argument of §3.3 is unaffected (the agent does not search under C1), and the retriever is shared, so the measurement is fair — but "how small is the core specification" is not cleanly separated from "how retrievable is the documentation." The confound is measured rather than merely admitted: the push bundle's gold-document coverage is published per task and FW (§7.5). Whether to replace retriever assembly with an index-curated bundle, at the cost of introducing curator bias, is open.

---

## Appendix A — Design Decisions Not Taken

Recorded because reviewers reliably ask for them; each was considered and rejected.

- **A Correctness axis.** Correctness is an outcome, not a failure mechanism. It already enters the design twice: as the observation lens of every axis (the green condition in V, K, and D) and as the catastrophe gates (§6.1). A separate axis would double-count success and hide which mechanism failed.
- **Entropy-scored D.** Raw dispersion cannot distinguish convergence on the canonical solution from inability to deviate; D scores conditional attraction instead (§5.2-D), and entropy survives only as a diagnostic.
- **External popularity instruments.** Star and download counts are weak, gameable proxies; the index instruments popularity behaviorally as P_L1, with its own conformance test (§7.3).
- **Process-forward weighting.** Weighting discovery and first-pass implementation above convergence would contradict the premise that agentic loops make convergence speed dominant (§7.1); the convergence group therefore carries the largest weight.
