# AOI 1.1 — the pre-registration

What 1.1's comparison of effort was to read, how, and what its result could say, written
before any run it reads was made. The result is in `AOI-1.1-publication.md`.

The second part is the one the comparison follows. It came into force with the commit
`57193b3caff209d97f69dcbc0cb11c8b98bb9129`, made on 2026-12-23 at 00:33 UTC. The first run it
reads began on 2026-12-23 at 21:11 UTC. The first part, of 2026-12-19, planned a comparison
of success. It is withdrawn except where the second part keeps it, and is given because the
second refers to it.

The text below is copied from that commit by `tools/publish-effort.mjs` and not edited. It
was written as part of a working document: where it names a step, an audit section or a
tool, those are in the index repository. The reading is the head comment of the program
that made it, which the second part makes part of the registration.

One sentence of it does not hold: the first green submission does not end a run. The model
writes one closing message after it, and the program counts that message. The publication
gives the result both ways.

## Pre-registration, second part: the effort of reaching green (2026-12-23, audit §334, §335)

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

## The reading, as the registration has it

```text
The effort of reaching green, compared between the frameworks: the reading 1.1's
pre-registration fixes before its runs (docs/AOI-spec-1.1-draft.md, "Pre-registration,
second part"; audit §334).

  node tools/measure-effort.mjs --measurement [--out corpus/effort-1.1.json]
  node tools/measure-effort.mjs --dir <run directory> [--dir …] [--new <task,task>] [--out <file>]
  node tools/measure-effort.mjs --first-measurement [--out corpus/effort-1.0.json]
  node tools/measure-effort.mjs --design [--out corpus/effort-design-1.1.json]

--measurement reads 1.1's own runs, tools/pilot.mjs --plan e1.1's, with the fifteen tasks
the pre-registration names as the new ones (tools/lib/effort-1.1.mjs).
--first-measurement reads 1.0's C2 runs, whose usage only the ledger holds. Its figures
are why this comparison was chosen, so they are its motivation and never its result.
--design says how often the main test would separate the frameworks, by the number of
new tasks and of seeds a wording: tasks drawn with replacement from the ten of
corpus/effort-1.0.json, the noise of the runs added, 2,000 measurements a line of 400
relabellings each; once with 1.0's differences and once with 0.7 of them.
--new names the tasks 1.0 did not run. The main test is over them alone: the comparison
was chosen after 1.0's ten tasks showed a difference, so those ten can repeat it and
cannot confirm it.

THE QUANTITY. A run's effort is the output tokens the model spent from its first call to
its first green submission, which ends the run. The tokens of a call whose write_files
the harness refused are left out: the call is made again whole, and what is refused is
the shape of an argument to this harness's tool, not the code. The reading with them in
is given beside. A trace before aoi-trace/0.8 names no refusal, so 1.0 is read with
every token.

WHICH RUNS. C2, the public wordings, code tasks that are no trap: a trap task's
placement is each framework's own. A stage of a series is read apart, below. A run that
did not end green has no effort of
reaching green; it is left out and counted.

THE PRECONDITION. A task is compared where, at every framework and model, at least
three quarters of its runs end green; one that is not is left out for all of them, and
named. With fewer than ten tasks left to the main test nothing is tested.

THE LAYOUT. For each task and framework: the mean over the models of the mean over the
wordings of the mean of the natural logarithm of the effort. A framework's index is the
mean over the tasks of its difference from the task's mean over the five frameworks,
given as a percentage of that (geometric) mean.

THE MAIN TEST, over tasks. F is the frameworks' mean square over that of framework ×
task. Its p is the share of 20,000 random relabellings of the frameworks within each
task, from a fixed seed, whose F is as large, the layout as given counted among them.
The frameworks are read as separated where p is at or under 0.05. Repeating runs does
not make this test surer; more tasks do.

THE PAIRS. Each pair of frameworks: a paired t test over the tasks, the ten p values
adjusted by Holm's step-down. A pair is named where the adjusted p is at or under 0.05,
and no other order between frameworks is stated. A framework's 95% interval is over
tasks and not adjusted.

BESIDE IT, and deciding nothing: the same at each model; on these tasks alone, where
the noise is the runs' (the discrimination ratio of the first part, read at 3); making
a page (Generation) and changing one apart; every task, 1.0's among them, and 1.0's
alone; the runs given no hint; the other measures — calls, API time, and output tokens
other than the code written.

THE CONTINUOUS-CHANGE ARM (H2), unscored: does the effort of a change grow with what is
already there, and more at some framework than at others? A series is five stages, the
first making the page and stages 2 to 5 each changing the tree the stage before left. A
block is a model, a wording and a seed: one series at each framework. Four things are read.
  - The stages each series ends green, by framework and model.
  - At each stage, the frameworks' indices as above, over the blocks whose five runs of
    the stage all end green.
  - The growth: a series' least-squares slope of log effort over stages 2 to 5, over the
    blocks whose five series are green at all four. The table of blocks × frameworks is
    tested as the main one is, by relabelling within each block; the growth is read as
    differing between the frameworks at p ≤ 0.05. A framework's own is given as a percent
    a stage above or below the five's mean. With fewer than four such blocks nothing is
    tested.
  - The five frameworks' mean effort at each stage, which is no measure of growth by
    itself: the stages ask for different things.
It is one series of changes: what the test sets the frameworks against is the noise of
repeated runs, and the result is about that series alone.
```

## Departure from the second part (2026-12-24, audit §337)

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

## Pre-registration (2026-12-19, audit §298)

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
