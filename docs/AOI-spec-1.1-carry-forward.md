# AOI 1.1 — what a later version takes up

**Opened 2026-12-25, when 1.1 was adopted (audit §341).** This is the one list of what is
open. Nothing here amends 1.1: an adopted edition is not edited, and a finding made after
its adoption is added here.

- **The numbers are those of 1.0's record**, `docs/AOI-spec-1.0-carry-forward.md`, which is
  closed. It and 0.9's record before it keep each item's evidence, and each item
  below gives what is open in it. An item that came as an issue alone keeps the issue's
  number.
- **New items go on from 30.**
- An item leaves this file when a version's text settles it. An item a version declines
  stays, marked declined, with the reason.

## Closed by 1.1's text

| Item | What closed it |
|---|---|
| 8. Two things the traces said otherwise than the text | §2.1, §2.2: `harness.build` beside `exec.build`, and the boot gate not applicable at Comprehension |
| 10. P's few runs, and a wording read two ways | §10-1: P's cells at the recommendation; every wording says the same of a behaviour. The task that showed it is not reworded yet: item 37 |
| 11. The trap measurement on references that do not build | §5.2-I: a reference that does not build, or on which an assertion did not run, has not passed |
| 12. A stop from outside the run | §2.2: `stop_reason` external, with `stopped_by` |
| 14. A trap placement with no gold document | §4.1: kept out of the pool before the selection |
| 15. The effective-weight norm at one demotion set | §7.5's effective-weight row: checked at every demotion set the version can reach |
| 17. The scored cells read the held-out variant | §9-1, §10-1: two public wordings scored, the held-out one beside |
| 19. Constant axes | §7: kept, and published with their state; the discrimination view in §7.5 |
| 21. T's success rate | §5.2-T: scored only where the version-mixing classifier is admitted |
| 23. Shipped tests | §4.5-c: every code-producing task ships them |
| 24. The withheld members were public | §9-4: kept in a private repository, their digests here |
| 25. The ladder's first step where a task has no norm | §2.3: a neutral step |
| 26, 27, 28, 29. Four faults of the core runner and the core sets | §4.5, §2.2; §15 says what each did to the first measurement |

The rules of item 13 are settled too (§2.3). Its value is not, and it stays below.

---

## Rules and values

### 1. The C-mix document set has no floor (issue #26)

1.1 keeps 1.0's frozen set, 324 tokens, and §3.5 says which regime that measures. Open: a
floor for the set or a rule for how it is made, and who writes it. A larger set is verified
again by §3.5's check, which needs an 80-run C-mix arm.

### 2. C2 almost never searches

Open: the planning values of p₁, u₀ and v₀, re-sized on the pilot of the next version that
scores R. In 1.1's comparison, which has no trap task, 35 of 1,000 runs searched the
documents and none opened one.

### 5. K's context side measured nothing

Open: whether a view of opened documents is kept at a model that opens none, and whether a
median that forms no scale is met by a floor on x_cap rather than by the registered knot.

### 6. No agreement between two judges was measured

1.1 admits a deterministic classifier by a conformance test, and built F's and T's. Open: a
second judge for the procedures no classifier stands in for, and whether a missed agreement
on R4 and R5 sends R2 and R3 to the floor as well.

### 7. An injection that removes code has no encoding

Open: an encoding for it in the injection record's schema.

### 9. How a hydration mount finds the page

Open until a version selects a hydration task (t-stamp-page).

### 13. N_idle's value

§2.3 says what a step is, what resets the count and over which runs the value is read. 1.1
ran no pilot, so the value is still the 10 that was read on twenty runs in the old unit.
Open: the value, read by `tools/measure-knobs.mjs --version 1.1` over the next pilot's runs,
and whether one value serves every framework. In 1.1's comparison 19 of the 21 hinted runs
were angular's.

The same pilot reads n_sub and N_stall before it, and run_limit's call and token ceilings
after it, in §2.3's order. All of them stand as the first measurement left them.

### 20. The reading of a flag in I's specificity test

