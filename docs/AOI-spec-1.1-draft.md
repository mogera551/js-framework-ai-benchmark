# AOI 1.1 — draft

**Opened 2026-12-19 (audit §289). Closed 2026-12-25: 1.1 is adopted and canonical
(`docs/AOI-spec-1.1.md`, audit §341).** This was the working document and not the
specification. It is kept as the record of what 1.1 took up of the issues and of
`docs/AOI-spec-1.0-carry-forward.md`, in what order, what was registered before its runs,
and what the user decided. What is open goes on in `docs/AOI-spec-1.1-carry-forward.md`.

The comparison with AOI@2026-12 is what §7.6's declaration says, and not what the
version's number suggests.

---

## What 1.1 is (decided by the user on 2026-12-19)

The review of 2026-12-18 read the open issues (#6–#24), the carry-forward record
and §12 and §14, and put two decisions to the user. The user took the
recommendation on both.

1. **1.1 measures, and it is aimed at discrimination.**
   - It takes up Phases 1–3 of the roadmap issue (#18): a reanalysis of the
     first measurement, the instrument fixes, and a pilot of harder tasks.
   - Its scored measurement uses the same panel: claude-opus-5-5 and
     claude-sonnet-5-5, with the five frameworks.
   - The scored measurement runs only if the pilot meets adoption criteria
     registered before the pilot ran. If no task meets them, the scored runs
     are not made, and the user decides what 1.1 then is.
   - Widening the panel (#17) and an unfamiliar framework (#13) go to a version
     after 1.1.
   - **Changed on 2026-12-23 (audit §334, §335), by the user on the recommendation.**
     The candidates came out easy, and success does not tell the frameworks apart at these
     models. 1.1 measures the effort of reaching green instead, on the same panel, by the
     second part of the pre-registration. The nine axes are not measured again: 1.0's
     values stand with their known faults.
2. **1.1's core sets keep running under vitest with happy-dom / jsdom.**
   - The three pilot candidates (multi-level derived state, combined
     asynchronous races, continuous change) can all be written there. The
     asynchronous norms are already measured there by today's trap tasks.
   - §3.6's execution mode and the frozen components keep their runtime, and
     no procedure for removing flaky assertions is needed.
   - The real browser comes with the tasks that need it (Reload, Another tab,
     IME, IntersectionObserver) at a version after 1.1.

The ground for decision 1:

- **Measuring again with the instruments fixed and today's tasks** (the
  cheapest option) would leave the constants in place. #6's table shows V, T
  and I do not move with the tasks as they are, and P stays at the ceiling: 99.91%
  of the scored runs ended green, 97.46% at the first submission.
- **Taking in Phase 4 as well** would need the tool surface aligned across
  vendors, and a scaffold, references, corpus documents and a core set for each
  added framework. It would multiply the time and the cost. Widening the panel
  before the method is stable would leave no way to tell which change moved a
  value.
- **What A leaves:** one vendor's models. A result cannot be said to hold
  beyond them.

The ground for decision 2:

- **A real browser** (Playwright) would bring all of the seam-app method (#6),
  but changes §3.6 and §9-4, needs a procedure that drops assertions which vary
  across N runs of a reference, and adds noise to P, whose green is binary.
- **Running both** would split the green verdict across two environments and
  change the frozen members as much as a switch would.
- **What A leaves:** about half of #6's Intent checklist (Reload, Another tab,
  IME, real focus, IntersectionObserver), and those of #7's boundary norms that
  need layout, focus or composition events.

---

## What 1.1 keeps from 1.0

- **1.1 measures (§14-1).** It runs the stages of §12 it needs, under its own
  stamp. Any frozen member it changes is frozen again under a new identifier.
- **Pre-registration (§0.2-4).** The hypotheses, the pilot's adoption criteria
  and the treatment of a constant axis are written in this document before the
  pilot's results exist. A task is never chosen because the frameworks
  differed on it at the pilot (#6): that would make the difference.
- **The held-out variant is authored for 1.1 (§9-3, §14-6).** Whether the
  scored cells read it is #32.
- **1.0's published values stay re-derivable.** The publication set and the
  scorer at commit `66eddafaebba` re-derive them (audit §288). The tools at the
  head of the repository may change, but until a change is meant to move the
  scorer, scoring the 5,600 runs at the head gives the published report byte for
  byte, and that is checked (Step 0). A change that moves it is recorded with
  what it moves.
- **The trace schema is cut once.** If 1.1 takes any change to the schema, the
  changes go into one successor, `aoi-trace/0.8` (#25), cut as §12's Stage 1 row
  says and never edited into 0.7.

## Definition of done

1.1 is adopted when all of these hold:

1. Every issue and carried item listed below is closed in one of three ways:
   settled by 1.1's text or instruments; carried to a later version, with what
   is open; or declined, with the reason.
2. The comparison was registered here before any run it reads (the second part of the
   pre-registration), and the runs were read by it.
3. The measurement of effort was run and published with what it can and cannot say. The
   nine axes are not measured again, by the user's decision of 2026-12-23, and the
   publication says that 1.0's values stand and with what known faults.
4. The publication names the two commits the runs were made at, and the set of §2.4 is
   built for them.

(Until 2026-12-23 items 2 to 4 asked for a pilot read against its adoption criteria, a
scored measurement on the tasks they admitted, and the frozen members' new identifiers.)

---

## What the roadmap issue left out (the review of 2026-12-18)

1. **The execution environment had no step.** #6, #7, #9 and #22 each depend on
   it. Decision 2 settles the direction; the details are Step 2.
2. **Nine carried items had no issue** (1, 7, 9, 10, 11, 12, 14, 15, 17), and
   of the list "What the instruments change before the next measurement" only
   the refusal of unknown arguments had one (#19). Issues #25–#33 now cover them.
3. **Changes to the trace schema were spread over six places** (carry-forward 7,
   8 and 12; #12, #15 and #22). #25 gathers them into one cut.
4. **Nothing checked that work on the tools leaves 1.0's values re-derivable.**
   Step 0 adds the check before the tools are touched.
5. **Budget and credentials.** The ledger stands at $652.90 against a cap of
   $675. By the ledger, about $27 of the account's credit is left (the Console
   balance of $226 on 2026-12-11, less the $198.87 the opus half spent). The key
   expires on 2027-01-08. Steps 0–3 spend nothing on the API; Step 4 needs credit
   and a new key, which are the user's.

---

## Found at Step 0: the withheld members are in a public repository

**Found 2026-12-19 (audit §290). Decided by the user on 2026-12-19 (audit §291):
the repository stays public, the finding is carry-forward 24, and 1.1 keeps its
withheld members in a private location the harness reads. Where, and how the
harness and the checks reach it, is taken at Step 2 and built at Step 3.**

§9-4 marks three members withheld: the held-out variants of every task, the
answer keys and schemas of the held-out side, and the harness-held core
acceptance set. §2.4 and the publication set keep them out (audit §272, §288).

This repository, `mogera551/js-framework-ai-benchmark`, has been public since it
was created on 2026-07-25, and its `main` holds all three:

- `tasks/*/variants/v2.md`, the held-out wording of all 51 tasks (in the
  repository since 2026-08-27 or earlier);
- `tasks/*/answer/v2/`, the held-out side's answer keys and schemas;
- `tasks/*/core/`, 875 files of core acceptance sets.

So audit §288's "v2 has not left the repository" is not so: v2 was public before
1.0 released it, and the core sets have been public throughout.

What it bears on:

- **The first measurement.** The contamination gap of §9-3 compares a public and
  a held-out side that were both public. Whether a model of the panel could have
  learned either depends on its training cutoff against 2026-07-25; that is not
  established here.
- **1.1.** Its held-out wordings, their keys and its core sets have to be
  authored and kept somewhere this repository does not publish, or §9-4 is broken
  again from the start. Where they live and how the harness reads them is a
  decision before Step 4's authoring, and it changes the harness.
- **Later models.** A model trained after 2026-07 may have read the first
  measurement's core sets and both wordings. The 51 tasks cannot serve as a
  withheld side for a later measurement.

The options and the recommendation are in audit §290.

---

## Disposition

The step is where the item is taken. "Carried" means to a version after 1.1.

### The issues

| Issue | Step | Note |
|---|---|---|
| #6 tasks at the ceiling | 2, 4 | Three candidates (derived state, asynchronous races, continuous change); jsdom only (decision 2) |
| #7 platform knowledge | 2 | Under decision 2 the recommended route is #7's own option 1: platform logic handed over as framework-free `given` modules. Boundary norms needing IME or layout are carried |
| #8 Vanilla conversion | 2 | Whether it is a fourth pilot candidate. If not, carried with the reason |
| #9 runtime efficiency | 2, 3 | Only as an unscored view, if taken. Its counts (MutationObserver, listeners, timers) are expected to work under jsdom; to be confirmed |
| #10 reanalysis | 1 | Diagnostics on 1.0; nothing published moves (§14-2) |
| #11 R decomposed | 2, 3 | With carry-forward 19; changes §7.6 comparability |
| #12 continuous change | 2, 4 | One of the three candidates; needs #25's series and stage fields |
| #13 unfamiliar framework | — | Carried (decision 1) |
| #14 D by structure | 2, 3 | Unscored view first |
| #15 development cost | 1, 3 | Views from existing data at Step 1; per-call usage needs #25 |
| #16 four groups | 2 | Presentation; §8.2's report is built at Step 5 |
| #17 wider panel | — | Carried (decision 1) |
| #18 roadmap | — | This document is its working plan |
| #19 unknown arguments | 0 | Before the tools are worked on |
| #20 README and scripts | 0 | The test and check entry points, and 1.0's re-derivation check |
| #21 re-scoring procedure | 0 | Independent of 1.1; due before the publication repository is made public |
| #22 exec.* and shipped tests | 2, 3 | With carry-forward 8, 13 and 23 |
| #23 I's detection rate | 2, 3 | Unscored view; with carry-forward 20 |
| #24 F and T classifiers | 3 | With carry-forward 6 and 21 |
| #25 schema 0.8 | 3 | One cut |
| #26 C-mix floor (cf 1) | 2, 4 | A re-run of §3.5's check needs an 80-run C-mix arm |
| #27 angular zone, hydration (cf 9) | 2 | Decided at §293: the scaffold made zoneless; hydration only if such a task is selected |
| #28 P's population, wording (cf 10) | 2 | With §10-1's allocation and #32 |
| #29 trap tool (cf 11) | 3 | Before any trap task is selected again |
| #30 trap placement with no gold document (cf 14) | 2 | Before the trap selection freezes |
| #31 effective-weight norm (cf 15) | 2 | After the axes' treatment is settled |
| #32 held-out variant (cf 17) | 2 | Before any wording is written |
| #33 instruments to 1.0's text | 3 | The list in the carry-forward record |

### The carried items

| Item | Where |
|---|---|
| 1 | #26 |
| 2 | Re-sized on 1.1's pilot (Step 4), with u₀ and v₀; bears on #11 and #13 |
| 5 | Step 2, with #15 and carry-forward 19 |
| 6 | #24 (classifiers, and a rule admitting an instrument as a judge); whether R4–R5 take R2–R3 down with them is with #11 |
| 7, 8, 12 | #25 |
| 9 | #27 |
| 10 | #28 |
| 11 | #29 |
| 13 | Step 1 (sensitivity), Step 2 (one value per framework, what counts as a step, a green after a hint), Step 4 (derived over every pilot run its row names); with #22 |
| 14 | #30 |
| 15 | #31 |
| 17 | #32 |
| 19 | Steps 1, 2 and 4: discrimination at Step 1, the treatment of a constant axis registered at Step 2, a discrimination check on the pilot at Step 4 |
| 20 | #23 |
| 21 | #24 |
| 22 | #14, and green pairs of different approaches authored before D is scored |
| 23 | #22 |
| 24 | Steps 2 and 3: the private location of 1.1's withheld members (decided at §291 that there is one) |
| 25 | Step 3: the neutral step for a task with no norm (decided at §294) |
| 26 | Step 4: the core runner, found at §323 and decided at §324 |
| 27 | Step 4: the angular core runner, found at §331 and decided at §332 |
| 28 | Step 4: a submission in the same response as a refused write, found at §333 and decided at §334 |
| 29 | Step 4: user acts one at a time, found at §333 and decided at §334 |
| The instruments list | #33 (and #19, #25) |

---

## Work order

### Step 0 — groundwork (no spend)

1. This document, audit §289, issues #25–#33, and a note on #18 naming the two
   decisions.
2. **#20.** One entry point each for the tests and the checks, through a runner
   that names what failed and how many. Each test and check is run once to
   record what it needs (installed examples, local traces, network), how long it
   takes and its result. A README at the root.
3. **1.0's re-derivation as a check.** The 5,600 runs are scored and the
   publication assembled into a temporary directory, and the result is compared
   with `corpus/publication-0.9.json` byte for byte, as audit §285 did. It needs
   the local Stage 5 traces and takes a few minutes, so it is a check of its own.
4. **#19.** A shared argument parser that refuses an unknown argument and answers
   `--help`, first in the tools that write a tracked file by default, then in the
   rest. Changing the harness moves its stamp; 1.1 freezes the harness again in
   any case, and 1.0's harness@50918d1b684e806e stays reachable at `66eddafaebba`.
5. **#21**, when convenient: the procedure in the publication repository's
   README, and a `--root` argument for the scorer.

**Where Step 0 stands (audit §290).**

- Done: 1 to 4. `npm test`, `npm run check` and `npm run check:publication`
  run through `tools/run-suite.mjs`, with quick variants; `README.md` is at the
  root. 77 existing tools and the two new ones check their arguments through
  `tools/lib/cli.mjs`, and `tools/bundle-verify.mjs` does the same inline, since
  it ships alone as `verify.mjs`.
- Not done: the five tools whose digests a stamp carries (`harness.mjs`,
  `push-bundle.mjs`, `retrieve.mjs`, `judge.mjs`, `tokenizer.mjs`) still ignore
  an unknown argument. They are changed at Step 3 with the re-freeze. #21 is not
  started.
- Found on the way, each recorded in audit §290:
  - the withheld members are in this public repository (the section above);
  - a fresh checkout with `core.autocrlf` on failed `tools/test-build-traces.mjs`
    on all 400 files of the 0.6 sample: `.gitattributes` now keeps the samples
    and keys as committed;
  - `tasks/t-fix-sync/injections.json` fails `aoi-injections/0.6` (four
    `_`-prefixed notes, and `task` a string where the schema has an object)
    while `tools/check-injections.mjs` passes it. It is a frozen record; it goes
    with #25;
  - `tools/record-gate3.mjs` took no argument and rewrote
    `catalog/panel.proposed.json` whatever it was given, `--help` included, and
    `tools/consolidate/revert.mjs` with no argument rewrote the consolidated 0.9
    text with LF line ends. Both now stop;
  - 16 tools read flags their leading comment does not list, so `--help` does
    not show them. The flags are declared; the comments are left as they are.

### Step 1 — reanalysis of the first measurement (#10, no spend)

- Discrimination of each view (between-framework variance against the variance
  across seeds and wordings), the composite before B, N_idle's sensitivity from 4
  to 12, reads before submission by framework and task, first-submission
  against repaired success, the failures classified, and the cost views of #15.
- These are diagnostics of 1.0. Nothing published moves (§14-2), and none of
  them becomes a rule of 1.0.
- They come before 1.1's own results, so they may inform its design. They do
  not choose tasks by the differences between frameworks.

**Done (audit §292).** `docs/AOI-1.0-reanalysis.md` and `corpus/reanalysis-1.0.json`,
from `tools/score/reanalyze.mjs`. What it gives Step 2:

- Five axes never moved, and the composite has a ceiling of 63.14 under them. The
  frameworks are separated by three local things: P at vue × sonnet (one task's
  first submission), A at angular × opus (files read before submitting), and B.
- A and the order of the first two turn on N_idle: react leads at 6 and below,
  svelte at 7 and above. 50 of the 66 hints are every run of one wording
  (t-repair-todo v2).
- The trap tasks separate the frameworks at the first submission (solid × opus
  0.77, all others 0.97 or more, one task carrying it), which the published R,
  read at the end of the run, does not see.
- Output tokens and steps differ by framework more than the composite does;
  input tokens are not recorded.

### Step 2 — design decisions (no spend)

Each is put to the user with options and a recommendation, in this order:

1. The core-set conventions under jsdom: timers, network stubs, and angular's
   change detection (#27).
2. The agent's `exec.*` tools and the shipped tests (#22, carry-forward 23), with
   what N_idle counts (carry-forward 13).
3. Whether the scored cells read the held-out variant (#32), P's population and
   seeds (#28), and so the number of wordings per task and §10-1's allocation;
   and where the withheld members live and how the harness reads them
   (carry-forward 24).
4. The treatment of a constant axis (carry-forward 19), R's decomposition (#11),
   I's detection-rate view (#23), the rule admitting a classifier as a judge
   (#24), and which unscored views 1.1 publishes (#9, #14, #15).
5. The trap pool (#30) and the effective-weight norm (#31), once 4 is settled.
6. The scored measurement's task set: the current selection with the admitted
   tasks, or a new selection; and whether #8 is a fourth candidate. C-mix (#26).
7. **Pre-registration**, written in this document before Step 4: the hypotheses
   of #18, the adoption criteria (the pooled difficulty of a task across the
   frameworks at the pilot, for instance a success rate between 0.3 and 0.8;
   never a difference between frameworks), and the discrimination check of
   carry-forward 19.

**Decided so far.**

- **1, the frameworks' versions (audit §293).** 1.1 keeps the versions 1.0 froze:
  angular 20.3.29, react 19.2.8, solid 1.9.15, svelte 5.56.10, vue 3.5.41. The
  catalog's classification, the corpus pins, the scaffolds and the gates stand,
  and no change of version is mixed into the comparison with 1.0.
- **1, angular's change detection (#27, audit §293).** angular's scaffold is made
  again with the same CLI and `ng new --zoneless` (the option is in
  `@schematics/angular` 20.3's `ng new` schema), so the application and the core
  set run zoneless alike. Code that relies on zone.js then fails in the
  application as well, and counts as a real defect. This changes angular's
  scaffold, its code / documentation classification (§3.6) and its gates, at
  Step 3. A hydration mount (the rest of #27) is decided only if 1.1 selects a
  hydration task.
- **1, asynchronous order in the new tasks (audit §293).** A task that turns on the
  order of answers hands over a framework-free service module, and its core set
  replaces that module (`vi.mock`) with one whose answers the test releases: which
  call, in what order, answered or failed. Time comes through the same module's
  `now()`. The prompt says the module is to be used. Fake timers are not used:
  they meet the frameworks' own schedulers unevenly. The existing tasks keep
  their real-timer answers.
- **2, the agent's tools (#22, carry-forward 23; audit §294).** The agent gets
  `exec.build` and `exec.test` under C2 and C3. They are not offered under C0, C1
  or C-mix, where §5.2-P's one-shot window allows no agent-emitted `exec.*` event
  before the first submission. Every code task 1.1 scores ships tests (§4.5-c as
  1.0 has it). An assertion only the core set holds (a trap's or a race's point)
  is never among the shipped tests. The harness's own build gets an event type of
  its own (#25, carry-forward 8).
- **2, N_idle (carry-forward 13; audit §294).** N_idle counts consecutive steps
  that change nothing: reads, searches and document opens. A write, an `exec.*`
  call or a submission resets the count. One value serves every framework. It is
  derived on 1.1's pilot over every run its row names, both wordings. A's
  definition stays (any hint makes a run not unaided); a view publishes beside it
  the share of hinted runs green at their next submission.
- **2, the hint on a task with no norm (carry-forward 25; audit §294).** A task with
  no norm gets a neutral step instead of the ladder's step 1, which says a
  requirement is missing from the prompt. The ladder gains that entry; its
  wording is checked like the others (no diagnosis, the same for every task).
- **3, the held-out variant (#32, carry-forward 17; audit §295).** The scored
  cells do not read it. Each task has two public paraphrase wordings, which are
  §4.5-a's n_para = 2 and the scored allocation, and a third, held-out wording,
  authored privately. The held-out wording runs in an allocation of its own (for
  instance C2 at s_base 5, 50 runs a task across the panel) that feeds §9-3's
  contamination gap alone, read against the spread between the two public
  wordings. Every scored value is then re-derivable from the published set.
- **3, P's population (#28, carry-forward 10; audit §295).** P's cells run at the
  recommended s_base of 10 (40 runs a point instead of 20), and 1.1's new
  Generation tasks join P's population. Every wording says the same thing about
  what a question's "behaviour" includes, its stated precondition included or
  not.
- **3, where the withheld members live (carry-forward 24; audit §295).** In a new
  private GitHub repository cloned beside this one: 1.1's core sets, held-out
  wordings, their answer keys and schemas. The harness and the checks read it
  from a path an environment variable gives; this repository holds each withheld
  file's digest, so the tasks object still names them; the publication
  repository never receives them. The repository is created at Step 3, its name
  confirmed with the user first.
- **4, what is scored (carry-forward 19; audit §296).** 1.1 keeps 1.0's axes and
  weights. Every new quantity enters as an unscored view, and a view is promoted
  to a score at a later version, never on 1.1's own data. An axis that is constant
  over the panel is kept and published with its state, "constant at the floor" or
  "constant at the ceiling". The discrimination check (the ratio of
  `docs/AOI-1.0-reanalysis.md` §1) is registered before the pilot and read on it.
  The only differences from 1.0 in what a run is are Step 2's decisions above
  (the tools, N_idle, the hint).
- **4, the views 1.1 adds (#11, #23, #15; audit §296).** Norm compliance at the first
  submission and at the run's end, with R's stages shown as "not observed" where a
  run did not search, rather than as 0 (#11). I's detection and false-flag rates
  per route, with Youden's J, the false flags taken on the ten registered
  reference implementations (#23, carry-forward 20). Development cost: input and
  output tokens, steps, submissions, lines added; input tokens are recorded under
  #25 (#15). D by the distribution of approaches (#14) and runtime efficiency (#9)
  go to a later version.
- **4, classifiers as judges (#24, carry-forward 6 and 21; audit §296).** A
  deterministic classifier is admitted as a judge when it passes a conformance
  test of its own: false-negative and false-positive rates on synthetic positive
  and negative examples, against thresholds registered before the pilot. 1.1
  builds two: F's (invented and borrowed APIs, from type-check diagnostics and
  import sources) and T's version-mixing one (old and current APIs by AST
  pattern). One that passes is scored as 1.0 defines it — F as the deduction, T
  as the version-mixing rate — these being quantities 1.0 defined and could not
  compute, not new scores. T is scored only where the classifier agrees, which
  closes carry-forward 21.
- **5, the trap pool (#30, carry-forward 14; audit §297).** A placement with no gold
  document for a framework is kept out of §4.1's pool before the selection, and
  the selection draws another placement for that framework. The selection then
  leaves no placement untrapped for that cause, and §5.3's list needs no sixth.
  Applied at audit §304: the three placements carry-forward 14 named (svelte's L4,
  solid's L1 and L4) leave the pool, svelte's L4 moves to
  n-list-row-interaction-lost, and solid's four placements all move, the
  selection's total order reordering the levels that had gold too. The selection
  is no longer the same across the panel: every framework still runs four trap
  tasks and sixteen tasks, and a manifest's `selected` says the task is placed for
  at least one framework (nine trap tasks).
- **5, the effective-weight norm (#31, carry-forward 15; audit §297).** Stage 4's
  settlement checks the norm at every demotion set X ⊆ {D, L} the version can
  reach. A breach that only a demoted L produces is placed in the per-framework
  class: published, a revision candidate, never a trigger, L's demotion being a
  per-framework quantity as R's placement is. 1.0's weights stay (4 above).
- **6, the scored task set (audit §297).** 1.0's 16 tasks stay, and each pilot
  candidate the adoption criteria admit joins its cell. Every cell of the type ×
  level matrix stays filled and the comparison with 1.0 is kept. That the 16
  tasks' core sets are public (carry-forward 24) is stated as a limitation. With
  the pool rule above, the sixteen are 1.0's at react, vue and angular; svelte keeps
  fifteen and draws another L4 trap task, and solid keeps the twelve non-trap tasks
  and draws four other trap tasks (audit §304). R's comparison with 1.0 at svelte
  and solid is across different tasks, which 1.1's text states as a limitation.
- **6, where the pilot candidates sit (audit §297).**
  - Multi-level derived state is two tasks: building it (Generation L3) and a
    change on top of it, a per-department discount that leaves past results as
    they were (Modification L4).
  - Combined asynchronous races is a Modification L4 task: search, removal, retry
    and an optimistic update with rollback added to an existing list
    application, with the answers' order released by the test (1 above) and the
    race points held by the core set alone.
  - Continuous change (#12) is an unscored arm: series of stages, carried by the
    series and stage fields of `aoi-trace/0.8` (#25).
- **6, #8 and C-mix (#26; audit §297).** #8, converting a Vanilla application, goes
  to a later version: it needs a task type and weights of its own, which 4 above
  rules out for 1.1. C-mix keeps 1.0's frozen set, and §3.5's motivating sentence
  is narrowed to the regime that set reaches; a floor or a construction rule goes
  to a later version.

### Pre-registration (2026-12-19, audit §298)

**A second part, in force since 2026-12-23, follows this one and withdraws its adoption
criteria, its discrimination check and its pilot. What is withdrawn stays below as it was
written; the second part says what stands.**

**Written before any run of 1.1, and decided by the user on the recommendation.**
What follows is not changed after the pilot's results exist. A departure from it
is recorded as a departure, with the reason, and is not a rule (§0.2-4). The
commit that writes this section is the one Step 4 cites.

**The questions (from #18).** Each is registered as a question, the quantity that
answers it and how that quantity is read. No direction is predicted, so what 1.1
can say is what it saw, not what it confirmed.

| | Question | Quantity | Reading |
|---|---|---|---|
| H1 | Does a framework's way of writing change how often an agent breaks a norm it was not told about? | Norm compliance on the trap runs, at the first submission and at the run's end (the #11 view) | Per framework and model, with intervals; the discrimination ratio below |
| H2 | Does automatic dependency tracking make a change to derived state easier? | On the derived-state change (Modification L4): green at the first submission and at the end; in the continuous-change arm, the stages survived | Per framework and model, with intervals. Which frameworks track dependencies automatically is described, not used to predict |
| H4 | Is less boilerplate associated with more success? | B's count against the green rate at the first submission over the scored set, at the ten framework × model points | Spearman's rank correlation over the ten points, reported with its value and nothing more |
| H5 | Do type and compiler diagnostics help an agent repair on its own? | The runs whose first build fails with diagnostics, and of them the share that end green with no hint; beside it the share of runs calling `exec.build` before their first submission | Per framework and model, with intervals |

H3 (does freedom cost consistency) and H6 (does convergence help maintenance) need
the distribution of approaches (#14), which is for a later version. 1.1 does not
answer them.

**The adoption criteria for the pilot's candidates.**

- A scored candidate (the Generation L3 task and the two Modification L4 tasks) is
  admitted when its rate of runs green at their first submission under C2,
  pooled over the five frameworks, both models, both public wordings and five
  seeds (100 runs), lies between 0.3 and 0.8 inclusive.
- It must also stand as a task: its reference implementation is green at every
  framework; its negative control, where it has one, fails the assertions only
  the core set holds; and the reference run ten times gives every core assertion
  the same verdict each time.
- The continuous-change arm is admitted, as an unscored arm, when the median
  number of stages its series survive is above the first stage and below the
  last.
- No difference between frameworks enters any criterion.
- If no scored candidate is admitted, the scored measurement is not run, and the
  user decides what 1.1 is.

**The discrimination check.** For each axis and each view, on the pilot: the
variance between the frameworks' values against the replicate noise, computed as
`tools/score/reanalyze.mjs` computes it (replicates by wording × seed mod 5; the
noise the replicate variance averaged over the points, divided by the replicates
and by two points a framework). A ratio of 3 or more is read as separating the
panel: roughly the 95% point for five frameworks, a reading and not a test. The
check is published. It is not a condition for the scored measurement.

**The pilot.** About 1,020 runs, all at claude-opus-5-5 and claude-sonnet-5-5:

| Part | Runs |
|---|---:|
| The three scored candidates under C2: 5 frameworks × 2 models × 2 wordings × 5 seeds | 300 |
| The Generation L3 candidate under C0, for P's population | 100 |
| 1.0's 16 tasks under C2, one seed a wording, to derive N_idle and run_limit from runs with the new tools and counting | 320 |
| The continuous-change arm: 60 series (5 × 2 × 2 × 3 seeds) of about five stages | about 300 |

- §6.4's rows that a pilot sets (N_idle, run_limit, the C2 firing rate p₁ and
  the hint rates u₀ and v₀ among them) are derived from these runs, over every
  run each row names, both wordings.
- A smoke run prices one run of each new part first. The estimate goes to the user
  before the pilot runs. At the first measurement's mean the pilot would cost
  about $50; with the harder tasks and the tools it may come to $150–250.
- The pilot needs credit and a key valid past 2027-01-08 (the current one expires
  then); both are the user's.

**The classifiers' conformance test (added 2026-12-20, audit §306, before any run
of 1.1).** Step 2, 4 admits a deterministic classifier as a judge when it passes a
conformance test whose thresholds are registered before the pilot; this is that
registration, decided by the user on the recommendation.

- **The criterion is 1.0's.** Each classifier — F's borrowed class, F's invented
  class, and T's version-mixing classifier, each on its own — is put to N_κ = 200
  synthetic items (§6.4's κ_R row registers 200 for these classifiers): 100
  positive and 100 negative, 20 and 20 a framework. It is admitted when Cohen's κ
  between its verdicts and the labels the items carry by construction is at or
  above κ_R = 0.7, judged on the point estimate as that row judges it. The labels
  known by construction stand where 1.0 put a second blinded judge. The
  false-negative and false-positive rates are published with κ, per framework and
  pooled. No new constant is registered. A class below κ_R is handled as §6.2 and
  §5.2-T handle an agreement below κ_R.
- **The items are made by injection into the references** (§4.4's way: the label
  is known by construction). A positive is a reference implementation with one
  form injected from a substitution table written per framework and class before
  the pilot — a borrowed form, an invented API, or a previous-version form. A
  negative is a reference as it is, or with a change that resembles a positive and
  is not one (a previous API named in a comment or a string, a current-API
  identifier sharing an old name). The items and the table are written by the one
  author who writes the classifiers, which is published as a limitation.
- **F's classifier.** Invented: the framework's own checker is run on the final
  artifact — `tsc` for react and solid, `vue-tsc` for vue, `svelte-check` for
  svelte, `ngc` with the scaffold's `strictTemplates` for angular — and only the
  diagnostics saying that an API the framework's packages declare does not exist,
  is misnamed or is called with the wrong signature are counted. Borrowed: an
  import from another framework's package, an import from the framework's own
  package of a name another framework's package exports and this one does not,
  and the cross-framework idioms of a table registered before the pilot (`className`
  in a solid component, for one). Two things are published with F: svelte's
  build runs no type check, so its green artifacts can carry what the other four
  builds refuse; and F enters a composite only where the panel anchors φ (the F
  transfer row), which a panel whose median framework has a rate of 0 does not.
- **T's classifier** counts, by AST pattern, the previous-API forms each Migration
  task's manifest names for the framework (`migration.previous_api`), the
  patterns registered before the pilot. Its control: every starting tree is
  classified as mixing and every reference as not. A previous-version form the
  manifest does not name is not counted, which is published as a limitation.

**I's classification (added 2026-12-20, audit §312, before any run of 1.1).** I is
scored on 1.0's frozen classification, unchanged. The reading of a flag that Step 3,
8 took for #23 (a flag counted only from a rule that caught a violation of the
norm) applies to that view alone.

### Pre-registration, second part: the effort of reaching green (2026-12-23, audit §334, §335)

**In force, decided by the user on 2026-12-23 on the recommendation, before any run it
reads was made.** 1.1 compares the effort of reaching green, with success as its
precondition. The commit that writes this section, with the tasks, the plan and the
reading it names, is the one the measurement cites. Nothing of it changes after that. A
departure from it is recorded as a departure, with the reason, and is not a rule (§0.2-4).
The text as it was proposed is at commit `6d0bf8bb`.

**Why it is written again, and what was seen before it.** The first part (2026-12-19)
compares success and admits a task whose first-submission green rate is 0.3 to 0.8. The
screen gave the candidates 0.90 to 1.00 (audit §331), and of 1.0's 142 first misses none
is a behaviour a user could see go wrong (audit §333): at these two models success does
not tell the frameworks apart. The effort was then read on 1.0's C2 runs, and it does
differ. That reading is therefore the reason for this comparison and is not a result of
it. `corpus/effort-1.0.json` holds it, read by the rule below: over its ten tasks
Angular's runs wrote 15% more output tokens than the five frameworks' mean, react's 9%
fewer, svelte's 7% fewer, vue's 3% more and solid's as many; F 2.57, p 0.0445. Three
things in it bear on the design:

- **The ratios of audit §333, 42 for sonnet and 72 for opus, are over these ten tasks
  alone** (24 and 57 as the rule below computes them). They set the frameworks against the
  noise of repeated runs. Set against how much the difference
  changes from task to task, which is what a statement about the frameworks needs, it is
  at the edge of being told from chance.
- **Angular's excess is in making a page.** It is 35% over the four Generation tasks and
  3% over the six that change one. vue's is one task, t-take-back.
- **One task carries much of it.** All ten of opus's runs of t-saved-notes at angular were
  given a hint. Without the runs given one that task cannot be compared, nine are left, and
  p is 0.18.

**The questions.**

- **E1:** does the framework change how much an agent has to write to reach green?
- **H2, on the arm:** does the effort of a change grow with what is already there, and
  more at some framework than at others?

No direction is predicted for either.

**The quantity, the runs, the precondition and the tests** are the head comment of
`tools/measure-effort.mjs`, which is part of this registration and holds the numbers.
In short:

- *Effort*: the output tokens from the first call to the first green submission. A call
  whose `write_files` the harness refused is left out, since what was refused is the shape
  of an argument to this harness's tool; the reading with such calls in is given beside.
- *Runs*: C2, the public wordings, code tasks that are no trap, both models. A run that
  does not end green is counted and not read.
- *Precondition*: a task is compared where at least three quarters of its runs end green
  at every framework and model. A task that is not is left out at all five, and named.
- *Main test (E1)*: over tasks, and **over the fifteen tasks 1.0 did not run**. Each task
  gives five numbers, a framework's mean log effort; F sets the frameworks against
  framework × task; p is by relabelling the frameworks within each task, 20,000 times from
  seed 334. They are read as separated at p ≤ 0.05. With fewer than ten such tasks nothing
  is tested.
- *Pairs*: a paired t test over the tasks for each of the ten pairs, adjusted by Holm. A
  pair is named at an adjusted p ≤ 0.05, and no other order is stated.
- *The arm (H2), unscored*: a series' slope of log effort over stages 2 to 5, the
  frameworks set against one another within each block of model, wording and seed, by
  relabelling within the block. The growth is read as differing at p ≤ 0.05, over at least
  four whole blocks of the eight. The stages each series ends green, and the frameworks'
  indices at each stage, are given beside. It is one series of changes, and the result is
  about that series.
- *Beside them, deciding nothing*: each model; the ratio on these tasks alone; making a
  page and changing one apart; every task with 1.0's among them, and 1.0's alone; the runs
  given no hint; calls, API time, and the output tokens other than the code written.

**Why 1.0's tasks do not enter the main test.** The measure was chosen because those ten
tasks showed a difference. Run again they would show it again, whatever is true of other
tasks. They are run once a wording, to see that the pattern stands under the new harness,
and are read beside.

**What the results can say.**

- *Separated*: at these two models, on tasks of this kind, the framework changes the
  effort, and the named pairs differ. It says nothing of why, of a harder task, or of
  another model.
- *Not separated*: with this many tasks the difference is not told from chance. That is
  not a showing that there is none. The indices are published with their intervals.

**What they are likely to show** (`corpus/effort-design-1.1.json`). Tasks drawn from 1.0's
ten with the runs' noise added: were the truth 1.0's, the main test separates in 92% of
measurements over 15 new tasks at two seeds a wording. Were the differences 0.7 of 1.0's,
which a measure chosen for having shown one should expect, it separates in 59%. **More
tasks help, and more runs of a task do not.** The arm, at 1.0's run-to-run noise, finds a
framework whose changes grow 10% a stage dearer than the others' in 98% of measurements
and one whose grow 5% dearer in 44%. A series starts each stage from its own tree, so its
noise is likely larger and these figures high.

**The fifteen tasks.** Eight make a page and seven change one. Chosen, and their text
fixed, before any live run of the twelve; the three candidates had met the smoke and the
screen of the first part.

| Task | What it is | Where it comes from |
|---|---|---|
| t-day-takings | makes a page (L3) | the first part's candidate |
| t-seat-plan | makes a page (L2) | written for this |
| t-bill-split | makes a page (L1) | written for this |
| t-quiz-round | makes a page (L2) | written for this |
| t-member-table | makes a page (L2) | written for this |
| t-packing-bags | makes a page (L2) | written for this |
| t-parcel-lookup | makes a page (L3) | written for this |
| t-habit-week | makes a page (L3) | written for this |
| t-department-discount | changes a page (L4) | the first part's candidate |
| t-book-search | changes a page (L4) | the first part's candidate |
| t-week-board | changes a page (L4) | the prototype of audit §333, its other four editions made |
| t-stock-room | changes a page (L4) | the prototype of audit §333, its other four editions made |
| t-contact-edit | changes a page (L4) | written for this |
| t-playlist-order | changes a page (L4) | written for this |
| t-album-choose | changes a page (L4) | written for this |

- A task enters where it stands: its reference is green at all five frameworks on each of
  ten runs, and its starting tree is not (`corpus/candidates-1.1.json` and
  `corpus/effort-tasks-1.1.json`, by `tools/check-candidate.mjs`). The first part's 0.3 to
  0.8 does not apply.
- No task is dropped after a live run but by the precondition, and none is added.
- The author of the tasks, their references and their core sets is the one who writes this
  registration and knew 1.0's figures. That is a limitation, and the publication states it.
  No difference between frameworks was looked at in choosing or writing one.

**What becomes of the first part.** Its adoption rate, its discrimination check as a
reading of success, and its pilot of 1,020 runs are withdrawn. No run was made under them
but the smoke (22) and the screen (60), which no criterion here reads, and
`tools/pilot.mjs` starts no paid session of the pilot. H4 becomes the rank correlation of
B's count with the effort index over the ten framework × model points, on the main test's
runs, reported with its value and nothing more. H5 stands as it is written, on the same
runs. H1 needs the trap runs and goes with the nine axes. The classifiers' conformance test
and I's classification stand as records of what the instruments are; no quantity here reads
them.

**The nine axes are not measured again in 1.1.** 1.0's values stand with their known
faults (carry-forward 26 to 29), and 1.1 is published as the measurement of effort.

**The instrument.** §6.4's registered values are 1.0's and no pilot derives them again: 3
of the 82 live runs under the new harness were given a hint. The share of runs given one is
published beside the result, and with it the reading of the runs that were given none.

- *The smoke* runs each of the twelve tasks no live run has met once, at v1, over the
  frameworks and models in turn. It prices them and shows the shape of the writes the
  harness refuses. A shape whose meaning is plain is then accepted, before the freeze. No
  rule reads the smoke's runs, and no task's text, reference or core set changes after it
  but to repair a fault of the instrument, which is recorded with what showed it.
- *The freeze* is the pair of commits, this repository's and the private one's, that the
  first paid session of the measurement records. A session starts only from clean trees,
  and one at another instrument is a departure, recorded with its reason and what moved.
  No component is frozen as an object of the catalogue: those objects hold a scored
  version's allocation, and 1.1 runs none.

**The runs and the estimate** (`tools/pilot.mjs --plan e1.1`, `tools/lib/effort-1.1.mjs`).
The price of a task no live run has met is read off a line fitted to the thirteen that
have one, by the size of the code its reference writes.

| Part | Runs | Dollars |
|---|---:|---:|
| Smoke (`--plan e1.1-smoke`) | 12 | 1 |
| The fifteen new tasks × 5 frameworks × 2 models × 2 wordings × 2 seeds | 600 | 49–58 |
| 1.0's ten tasks, the same at one seed | 200 | 10–13 |
| The arm: 5 × 2 × 2 × 2 series of five stages, after the other two | 200 | 14 |
| **All** | **1,012** | **74–86** |

About 25 hours of running. The ledger's cap leaves $110.53, and the Console's balance is
about $115 by calculation. The key expires on 2027-01-08. Each paid session is approved by
the user before it starts, and the estimate is made again after the smoke.

### Departure from the second part (2026-12-24, audit §337)

**Decided by the user on the recommendation, with 460 of the 1,000 runs made and before any
effort figure by framework was read.** The pre-registration above stands as it is written.
This section records what was done otherwise, and why.

**What showed it.** At run 400 the cost was running above the estimate. Two runs held most
of the excess, and reading them showed that `run_tests` told the agent which shipped tests
had failed and never why. The tool promises the test runner's output. The harness ran only
the reporter that writes to a file, so what came back was the names and a line saying where
the file was. It had been so since the tool was made (§301). The self-tests checked the
names, and none read what the model is sent. 1.0 has no such tool and is not touched.

**Whom it touched.** Of the 460 runs, 5 had a shipped test fail on the agent's own code,
over three tasks, and they hold 12.9% of all output tokens. The mistakes were real; what
the fault did was to leave the agent looking for them blind. A run that failed tests only
on the starting tree, before writing anything, had no mistake of its own to look for.

**What was done.** The pilot was stopped between two runs, after run 460, where every
framework, model and wording has the same cells. `run_tests` now hands over the runner's
own output, without colour codes and with this machine's path written as `.`. At all
five frameworks the reason of each failed test is inside the 6,000 characters the driver
keeps. `build` had always handed over the compiler's messages. Nothing else of the
instrument moved: no task, reference, core set, prompt or knob. The runs go on from 461 at
the repaired harness, and none is made again, since choosing which to repeat by how they
came out would bias the comparison.

**How it is read.** The main test is read as registered, over every run, and is published
so. Beside it the test is read again without the runs that failed a shipped test, on the
agent's own code, under the first harness; `tools/measure-effort.mjs` finds them by the
harness's digest in the trace. The registered reading overstates what those runs'
frameworks cost, and the second understates it, because a run whose code failed a test had
also gone wrong of itself. **So the frameworks are said to be separated, and a pair is
named, only where both readings have it.** 1.0's ten tasks and the arm are made wholly at
the repaired harness.

**What had been seen by then.** The task, framework and cost of the two runs that were read,
one at angular and one at vue; the cost by task; and that every run was green. No effort by
framework had been computed.

### Step 3 — the instruments (no spend)

What Step 2 decided, as work. Nothing here runs a model.

- **The trace schema** `aoi-trace/0.8`, cut once (#25): the agent's `exec.build`
  and `exec.test` beside an event type of the harness's own build;
  `not_applicable` for a gate that does not apply; a `stop_reason` for a stop
  from outside the run; a marker for a removal; the series and stage fields of the
  continuous-change arm; per-call usage, input tokens included; `task.variant`
  from the task's split; an event for a call of the wrong shape.
- **The harness**: `exec.build` and `exec.test` under C2 and C3; N_idle counting
  the steps that change nothing; the neutral step for a task with no norm
  (carry-forward 25); the rest of #33's list; the argument check of #19 in the
  five tools a stamp carries; reading the withheld members from the private
  repository's path.
- **angular's scaffold** made again with `ng new --zoneless`, with its
  classification (§3.6) and its gates.
- **The private repository** for the withheld members: created on 2026-12-19
  (audit §299) as `mogera551/js-framework-ai-benchmark-withheld`, cloned beside
  this one. The instruments are to read it through `AOI_WITHHELD_ROOT`.
- **The core-set mechanism** for a released-answer service, in all five frameworks'
  mounts. Moved to Step 4, to be built with the first asynchronous task that needs
  it (audit §303). Built with t-book-search (audit §326).
- **Shipped tests** for every code task 1.1 scores, 1.0's sixteen included, leaving
  out what only the core set holds.
- **The trap tool** (#29) and the trap pool rule (#30); the effective-weight check
  at every demotion set (#31).
- **The classifiers** for F and T with their conformance tests (#24), and the
  views #11, #23 (on the registered sample) and #15.
- **1.1's text**: the changes Step 2 decided, §3.5's narrowed sentence among them.

**Where Step 3 stands.**

- **The trace schema: done (audit §300).** `schema/aoi-trace-0.8.schema.json`, cut from
  0.7 by a script so that nothing unlisted moved: `harness.build`, `model.call` and
  `agent.rejected` as event types; `run.series`, `knobs.idle_counts`,
  `hint.given.wording` and the stop reason `external` with `run.end.stopped_by` as
  fields. `tools/validate-trace.mjs` reads it for a trace stamped `aoi-trace/0.8`;
  `tools/test-validator.mjs` holds a 0.8 fixture, a series stage, 14 rules each
  rejecting its violation, and the 0.7 artifact refusing three of 0.8's additions
  (46 checks). The injection record format keeps its schema: 1.1 adds no Repair
  task, so carry-forward 7 is carried. §2.1 and §2.2 of 1.1's text take the same
  rows when the text is written.
- **The harness: done (audit §301).** The 0.8 trace; the agent's `build` and
  `run_tests` under C2 and C3, with the shipped runner manifest laid into the
  tree; `harness.build`; N_idle counting the steps that change nothing, a
  detection resetting both counts; the neutral step, checked by
  `tools/check-ladder.mjs`; the run ending at its submission cap; README reads as
  `doc.open`; `model.call` per call; `external` stops, on which
  `tools/pilot.mjs` stops its plan; `agent.rejected`; the argument check; the
  task's side and version in the header; and withheld members read through
  `tools/lib/withheld.mjs` from `AOI_WITHHELD_ROOT`. Found and closed on the way:
  `read_file` could read outside the working tree and the core set laid in under
  `__core__/`, and `write_files` could write outside the tree; no run of the
  first measurement did either.
- **angular's scaffold: done (audit §302).** Made again by `tools/build-scaffolds.mjs`
  from the same pinned CLI (`@angular/cli@20.3.34`, npm's `before` at the gate run's
  instant) with `ng new --zoneless`, which the 16 angular pair specs now name.
  `provideZonelessChangeDetection()` replaces zone.js in the application and its
  spec; the file list still matches the gate record, and `@angular/core` is still
  20.3.29. All four gates of §3.6 verified on every angular task's reference (16 of
  16). The scaffold's digest is `ff79c0470638726f`.
- **Shipped tests: done (audit §303).** `tools/build-shipped-tests.mjs` cuts each
  task's core set to the assertions its shipped README names (registered in the
  manifest's `runner_manifest.shipped_assertions`), drops every other assertion,
  helper and comment, writes one test file per assertion under `tests/`, and lays
  the framework's mount beside the tree as `__shipped__/`, which the agent cannot
  read. Twelve of 1.0's sixteen tasks (the two Repair tasks already shipped theirs)
  and the five trap tasks §304's selection adds, 85 task × framework pairs.
  t-shout-box's three are hand-written, its core helpers reading the word its
  prompt avoids, and type through a helper laid beside the mount; t-move-up and t-row-shortcut have such identifiers renamed. On
  every pair the shipped tests pass on the reference and on every trap task's
  negative control, which the core set then catches; on a Migration or Modification
  task's starting tree they pass too, being the behaviour the change keeps, and
  where the task starts from the bare scaffold or a trap's starting tree they fail.
- **The trap tool, the pool rule and the weight check: done (audit §304).**
  `tools/measure-trap.mjs` requires a reference that builds and runs every
  registered assertion and reads the control's build (carry-forward 11), measuring
  on the frozen scaffolds with `--frozen`; after type-only fixes to seven references
  and five controls, the nine records the stricter rule changed bite, as do
  angular's four selected traps on its zoneless scaffold. `tools/select-traps.mjs`
  keeps a placement with no gold document out of the pool (carry-forward 14), and
  1.1's selection is written to `catalog/trap-selection-1.1.json`, 1.0's staying as
  it was for its publication to be re-derived; the five newly selected
  placements have pair specs derived by §253's rule, bite on the frozen scaffolds,
  and pass all four gates. `tools/measure-weights.mjs` reads the norm at every
  reachable demotion set (carry-forward 15): it holds, and the ten breaches only a
  demoted L makes (Repair L2 and L3, 2.0889 of the uniform share) are published
  and trigger nothing. angular's 51 gate specs gain the `--zoneless` §302 gave
  its pair specs.
- **1.0's publication re-derived again: done (audit §305).** §302 rebuilt angular's
  scaffold in place, and §7.5's prose row, which read `tools/scaffolds/<fw>`, gave
  2826 for angular's lockfile column where 1.0 published 2728. 1.0's angular
  scaffold is kept byte for byte under `corpus/scaffolds-0.9/angular/` (digest
  `c6a107d9396a7b3b`), and `tools/score/lib/scaffolds.mjs` finds a scaffold by the
  digest its records name, refusing one no place holds: the prose row by the digest
  of the mode records, and K's scaffold test files by the digest a run's mode field
  names. `npm run check:publication` re-derives both published files byte for byte.
  When the scorer reads 1.1's runs, the prose row is to read the mode records of
  1.1's freeze and find the rebuilt scaffold the same way.
- **T's version-mixing classifier: admitted (audit §307).** Its forms
  (`catalog/classifiers/version-forms-1.1.json`, fourteen patterns over the two
  Migration tasks, with the named forms it does not count and why) and its 200
  items (`tools/classifiers/items/`) were committed before the classifier was
  written. `tools/classifiers/version-mixing.mjs` reads scripts with the
  TypeScript parser and templates with a tokenizer that never reads a comment, a
  string or page text. Every starting tree is classified as mixing and every
  reference as not; on the items κ = 0.99 (100 of 100 positives, 99 of 100
  negatives), the one false positive being one the registered wording of
  `react.class-lifecycle` makes, kept as registered. `tools/check-classifiers.mjs`
  holds the record `corpus/classifier-conformance-1.1.json`. On 1.0's 400 Migration
  runs it finds no mixing at any framework: carry-forward 21 closes, since an
  unmigrated tree now fails the mixing view, but on that evidence T gains no
  separation, and 1.1 adds no Migration task. T's scoring with the view is the
  scorer's, with the views.
- **F's borrowed / invented classifier: admitted (audit §308).** Its rules
  (`catalog/classifiers/f-rules-1.1.json`), the export lists derived from the
  frozen scaffolds' type declarations (`f-exports-1.1.json`) and its items (260,
  200 to each class) were committed before the classifier was written.
  `tools/classifiers/f-classifier.mjs` runs the framework's own checker
  (`tools/classifiers/lib/checkers.mjs`: tsc, vue-tsc, svelte-check, ngc with
  strictTemplates, each frozen scaffold installed once) and keeps the diagnostics
  the rules name, and reads the borrowed forms no checker reports off the code.
  Every reference checks clean. Borrowed: κ = 1.0. Invented: κ = 0.98, the two
  misses being what the registered wording makes and kept as registered — a wrong
  signature on a signal reached through `this`, and a namespace import under
  another name, which TypeScript prints as `typeof React`. Limitations: ngc reports
  a template's diagnostics only where the scripts type-check; the green artifacts
  of four frameworks have passed their build's type check, so invented diagnostics
  come from submissions that are not green and from svelte's; and F enters a
  composite only where the panel anchors φ.
- **Step 3, 7 is done.** Next is 8: the views (#11, #23, #15) and the scorer that
  reads 0.8 traces — T's mixing view, F's rates and φ, the shipped tests' files
  kept out.
- **Step 3, 8's readings (audit §309, the user's decisions on the
  recommendation).** None moves a scored value. F's micro rate (§6.2's "per-API
  rate") divides a class's occurrences by the references to the framework's API in
  the artifact's scripts — names imported from its packages and its ambient names
  — the template-heavy frameworks' smaller denominators being disclosed. #11 reads
  a trap run as compliant at a submission when every core assertion the trap's
  negative control fails passes, at the first submission and at the last, green
  shown beside it. #23 takes its false flags, as §5.2-I says, on the reference
  implementations of the ten framework-independent code-producing tasks, both
  routes measured again there (carry-forward 20), a flag counting only where it is
  raised by a rule that caught a violation example of that norm.
- **The scorer's parts for 0.8 traces: done (audit §310).** A 0.8 run's record
  carries its shipped tests (the files laid from `shipped/<framework>/files`), the
  model's usage from `model.call` and the agent's own builds and test runs. The
  checkpoints keep only what a run changed, so a final artifact is the starting
  tree rebuilt as the harness lays it, held to the run's record of its file count
  and of every changed file's starting side, with the run's changes over it: read
  that way, 1.0's 400 Migration runs still show no version mixing (§307 holds).
  The version's admitted classifiers are read off its conformance record, refused
  where a classifier moved. T adds the mixing view on 0.8 runs where the version
  admits its classifier; F is measured on the final artifacts by
  `tools/score/measure-f.mjs` and scored from that record — macro and micro rates,
  φ by the F transfer row, not-measurable on a zero-rate or artifact-free panel —
  through `--version` and `--f-record`; #11 and #15 are views. At 0.9 nothing moves:
  1.0's publication re-derives byte for byte. Scoring 1.1 end to end waits on its
  frozen objects (Step 5).
- **#23 measured on the specificity sample: done (audit §311).**
  `tools/measure-i-specificity.mjs` runs §5.2-I's two routes again with the reference
  implementations of the ten framework-independent code-producing tasks as the
  specificity sample (carry-forward 20): the static route with the catalog's lint
  and type check, the references laid in for one run; the runtime route by running
  each reference under its core set and reading what it writes to the console.
  Every reference passed its core set and none wrote a diagnostic; static false
  flags, counted from the rules that caught the pair's violations, fall well below
  1.0's per-pair rates. One pair moves: vue's n-late-response-writes-to-gone-view
  catches 14 of 14 violations and flags none of the ten references by the rule that
  caught them, which passes §5.2-I's all-flag rule on the sample §5.2-I names — but
  six of the ten carry another vue rule's finding, so under "any finding is a flag"
  it does not. How I's classification takes this is a decision (audit §312).
- **I's classification: 1.0's, kept (audit §312, the user's decision on the
  recommendation).** 1.1 scores I on 1.0's frozen classification
  (`catalog/classification.json`, unchanged in 1.1's catalog). Re-classifying on the
  sample now, knowing which reading moves the vue pair, would be a choice made on a
  result (§0.2-4), and would promote a view to a score on 1.1's own data (Step 2, 4).
  In 1.0 all 60 pairs are silent; the other 59 stay silent under either reading. #23
  publishes the vue pair under both readings, and 1.1's text states it as a
  limitation. The record's "any finding" counts are kept and not shown: svelte's and
  angular's include noise from laying the references in the examples' workspace.
  Carry-forward 20 stays open with this evidence: a later version registers the
  reading of a flag before it measures the sample it scores.
- **Step 3, 8 is done.** Next is 9: 1.1's text.
- **1.1's text is built as 1.0's was (audit §313, the user's decision on the
  recommendation).** `tools/consolidate/build-1.1.mjs` applies the changes recorded in
  `docs/AOI-spec-1.1-changes/` to 1.0's text and rationale file, with build-1.0.mjs's
  refusals (a moved §6.4 value among them), and writes `docs/AOI-spec-1.1.md` and
  `docs/AOI-spec-1.1-rationale.md`. Its ledger is this document's two disposition
  tables (50 items); a change names the items it bears on and the ones it closes, as
  settled, carried or declined, and `--open` lists what no change closes yet, which
  is the definition of done's first condition. What Steps 2 and 3 decided is written
  now; the values the pilot sets, §7.6's declaration and the limitations that rest on
  results are written at Step 5, with a kind of change for a value that names its
  registry object.
- **1.1's text, written so far (audit §314–§316).** Ten files of changes in
  `docs/AOI-spec-1.1-changes/` close 42 of the 50 items (28 settled, 14 carried):
  `aoi-trace/0.8`, the agent's tools and the shipped tests, N_idle's unit and the
  neutral step, the external stop, C-mix's sentence, angular zoneless, the held-out
  variant and the private location, P's cells, the trap pool, the effective-weight
  norm, the classifiers' admission (T demoted where its classifier is not admitted,
  which the scorer now does on 0.8 runs), the five views with §7.6's clause, a
  constant axis kept with its state, I's sample as a limitation, the task layer
  (tasks added by the pilot, `given` modules, the continuous-change arm), and the
  carried items. Open: #6, #12 and carry-forward 2 (the pilot), #16 (§8.2's report),
  #19 (the four stamped tools, a decision: checking their arguments moves `judge@`,
  `retriever@` and `tokenizer@`), #21 (independent of 1.1), #33 and the instruments
  list (a sweep before Step 5). Written at Step 5: the values the pilot sets, the
  classifiers' identity rows in §6.4, §7.6's declaration against AOI@2026-12, the
  limitations that rest on results, and the restated matrix.

### Step 4 — tasks and the pilot (spend; the user approves the estimate)

**Since 2026-12-23 (audit §335) there is no pilot.** Its smoke and screen were run and it
was then withdrawn. What is left of this step is the smoke of the twelve new tasks, which
the user approves by its estimate. The rows the pilot was to settle — carry-forward 2 and
19, N_idle and run_limit — are left as they are for the version that measures the nine axes
again, and what each waits for is written before 1.1 is adopted.

- **The candidates**: the Generation L3 and two Modification L4 tasks, and the
  continuous-change series. Each has two public wordings and a held-out one,
  references in the five frameworks, negative controls where a core-only point
  needs one, shipped tests, and core sets kept in the private repository. A stub
  sweep runs over them, and each is checked against the validity conditions of
  the pre-registration.
- **A smoke run** prices one run of each part of the pilot. The estimate goes to the
  user before the pilot runs.
- **The pilot** as the pre-registration allocates it, read against its criteria.

**Where Step 4 stands.**

- **The withheld members are named by their digests: done (audit §321).** A task's
  files kept in the private repository are listed in `tasks/<task>/withheld.json`
  here, each with its sha256, so the task's digest in tasks@ names them;
  `tools/lib/withheld.mjs` reads a withheld file only where that record and the
  private repository agree, and the harness resolves every member a run reads
  before it installs anything. `tools/record-withheld.mjs` writes the records and,
  with `--check` (in the check suite where `AOI_WITHHELD_ROOT` is set), finds a
  difference, refusing a withheld file this repository also holds.
- **The held-out wordings: done for 1.0's tasks (audit §322, the user's decisions on
  the recommendation).** v3 is written in the private repository for the 21 tasks
  some framework's matrix holds — 1.0's sixteen and the five trap tasks §304's
  selection adds — saying what v1 and v2 say, with the trap tasks' avoided words
  and the global ones left out; a Comprehension task's v3 has its own key and
  schema, its vocabulary disjoint from both public ones (t-clear-while-filtered's
  a third question, t-retry-after-failure's the same question worded a third
  time). The 21 manifests name v1 and v2 public and v3 held out, keeping 0.9's
  split as `as_frozen_at_0_9`, which the publication-set view reads for 0.9's runs
  so that 1.0's publication is unchanged; v2's Comprehension keys and schemas say
  public. t-clear-while-filtered's v2 loses its "held out" paragraph. Comprehension
  stays outside §9-3's contamination test, as at 1.0: 1.1 registers no margin for
  §4.5-e's equal-rate showing and its pilot runs no held-out Comprehension cell (its
  matrix part runs the two Comprehension tasks at the public wordings, as the
  pre-registration's 320 runs count them; audit §328 corrects "no Comprehension
  cell"), and the held-out runs are kept for a version that registers one. check-tasks reads the
  withheld wordings and answers where `AOI_WITHHELD_ROOT` is set and lists them
  as unread where it is not. Step 5: the contamination gap row reads v1 and v2
  against v3.
- **The core runner: happy-dom 20.14.6 (audit §323, §324, the user's decisions on
  the recommendation).** happy-dom 19.0.2, which every frozen scaffold held, returns
  null for the nextSibling of a `<form>` or `<select>`, and solid's and svelte's
  compiled templates walk by it: at the first measurement it failed 56 first
  submissions of t-two-field-form at solid × claude-opus-5-5 that pass every assertion
  under 20.14.6. `tools/build-scaffolds.mjs` installs 20.14.6 over the first
  measurement's install in every scaffold, nothing else the lockfiles hold moving, and
  1.0's scaffolds are kept under `corpus/scaffolds-0.9/`; every spec's core install
  names it. `tools/regrade-core.mjs` graded the affected submissions again and
  `tools/score/reanalyze-regrade.mjs` read 1.0 with those runs cut at their first green
  submission: no scored value moves, and three rows move at solid (carry-forward 26,
  closed in 1.1's text by `09-core-runner.json`). On the rebuilt scaffolds every
  reference of 1.1's matrix and the first candidate is green (85 of 85) and every
  selected trap's measurement decides as recorded (`corpus/runner-sweep-1.1.json`).
  happy-dom matches no `<option>` by `:checked` in any version, so no task's contract
  asks for a select.
- **The first candidate, t-day-takings (Generation L3): authored (audit §323, §324).**
  A shop's takings by department, closed day by day and kept in the given store: line
  totals, each department's items, takings and share (a half rounded up) and the
  leading department (the earlier of two level), the day's takings, numbered closed
  days that a page opened later reads back, and a store it cannot read. Ten core
  assertions, three shipped; core set and held-out wording in the private repository;
  `selected: false` until the pilot admits it. `tools/check-candidate.mjs` holds the
  registered validity conditions at every framework (`corpus/candidates-1.1.json`).
  The reference keeps a closed day as its sales and works its figures out on display,
  which the Modification L4 built on it turns on.
- **The second candidate, t-department-discount (Modification L4): authored (audit
  §325).** Handed over in t-day-takings's reference, it adds a discount per department
  (a whole percentage, 0 to 100, set by each department's Apply) that comes off every
  open sale of the department, a half rounded up, with every figure above following.
  The point the core set alone holds is that a closed day is a result: its takings
  and leader stay what they were closed with after a discount changes, on a page
  opened later, and for the days the starting tree's format kept. Nine core
  assertions, two shipped, two already held by the starting tree; a negative control
  — the discount added the plain way — fails the three closed-day points and the
  discount's persistence, and passes the shipped tests, at every framework. Found on
  the way: solid's control first worked a closed day out inside `For`'s callback, which
  runs once and tracks nothing, and so kept the day fixed within the page by accident.
- **The released-answer service and the third candidate, t-book-search (Modification
  L4): authored (audit §326).** The core set's `fake-api.mjs` answers no call until the
  test says which, in what order, answered or failed; `setup.ts` puts it in place of
  the handed-over `src/lib/api.ts` with `vi.mock`, and the shipped tests run under the
  same service from `__shipped__/`. The task adds search, retry, removal and an
  immediate star to a list that asks the service for its books, each rule stated for
  every order of answers; the four races (an earlier search answered after or before a
  later one, a retry after the latest search failed, a search asked before a removal,
  a star press answered or failed while a later one waits) are held by the core set
  alone. Eleven core assertions, four shipped, two already held; the negative control,
  each answer taken as it comes, fails the four races and nothing else at every
  framework.
- **The continuous-change arm, the register series: authored (audit §327).** Five
  stages of one class register — pupils added and removed; attendance; two groups
  and a filter the counts follow; the register saved to and loaded from the given
  store; Take back over every kind of change — each stage a task
  (`tasks/t-register-<k>`, `selected: false`, `series` in its manifest) whose core set
  holds every earlier stage's assertions too. `tools/build-series.mjs` cuts every
  stage from one marked source per framework. The harness runs a stage of a series
  (`--series`, `--start-tree`, the header's `series` with `from_tree_hash`), and the
  pilot's arm (`p1.1-arm` at §327, the part `arm` of `p1.1` from §328) chains each
  series stage to stage (`tools/lib/series.mjs`): a
  stage starts from the tree the previous stage last submitted, less its shipped
  tests, or from its own reference where that stage submitted nothing — 300 runs as
  registered. Every stage holds the validity conditions at every framework, and the
  stub sweep chains all five stages green at every framework (vue's stage 5 after a
  type fix to its source).
- **The pilot's plan and its smoke: written (audit §328).** `tools/pilot.mjs --plan
  p1.1` (`tools/lib/pilot-1.1.mjs`) is the pre-registration's table, 1,020 runs at
  both models: the three candidates under C2 (300), the Generation L3 candidate under
  C0 (100), each framework's matrix under C2 at one seed a wording (320, the two
  Comprehension tasks included; the pre-registration's "1.0's 16 tasks" were written
  the day before §304 drew svelte's and solid's trap tasks again, and §304 and §320
  have the pilot read each framework's own sixteen) and the arm (300). Every run
  executes at §6.4's registered values — 1.0's, with 1.1's idle counting named — and
  keeps its submitted trees; the arm's plan of §327 passed none and would have run at
  the harness's stand-ins, and it is the part `arm` now. The parts run in that order,
  each seed-major. The candidates and stages are read from their validity record and
  refused where it does not hold. A paid session starts only from clean trees, this
  repository's and the private one's, and records both commits; commits other than
  the last session's are a departure, recorded with its reason, and a run stopped from
  outside before a green verdict keeps the plan from resuming until the user decides
  whether it stays (§2.2) or is run again, a decision to take before the pilot's
  results. `p1.1-smoke` is 22
  runs that price it: at each model one run of each new part on frameworks rotated so
  each part meets two, and beside two candidates the task of 1.0's matrix in their
  cell at the same framework and model, which 1.0 priced without the tools and the
  counting. The stub sweep runs each of the plan's 125 distinct cells once, all green
  at the registered values.
- **The smoke: run (audit §329).** 22 runs, $2.01, every one green at its first
  submission with no hint; the tools, the released-answer service and the chained
  series work with live models. At its prices the pilot is about $84–90 and 25 hours.
  The candidates may be too easy for the registered 0.3 to 0.8 — six of six C2 runs
  green at the first submission and both series surviving all five stages — though six
  runs do not show it: a rate of 0.8 gives six of six with probability 0.26. No
  criterion reads the smoke.
- **The candidates' difficulty screen: fixed before it runs (audit §330, the user's
  decision on the recommendation).** `p1.1-screen` runs each candidate under C2 once at
  every framework, model and public wording: 20 runs a candidate, 60 in all, no part of
  the pilot. A candidate with 19 or 20 of its 20 runs green at the first submission is
  too easy and is written again before the pilot; any other goes to the pilot as it is.
  A rate of 0.8 meets that rule with probability 0.07 and one of 0.95 with probability
  0.74. The registered criteria and allocation do not move, no difference between
  frameworks is read, and the publication says that the candidates were screened on
  live runs, a step the pre-registration does not name. `tools/measure-candidates.mjs`
  reads the screen and, after it, the pilot's adoption criteria.
- **The screen: run, and what it found (audit §331).** 60 runs, $8.56, every run green
  in the end. Green at the first submission: t-day-takings 19 of 20, t-department-discount
  20 of 20, t-book-search 18 of 20. By the rule the first two are written again before the
  pilot and the third goes to it, though a rate of 0.9 is above the registered 0.8. No
  first miss came of getting wrong a rule the core set alone holds: one was the
  instrument's (below), one a type error at the build, one a malformed write submitted
  with nothing written. At the screen's prices the pilot is
  about $95–104.
- **Two faults of the instrument, repaired (audit §331, §332).** The angular core configurations
  compiled in JIT without `angularJitApplicationTransform`, so a component that builds
  with signal `input()`, `viewChild()` or a constructor's injected parameter could fail
  the core set; and happy-dom 20.14.6 answers `querySelector(':checked')` with the
  radio that was checked before. Together they failed t-day-takings' one miss, a correct
  program. The first also failed three correct first submissions of 1.0 (t-reload-key,
  angular, opus): 1.0's composites, axes and intervals are the same with the three
  corrected, and diagnostic rows move at angular alone (carry-forward 27). One text,
  `tools/lib/angular-core-config.mjs`, is now the configuration of all 57 angular core
  runners that mount a page and, through `tools/build-shipped-tests.mjs`, of the 25
  shipped ones; `tools/lib/radio-setup.mjs` is in the core sets of the two tasks that
  speak of radio buttons; `tools/core-runner-files.mjs` writes both, check-tasks holds the
  copies to them, and `tools/test-core-runners.mjs` runs both on the frozen scaffold with
  their negative controls. Every angular reference, negative control and starting tree
  gives the verdicts it gave before, 122 trees.
- **Two prototypes, both likely too easy; what 1.1 compares is open (audit §333).** Read
  without a paid run, by agents outside the harness given the prompt and the starting tree
  alone: t-week-board (rules kept in the code's own notes) green at both larger models, and
  t-stock-room (every change shown ahead of its answer) green in six of six, the smallest
  model among them. No run of `p1.1-proto` has been made. Reading 1.0's 142 first misses by
  cause: 97 are the instrument's, 40 do not build, 5 are Comprehension answers, and none is
  a behaviour a user could see go wrong. Two of the instrument's faults are new and not
  repaired: a submission in the same response as a refused `write_files` is carried out on
  the tree as it stood (25 of 1.0's first misses, at vue, svelte and angular), and
  t-basket's core set presses twice inside one task, which no user can and react's pages
  alone fail (13, and react's L curve with them). Whether they are repaired, what 1.0's
  publication says of them, and what 1.1 compares — the effort of reaching green, a smaller
  model's success, harder tasks, or nothing new — are the user's to decide.
- **The two faults, repaired, and what 1.1 compares, decided (audit §334, the user's
  decisions on the recommendation).** What follows a refused write in the same response is
  refused with it and spends no submission, and the ledger keeps the shape of what was
  refused; a hint due on a refused call, recorded until now and never handed over, is
  handed over. t-basket, t-tally-board and t-book-search press one at a time, and
  `tools/check-user-acts.mjs` runs every core set that mounts a page and refuses two user
  acts inside one task: it found t-tally-board, which §333's search of the texts had
  missed. 1.0's publication names both faults (carry-forward 28 and 29). 1.1 compares the
  effort of reaching green: `tools/measure-effort.mjs` is its reading and the second part
  of the pre-registration its proposed text, with three points for the user to decide
  before it is in force. No paid run was made.
- **The pre-registration in force, and the twelve tasks and the plan it names (audit §335,
  the user's three decisions on the recommendation).** Fifteen new tasks: ten small ones
  written for the comparison and the two prototypes of §333 with their other four editions,
  beside the three candidates as they are. The nine axes are not measured again, and the
  arm is run after the main part. `tools/pilot.mjs --plan e1.1` is the registration's 1,000
  runs and `e1.1-smoke` the twelve that price them; `p1.1` and `p1.1-proto` start no paid
  session any more. `tools/measure-effort.mjs --measurement` reads the runs, the arm's
  growth included. No paid run was made.
- **The smoke of the twelve new tasks: done (audit §336, approved by the user).** Twelve
  runs, $1.04, every one green at its first submission, no write refused, one idle hint.
  One run was cut off when the PC's battery ran out and was made again by the same command.
  The effort reader agrees with the ledger on all twelve. Nothing is repaired, so the
  instrument is as the registration's commit has it. The estimate for `--plan e1.1` made
  again on these prices is $73–85 for its 1,000 runs and about 27 hours, and the user
  approves it before it starts.
- **The main runs: 460 of 1,000 made, then the harness repaired (audit §337, the user's
  decision on the recommendation).** All 460 green, $50.51. `run_tests` did not say why a
  test failed; it does now, and the rest of the plan runs at the repaired harness as a
  departure ("Departure from the second part", above). The whole is now estimated at
  $94–100 against the $73–85 the user first approved: t-stock-room costs about three times
  the other tasks' mean, and the 5 runs that looked for their mistake blind cost $7.70.
- **How the candidates are made harder: decided (audit §332, the user's decision on the
  recommendation), and no longer needed (audit §335).** A rewritten candidate is prototyped at one framework, and about ten
  paid runs read its difficulty before the other four editions are made; what it must keep
  to is in the code it is handed, to be found by reading, and not in the prompt. Each
  prototype's runs are approved before they start.

### Step 5 — the measurement and its publication (spend; the user approves)

**Since 2026-12-23 (audit §335) this step is the runs of `e1.1`, their reading and their
publication.** The freeze is the pair of commits the first session records. What follows
was written for a scored measurement of the nine axes, which 1.1 does not make. It is kept
for the version that does: none of it is done for 1.1 but what it already says is done.

**The runs are made and read (audit §338).** 1,000 runs, every one green, $93.65, in two
sessions with the departure between them. The registered reading was made once and its
record, `corpus/effort-1.1.json`, committed before anything behind it was looked at.

- **E1: separated.** Over the fifteen new tasks F 9.50, p 0.0001; without the 5 runs of the
  departure F 9.77, p 0.0001. Against the five frameworks' mean, angular's runs write 19.0%
  more output tokens to green, vue's 2.9% more, solid's 0.8% fewer, react's 7.5% fewer and
  svelte's 11.0% fewer. Both readings name four pairs, and no other order is stated:
  angular above svelte, react and solid, and react below solid. The last two stand near the
  edge (Holm's p 0.046 and 0.045 as registered).
- **H2, on the arm's one series: the growth differs**, F 8.25, p 0.0002 over eight whole
  blocks, every stage green. Against the five's mean a change grows 7.5% a stage dearer at
  svelte and 4.4% cheaper at vue.
- **H4 and H5** are in `corpus/effort-1.1-beside.json` (`tools/measure-effort-beside.mjs`).
  B's count and the effort index correlate at 0.39 over the ten points. A first build failed
  with diagnostics in 31 of vue's 120 runs, 6 of react's, 6 of solid's and none of angular's
  or svelte's, and all 43 runs repaired themselves with no hint.
- **What the publication has to say beside it**, found after the result was read: 19 of the
  21 hints went to angular, the reading without the hinted runs standing (p 0.0003); in 11
  runs the first submission failed on the page contract's reading alone, where the wording
  can be read either way (t-album-choose v1, t-parcel-lookup v1, t-playlist-order v2), and
  cutting them there makes the result sharper; and the scaffolds' own settings are part of
  what is compared — create-vue's unchecked-index rule, svelte's build with no type check,
  and the starter page's spec that only angular's holds.

**The publication is written and its set can be built (audit §339).** The page is
`docs/AOI-1.1-publication.md`, its tables written from the record by
`tools/publish-effort.mjs`, beside the registration as it came into force
(`docs/AOI-1.1-registration.md`) and a line for each run (`corpus/effort-1.1-runs.csv`).
`tools/build-bundle.mjs --version 1.1` builds the set, which names 1.0's set for the
nine axes and does not hold its runs again, and stops where a file a run met differs from
the commits the runs were made at. So no task text, scaffold, pair spec, ladder or schema
moves until the set is built from the adopting commit. A trial set was built, verified and
found to hold nothing withheld.

**The text is closed (audit §340).** Every one of the ledger's 54 items is settled (34) or
carried (20), §10's costs follow §10-1's allocation, §16 says what the comparison found and
lacks, and `docs/AOI-spec-1.1-carry-forward.md` lists what a later version takes up. Two
reviews, of the page and of the text, were made before adoption. The first found that the
effort read counts the message a model writes after its green submission, which the
registration's words leave out: 10.5% of the effort, one message in every run. The page says
so, and names a pair only where every reading has it.

**1.1 is adopted (audit §341).** The user took the recommendation on all four questions:

- the registered figures stay, the page says that they count the closing message, and a pair
  is named only where every reading has it;
- the page says that the tasks, the checks, the tools and the page were written with Claude,
  three of the tasks first with one of the two models compared;
- 1.1's set names 1.0's for the first measurement's 5,600 runs;
- the text is adopted as it stands.

The set of §2.4 is built from the adopting commit, `f8c188a59f9c`, and stands in the private
publication repository (audit §342, bundle digest `50d9f410…`). The wordings that can be read
either way and t-book-search's starting tree can move now (carry-forward 32).

For a scored measurement of the nine axes:

- The frozen members under new identifiers, §7.6's declaration, the scored runs,
  the publication and its set (§2.4), and §8.2's report (#16).
- At the freeze, before any scored run: `tools/lib/withheld.mjs` joins
  `HARNESS_MODULES` in `tools/lib/stamps.mjs` (kept out until then so that 0.9's
  harness record stays readable); `FROZEN_AT` in `tools/test-freeze.mjs` moves to
  the freezing commit and its list of moved files empties; the harness's
  `INDEX_VERSION` names 1.1's release month.
- Before the freeze and the pilot's plan: the matrix becomes per framework.
  `tools/freeze-components.mjs` takes it as the non-trap tasks and the selected
  trap tasks, FW-agnostic, and asks every framework × task for a pair spec; with
  §304's selection that is 21 tasks and does not give §10's 560 and 800. The matrix
  of a framework is the non-trap tasks and the trap tasks at its placements, which
  the allocation, check-freeze's allocation row and the pilot's plan read. The
  scorer already reads the selection per framework. 1.1's selection is
  `catalog/trap-selection-1.1.json`; `catalog/trap-selection.json` stays the one
  0.9 froze, which the scorer holds to tasks@v so that 1.0's publication is still
  re-derived, and the tasks group of 1.1's freeze names the new file (audit §304).
  **Done (audit §320).** `tools/lib/matrix.mjs` gives a framework's matrix — the
  selected non-trap tasks and the trap tasks at its placements, a candidate the
  pilot does not admit staying `selected: false` and out — and
  `tools/lib/allocation.mjs` gains 1.1's rule: each framework's own matrix, P's C0
  cells at s_base's recommendation at either allocation, the two public variants
  `variant_split` names, and the held-out variant's cells (C2, s_base's floor, one
  a task) beside the allocation. `freeze-components` writes `matrix_by_framework`
  and each framework's cells and held-out cells into the objects of a version after
  0.9, harness@'s identity covering them where the rule is 1.1's and 0.9's object
  keeping its digest; `check-freeze`'s allocation row, the Stage 5 plan and the
  scorer read them per framework, and the scorer reads the selection file the tasks
  object names. Over 1.0's sixteen, 1.1's rule gives 600 runs per framework × model
  at the floor and 800 at the recommendation, with 80 held-out runs beside them.
  1.1's text still states 1.0's 560 and 800 in §10's cost paragraph, which does not
  agree with §10-1's P cells at the floor: Step 5 restates it with the matrix and
  writes the same figures into `PER_POINT_BY_RULE`, a 1.1 freeze being refused
  until then. The rule refuses the live tasks until their `variant_split` names v1
  and v2 public and v3 held out, which is done with the held-out wordings (Step 4).

---

## Decisions taken

| Date | Decision | Audit |
|---|---|---|
| 2026-12-19 | 1 (scope) and 2 (environment), as above, on the recommendation | §289 |
| 2026-12-19 | The withheld members found public: the repository stays public; carry-forward 24; 1.1's withheld members kept privately, on the recommendation (A) | §291 |
| 2026-12-19 | Step 2, 1: the frozen versions kept; angular's scaffold made zoneless with `ng new --zoneless`; a released-answer service for asynchronous order — all on the recommendation | §293 |
| 2026-12-19 | Step 2, 2: `exec.build` and `exec.test` under C2 and C3 with shipped tests for every scored code task; N_idle counts steps that change nothing, one value; a neutral hint on a task with no norm (carry-forward 25) — all on the recommendation | §294 |
| 2026-12-19 | Step 2, 3: the scored cells do not read the held-out wording (two public wordings and a third held out, with its own allocation); P's cells at s_base 10 with the new Generation tasks; the withheld members in a new private repository — all on the recommendation | §295 |
| 2026-12-19 | Step 2, 4: 1.0's axes and weights kept, new quantities as unscored views promoted only at a later version; views #11, #23, #15 now, #14 and #9 later; deterministic classifiers admitted by conformance test, F's and T's built and scored as 1.0 defines them — all on the recommendation | §296 |
| 2026-12-19 | Step 2, 5 and 6: no-gold placements kept out of the pool; the weight norm checked at every demotion set, an L-only breach published only; 1.0's 16 tasks plus admitted candidates; the candidates as Generation L3, two Modification L4 tasks and an unscored continuous-change arm; #8 later, C-mix's set kept and §3.5's sentence narrowed — all on the recommendation | §297 |
| 2026-12-19 | Step 2, 7: the pre-registration — four exploratory questions, adoption at a pooled first-submission green rate of 0.3 to 0.8, a published discrimination check read at 3, a pilot of about 1,020 runs — on the recommendation. Step 2 ends | §298 |
| 2026-12-20 | Step 3, 7, added to the pre-registration: the classifiers are admitted at κ ≥ κ_R = 0.7 against the labels known by construction on 200 items each, FN and FP published; the items are injected into the references from a table registered before the pilot; F reads each framework's own checker and the import sources, with svelte's unchecked build and the zero-rate panel published; T counts the previous-API forms each Migration manifest names — all on the recommendation | §306 |
| 2026-12-20 | Step 3, 8: F's micro rate over the references to the framework's API in scripts; #11 on the assertions the trap's negative control fails; #23's false flags on the ten references, both routes measured again, a flag counted only from a rule that caught a violation of that norm — all on the recommendation | §309 |
| 2026-12-20 | Step 3, 8: I scored on 1.0's frozen classification although vue's n-late-response-writes-to-gone-view passes the all-flag rule on the registered sample under #23's reading; the finding published with #23 and in carry-forward 20, the reading of a flag left to a later version — on the recommendation (A). Step 3, 8 ends | §312 |
| 2026-12-20 | Step 3, 9: 1.1's text built from 1.0's and a record of every change, by a tool, its ledger the disposition tables — on the recommendation (A) | §313 |
| 2026-12-20 | #19: push-bundle refuses an argument it does not know, the harness it belongs to being frozen anew; retrieve, judge and tokenizer keep 1.0's identities and the check is carried — on the recommendation (A) | §317 |
| 2026-12-20 | Step 4: t-clear-while-filtered's v2 loses its "held out" heading and paragraph, the question, vocabulary and key unchanged, the one cell disclosed under §7.6 (B); Comprehension's v3 is authored with a third vocabulary and its held-out cells run, Comprehension staying outside §9-3's test as at 1.0, no margin registered (A) — on the recommendation | §322 |
| 2026-12-21 | The core runner: happy-dom 19.0.2, every frozen scaffold's, returns null for the nextSibling of a <form> or <select>, which solid's and svelte's compiled templates walk by; 1.1 installs happy-dom 20.14.6 over it in every scaffold, 1.0's scaffolds kept under corpus/scaffolds-0.9 (A); 1.0's publication stands, and the defect's effect on it is measured by grading the affected submissions again and published as a note (A) — on the recommendation | §324 |
| 2026-12-22 | Step 4: the candidates' difficulty is screened before the pilot, 60 runs, a candidate at 19 of 20 or more green at the first submission written again; the ledger's cap goes to $774 — on the recommendation | §330 |
| 2026-12-23 | Step 4: the angular core runner runs Angular's JIT transform and the radio groups' stale answers are cleared, before any further paid run; 1.0's values stand and its publication names the fault; a rewritten candidate is prototyped at one framework, about ten runs, before five editions are made, with what it must keep to in the code and not in the prompt — on the recommendation | §332 |
| 2026-12-23 | Step 4: what follows a refused write in the same response is refused with it, and every core set presses one at a time, before any further paid run; 1.0's values stand and its publication names both faults, with a note on reading react's L curve; 1.1 compares the effort of reaching green, success being its precondition, and the pre-registration is written again for it — on the recommendation | §334 |
| 2026-12-23 | Step 4: fifteen new tasks for the main test, ten of them written for it (1); the nine axes not measured again in 1.1, 1.0's values standing with their known faults (2); the continuous-change arm run after the main part at two seeds a wording (3). The pre-registration's second part is in force — on the recommendation | §335 |
| 2026-12-24 | Step 5: the main runs are stopped after run 460, `run_tests` is repaired to say why a test failed, and the plan goes on from run 461 as a departure; the frameworks are said to differ only where the registered reading and the one without the runs so hurt both have it; the whole goes to $100 at most — on the recommendation | §337 |
| 2026-12-25 | 1.1 is adopted: the registered figures stay with the closing message disclosed and four pairs named; the page says it was made with Claude; 1.1's set names 1.0's for the first measurement's runs — on the recommendation | §341 |
