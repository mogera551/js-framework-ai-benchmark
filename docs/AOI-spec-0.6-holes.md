# AOI spec 0.6 — the registered holes

An index, not a record: each hole is recorded in full in the section of
`AOI-spec-0.6-consistency-audit.ja.md` that found it, and this file exists so
that a 0.7 author reads one page instead of the audit's whole length. The
spec body `AOI-spec-0.6.md` is frozen and none of these edits it; every entry
is a debt a NEXT version would settle. A hole is listed here only after the
audit has registered it and, where one applies, an instrument publishes the
sensitivity beside the number.

| # | Hole | Found | What a 0.7 would change |
|---|------|-------|-------------------------|
| 1 | §6.4's a_uniq row registers the synthetic sample's SIZE (N_syn = 400) and threshold (0.90) but nothing about its difficulty — a version can pass the criterion by planting easy samples. Dropping either planted confounder clears the threshold (92.82% / 94.13%). | audit §156 | Register the confounder composition beside N_syn — which classes of distractor, at what shares — so two versions' rates are rates over the same difficulty. `tools/check-attribution.mjs` already prints the sensitivity beside the rate. |
| 2 | §6.4's θ_D / θ'_D row registers the side and level of the one-sided limit but names no estimator, where the three sibling rows name Clopper-Pearson. `tools/check-judge.mjs` computes both and lets the harsher decide. | audit §156 | Name the estimator in the row, as the sibling rows do. |
| 3 | pair_holdout = ½ is registered, but nothing requires the held-out half to be authored (or set aside) BEFORE the judge is developed. This repository's judge was written against the whole pair set, so no half of it is held out, and since M_eq = 8 is exact, held-out pairs can only REPLACE shipped ones. | audit §159 | State the ordering: the split is fixed at Stage 2/3 before any normalizer work reads the pairs, or the held-out half is authored after the judge freezes and replaces half the shipped set. |
| 4 | §4.5-f defines a gold set over "the norm the task turns on", and only trap tasks (§4.3 `targets_norm`) have that defined. For the framework-independent code-producing tasks the phrase is undefined. This version resolved it three ways — a `turns_on_norm` field grounded in the prompt, an api-form basis for Migration tasks, an exemption for the rest — and recorded the resolution as a decision, not a reading. | audit §161 | Define the bases in §4.5-f itself: targeted norm, turned-on norm (with the prompt sentence), migrated API form, or no set — and say which of the four quantities read each basis. |
| 5 | §7.5 publishes a push-bundle gold coverage, and under §3.1's own design — the C1 bundle is the fixed retriever applied to the run's raw prompt, over the WHOLE corpus, whole documents only — that row publishes ~0 almost identically on a realistic corpus. Measured (`corpus/gold-rank.json`): the best gold rank under the prompt has median 197 of 1687; under the norm's own words, 65; within the run's own framework alone, 9. The dominant factor is the cross-framework competition §3.1 admits deliberately (and `check-push` asserts as the observable of the whole-corpus rule); the secondary one is the prompt's vocabulary. A row that is ~0 by construction says nothing while saying it truthfully. | audit §162–§163 | Either declare the coverage row a design property with its expected magnitude, or define the C1 bundle's query in §3.1 (extracted query, framework-weighted ranking, or sub-document retrieval — each currently contradicts a frozen sentence). |
| 6 | (weak) §5.2-D's two demotion grounds — θ_D exceeded, and the out-of-class class not measurable — are stated apart in the spec but collapse into one sentence in any summary of the branch, which twice produced instrument text that read as "validated judge" the moment one ground moved. | audit §157–§159 | A sentence in §5.2-D naming both grounds side by side, so a summarizer has one thing to quote. |

What is NOT here: absences §12 assigns to a later stage (the harness, the
registry, the classifier, κ_R's second judge) — those are debts of a stage,
not holes in a section; and instrument defects, which are fixed where they
are found and recorded in the audit.