Open: any finding, or one of the rule, code or diagnostic kind that caught the violation. A
later version registers it before it measures the sample it scores, on grounds that do not
rest on which pair moves. The evidence is in 1.0's record.

### 22. The judge on the pairs D meets (with issue #14)

Open: green pairs of different approaches, authored before D is scored; and D read by the
distribution of approaches.

## Tasks and the panel

### 30. Tasks at which success tells the frameworks apart (issue #6)

1.1 wrote five tasks to be hard and ten more for its comparison of effort. Every run of the
fifteen was green, 575 of 600 at the first submission. A rule the prompt states is followed,
however many it states. Open: behaviour a user expects and the prompt does not spell out, a
larger starting tree, and what needs a real browser (issue #7).

### 31. The scaffolds differ in what they check

A framework is compared as its own tool sets a project up. create-vue turns on
`noUncheckedIndexedAccess` and no other scaffold does, svelte's build runs no type check,
and angular's scaffold alone holds a test of its starter page. In 1.1, 26 of the 31 vue runs
whose first build failed held an error for a value that might be undefined. Open: whether a
later comparison keeps the scaffolds as they come, evens them out, or runs both and
publishes the difference.

### 32. Task texts repaired after 1.1's runs

**Repaired on 2026-12-26 (audit §343)**, once 1.1's publication set was built. The set and
the commit `f8c188a59f9c` hold what the runs met, and each task's manifest says what moved.

- t-album-choose v1, t-parcel-lookup v1 and t-playlist-order v2 could be read two ways about
  an element of the page, and 11 first submissions failed on that alone. Each says it one way
  now. The withheld third wordings of the first two had the same fault and are repaired too.
- t-book-search's starting tree at svelte had a variable named `state`, beside which svelte's
  checker reads `$state` as a store. It is named `status`.

Open: a version that runs these tasks again runs other texts than 1.1's runs met, and says
so. And the clash of `state` stands in five more tasks at svelte, all of them 1.0's: in the
starting tree of t-remove-while-loading, in the references that the two Comprehension tasks
t-clear-while-filtered and t-retry-after-failure hand over, and in the references of
t-open-tab and t-reload-key. 1.0's tasks object names their files, so the next freeze repairs
them. The build runs no checker, and no page behaves otherwise for it.

### 37. The public wordings of t-clear-while-filtered do not say what "this behaviour" includes (issue #28)

§10-1 asks that every wording of a task say the same of what its behaviour includes, a stated
precondition among it or not. The two public wordings of t-clear-while-filtered ask for "a
function which runs as part of this behaviour" and say nothing of the function that sets the
state the question starts from. The keys leave it out. The five runs of AOI@2026-12 that never reached
green are all this task's, at its second wording, and each named that function (audit §261).

Open: the two wordings say it, as the third has since 2026-12-26: "The behaviour begins with what
the reader **then** does. A function that runs only before that, to bring the page to where the
question starts, is not part of it." The sentence fits both, and neither key moves. The task is
one of 1.0's sixteen and its files are digested by 1.0's tasks object, so they move at the next
freeze.

The third wording is withheld (§9-4), and the first one written told its question and its answer
in audit §322. No model had run it. Another question with a key and a schema of its own has
taken its place in the private repository (audit §345).

### Issues #7, #8, #13, #17

- #7: boundary norms that need IME, layout, real focus or composition events, and tasks that
  need a real browser, with a core set run outside jsdom.
- #8: converting a Vanilla application as a task type, with weights of its own.
- #13: a framework the panel's models know less well.
- #17: models of other makers, with the tool surface aligned across them.

## Views and the report

### 35. What norm compliance reports beside its two shares (issue #11)

1.1 publishes the share of trap runs that kept the norm at the first submission and at the
last, and shows R's stages as not observed on a run that did not search (§7.5). Open:

- whether the norm violations that are left at the last submission get a view of their own,
  beside the share that §7.5's row already gives;
- a floor on the number of runs under which the row shows no share. The row carries Wilson
  intervals and no floor, where R has n_min.

### Issues #9, #16

- #9: runtime efficiency (MutationObserver, listeners, timers) as an unscored view.
- #16: the four groups — correctness, autonomy, efficiency, maintainability — and §8.2's
  report, which no version has made. Efficiency has the effort of reaching green;
  maintainability has one series of changes.

## The instruments, before the next freeze

What the first measurement's instruments did otherwise than the text is changed, item by
item, in audit §301 and §317 to §319. This is what is left.

### 33. The version a trace names

The harness writes AOI@2026-12 in every header (`INDEX_VERSION` in `tools/harness.mjs`), and
so did 1.1's runs, which are no part of that measurement. Open: a label for runs that belong
to no scored measurement, and the next version's own.

### 34. The effort of reaching green, cut where the run is green

§7.5's row counts a run's output to its first green submission. `tools/measure-effort.mjs`
counts the message the model writes after it too, because the harness hands the verdict back
and the model answers once more. That is one message in every run of 1.1's and 10.5% of the
effort read. `tools/measure-effort-beside.mjs` gives the reading without it. Open: the tool
cuts at the green submission, or the harness ends the run there.

### 36. One injection record does not fit its schema (issue #25)

`tasks/t-fix-sync/injections.json` fails `schema/aoi-injections-0.6.schema.json` at five
places. It carries four notes whose names begin with `_`, which the schema does not allow,
and its `task` is a string where the schema has an object of an id and a version.
`tools/check-injections.mjs` passes it, and `npm run check` leaves the schema validation out
and says so in `tools/run-suite.mjs`. The record is among the files that 1.0's tasks object
digests, so it does not move before the next freeze.

Open: the record is written as the schema has it, or the schema takes such notes and a task
named by a string. The validation then joins `npm run check`. Item 7 changes the same schema,
so the two go in one cut.

### What the harness writes at a Comprehension run, and at every checkpoint

§2.2 gives `harness.build` to code-producing tasks, makes the boot gate not applicable at a
Comprehension run, and calls a checkpoint evidential only where the run made the tree it
reads. The harness writes the event and a boolean gate at Comprehension, and marks every
checkpoint evidential. The scorer takes §2.2's rules itself, on the checkpoint trees, so no
value rests on what the harness writes.

### Steps of the freeze

- `tools/lib/withheld.mjs` joins `HARNESS_MODULES` in `tools/lib/stamps.mjs`. It was kept out
  so that 0.9's harness record stays readable.
- `FROZEN_AT` in `tools/test-freeze.mjs` moves to the freezing commit, and its list of moved
  files empties.
- The tasks object names the version's own trap selection; 1.1's is
  `catalog/trap-selection-1.1.json`.
- The registry object holds slice_model's identifier, as §6.4's row says.
- §6.4 gets a row for the margin of §4.5-e's equal-rate condition, and rows that identify the
  two classifiers.
- A pilot keeps the trees its runs submit (`--keep-submissions`).

### The tools

- `tools/measure-c-mix.mjs`: the zero-bound-only state is a closing region with no positive
  grid point, where the tool compares the region's width with one step; it counts
  observations in which C-mix fired more often than C2 as part of the region; and the check
  is decided on the wider of its two intervals.
- The judge's conformance record keeps its counts per framework, per task type and per
  Generation level (§4.5-d).
- `tools/retrieve.mjs`, `tools/judge.mjs` and `tools/tokenizer.mjs` still ignore an argument
  they do not know. Their digests are stamped, so the check goes in with the next change each
  of them takes (issue #19).

### The publication

- The core sets of the first measurement's 51 tasks, 875 files, were public in the index
  repository before §9-4 kept withheld members out of it, and they stay public. A version
  that scores those tasks says so, or writes their core sets again.
- The rows of §15 item 23 are built as §7.5 writes them, and the entries of item 27 are
  added.
- Every axis and view gets an interval (§7.4).
- The contamination gap reads the two public wordings against the held-out one (§9-3).
