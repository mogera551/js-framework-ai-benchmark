#!/usr/bin/env node
// Run a pilot plan through tools/harness.mjs, one run at a time.
//
//   node tools/pilot.mjs --plan p1 [--dry] [--model claude-haiku-4-5]
//
// WHAT A PLAN IS. A fixed, printed list of runs — task x framework x
// condition x trial — executed in order, each a separate harness process with
// the spend valve in front of it. The pilot adds nothing to the harness: no
// budget of its own, no retries, no cleverness. Its three behaviours:
//
//   CONTINUE past a failed run — a red run is a datum, not a reason to stop.
//   STOP at a refusal (exit 3) — the valve said no (cap, key, ledger), and
//     forty more asks would produce forty more refusals.
//   SKIP a run whose trace file already exists — so an interrupted pilot
//     resumes where it stopped by running the same command again.
//
// P1 (decided 2026-09-09): the ten code-producing tasks x react x two
// conditions (C1 at tau=8000, pull) x two trials = forty runs on
// claude-haiku-4-5. The two Comprehension tasks stay out until the driver
// has an answer tool. What P1 is for: §2.3's calibration data — the observed
// distributions of invocations, submissions, hints and cost that n_sub,
// N_stall, N_idle and run_limit are stand-ins for.

import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { frozenDigest, tasksIdentity, harnessIdentity } from './lib/frozen-digest.mjs';
import { latestFrozen, harnessSelf, harnessStamp, tasksStamp, weightsStamp, registryStamp, isClean } from './lib/stamps.mjs';
import { runsPerPoint, cellLabel, PER_POINT, PER_POINT_BY_RULE, ruleOf, frozenCellsOf, frozenHeldOutOf, reproduceAllocation } from './lib/allocation.mjs';
import { frozenMatrixOf } from './lib/matrix.mjs';
import { PARTS, pilotRuns, smokeRuns, screenRuns, prototypeRuns, instrumentState, openSession, stoppedOutside } from './lib/pilot-1.1.mjs';
import { PARTS as EFFORT_PARTS, effortRuns, effortSmokeRuns } from './lib/effort-1.1.mjs';
import { parser } from './judge.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--plan', '--model', '--seeds', '--n-idle', '--run-limit', '--effort', '--allocation', '--part', '--c0-seeds', '--only', '--departure', '--task'], boolean: ['--dry', '--stub'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const dry = args.includes('--dry');
const model = flag('--model', 'claude-haiku-4-5');
const planName = flag('--plan', '');

const P1_TASKS = [
  't-basket', 't-due-dates', 't-feed-page', 't-fix-sync', 't-note-list',
  't-repair-todo', 't-saved-notes', 't-stock-list', 't-take-back', 't-tally-board',
];
// The two Comprehension tasks, which P1 left out because the driver had no way
// to submit an answer. It has one now (§169), so they run on the same grid —
// as their own plan rather than appended to p1, so the forty traces already on
// disk stay the record of what p1 was.
const P2_TASKS = ['t-clear-while-filtered', 't-retry-after-failure'];
// §12's multi-FW slice, by its own composition: "every framework of the panel,
// at slice_model, at the floor seed allocation, over Comprehension L2 / L3,
// Modification L3 / L4 and Generation L1 under C2, plus Generation L1 under
// C0 — 6 tasks × n_para × s_base plus the C0 arm's 2 × n_para × s_base, which
// is 80 runs per framework".
//
// WHAT IS FAITHFUL HERE AND WHAT IS REDUCED. The cells, the conditions and the
// panel are §12's exactly. The ALLOCATION is not: n_para and s_base are §6.4
// registry values this repository does not carry, and 80 runs per framework is
// 400 across the panel — beyond the cap. p3 runs ONE paraphrase and as many
// seeds as --seeds asks for, and the read-out prints the allocation beside
// every number read from it. What the seeds buy: the separation between a cell
// that discriminates nothing and a cell that had one unlucky run. What no
// allocation short of §12's floor buys: d_min itself.
const SLICE_C2 = [
  't-clear-while-filtered', // Comprehension L2
  't-retry-after-failure', //  Comprehension L3
  't-due-dates', //            Modification L3
  't-take-back', //            Modification L4
  't-note-list', //            Generation L1
  't-tally-board', //          Generation L1
];
const SLICE_C0 = ['t-note-list', 't-tally-board']; // the Generation L1 arm
const FRAMEWORKS = ['react', 'vue', 'svelte', 'solid', 'angular'];

const PLANS = {
  p1: () => plan('p1', P1_TASKS),
  p2: () => plan('p2', P2_TASKS),
  // SEEDS ARE WHAT SEPARATE DEGENERACY FROM NOISE. At one run per cell the
  // slice showed two of six cells at 0/5 and 5/5 — the shape §7.1's
  // non-degeneracy test reads — but a cell that is 0/5 once may be a cell that
  // discriminates nothing or a cell that got unlucky five times, and nothing
  // in a single run tells them apart. §12 asks n_para x s_base per cell for
  // exactly this reason. --seeds raises s toward that floor; the filename
  // carries the seed so earlier seeds stay on disk and are skipped.
  // P4 IS THE ONE RE-RUN A PAID RUN CAN STILL MOVE (§176, §177). N_idle's
  // criterion reads "agent steps to a first submission" over the runs §2.3
  // leaves the trigger live in — C2, outside Comprehension, which is four of
  // SLICE_C2's six tasks. §176 showed the pilot's answer was the stand-in's
  // and not the frameworks': every run cut off before a first submission fired
  // at exactly 10 agent steps, the stand-in the harness ran, so the criterion
  // could return at most 9 whatever the subjects did.
  //
  // WHAT MOVES AND WHAT DOES NOT. N_idle goes to its registered 30, which puts
  // the wall past the statistic instead of inside it. run_limit stays far below
  // its registered 600: the statistic ends at the first submission, so the
  // ceiling is not what this criterion reads, and 600 would cost several times
  // the whole cap (§177 measured it — 50 of p3's 120 runs ended AT 40, and 15x
  // headroom on those alone projects $25 to $99). n_sub and N_stall are left
  // where they are because no allocation moves them: their returns are
  // properties of where unaided greens arrive, not of a stand-in.
  //
  // The runs also carry §177's records — api_ms, harness_ms and the trace path
  // — so the same spend supplies run_limit's latency and the ledger-to-trace
  // join that §174 registered as missing.
  p4: () => {
    const seeds = Number(flag('--seeds', '1'));
    const tasks = SLICE_C2.filter((t) => !P2_TASKS.includes(t));
    const runs = [];
    for (const framework of FRAMEWORKS) {
      for (const task of tasks) {
        for (let seed = 1; seed <= seeds; seed += 1) {
          runs.push({
            task, framework, condition: 'c2', trial: seed,
            out: join(ROOT, 'traces', 'runs', 'pilot-p4', `${task}.${framework}.c2.s${seed}.json`),
            argv: [task, framework, '--driver', 'anthropic', '--model', model,
              '--condition', 'c2', '--trial', '1', '--seed', String(seed),
              '--n-idle', flag('--n-idle', '30'), '--run-limit', flag('--run-limit', '60')],
          });
        }
      }
    }
    return runs;
  },
  // p5 IS 0.7's SINGLE-FW PILOT, AND IT RUNS AT THE REGISTERED VALUES. §2.3
  // at 0.7: the pilot runs N_stall, N_idle, n_sub and run_limit's ceilings at
  // the values §6.4 registers, and a row run at a stand-in is not re-derivable
  // from that pilot — the stand-in branch, which is what every one of p1 to p4
  // fell under (audit §176, §183). So n_sub 10, N_stall 3, N_idle 30, 600
  // tool calls, 60 minutes and 2,000,000 tokens, all of which the trace now
  // records in run.knobs (§2.1). The population §2.3's criteria read is the
  // ladder-live cells of the code-producing tasks, so the ten P1 tasks under
  // C2 at the pilot framework; --seeds sets how many per task (audit §194's
  // sizing: two seeds reach the k the share criterion needs). A run that spins
  // to the call ceiling costs about $2.10 and runs about half an hour, so the
  // per-run kill guard is raised above the registered wall-clock: a run the OS
  // kills leaves no trace and no ledger entry (§183).
  p5: () => {
    const seeds = Number(flag('--seeds', '2'));
    const runs = [];
    for (const task of P1_TASKS) {
      for (let seed = 1; seed <= seeds; seed += 1) {
        runs.push({
          task, framework: 'react', condition: 'c2', trial: seed,
          out: join(ROOT, 'traces', 'runs', 'pilot-p5', `${task}.react.c2.s${seed}.json`),
          timeoutMs: 90 * 60000,
          argv: [task, 'react', '--driver', 'anthropic', '--model', model,
            '--condition', 'c2', '--trial', '1', '--seed', String(seed),
            '--n-sub', '10', '--n-stall', '3', '--n-idle', '30', '--run-limit', '600',
            '--wall-clock-min', '60', '--token-limit', '2000000'],
        });
      }
    }
    return runs;
  },
  // P6 — THE TWO ARMS p5 HAS NO COMPARISON FOR. p5 ran one condition, so
  // four of §12 Stage 4 (a)'s pre-registered checks had no second arm to
  // compare against (corpus/stage-4-0.7.json names them). Two of those are
  // reachable with a small number of runs at the SAME registered values p5
  // ran, which is what makes the two pilots one population:
  //
  //   C1 at τ_max on the Generation L1 tasks, BOTH paraphrase variants —
  //   §7.3's L1 saturation reads S_C1 under C1 at τ_max, and §7.5's row
  //   publishes it 'per L1 generation task and framework, and both
  //   paraphrase variants' rates beside it'. τ_max is the TOP of the
  //   measured push band, 32k (§3.2's C1 column, §6.4's τ_max row) — not
  //   the 8k base budget the older plans pass, which is the other member
  //   of that pair and the one a reader reaches for by position.
  //
  //   C0 on the Generation tasks — §3.2 makes D primary on C0 AND C2, and
  //   §6.4's n_D floors a condition pooled over D's Generation cells. p5
  //   supplies the C2 half; this supplies the C0 half, at the same tasks,
  //   the same variant and the same seeds, so the pair differs in the
  //   condition alone.
  //
  // The tasks are read from p5's own traces rather than listed here: the
  // arms have to be comparable to that pilot, and a list typed here would
  // be a literal describing data p5 already carries.
  p6: () => {
    const seeds = Number(flag('--seeds', '2'));
    const p5dir = join(ROOT, 'traces', 'runs', 'pilot-p5');
    if (!existsSync(p5dir)) { console.error('p6 compares against pilot-p5 and it is not there'); process.exit(2); }
    const tasksOf = (pred) => [...new Set(readdirSync(p5dir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.split('.')[0])
      .filter((id) => { const p = join(ROOT, 'tasks', id, 'task.json'); return existsSync(p) && pred(JSON.parse(readFileSync(p, 'utf8'))); }))].sort();
    const generation = tasksOf((m) => m.type === 'Generation');
    const generationL1 = tasksOf((m) => m.type === 'Generation' && m.level === 'L1' && m.selected === true);
    const REGISTERED = ['--n-sub', '10', '--n-stall', '3', '--n-idle', '30', '--run-limit', '600',
      '--wall-clock-min', '60', '--token-limit', '2000000'];
    const runs = [];
    for (const task of generationL1) {
      for (const variant of ['v1', 'v2']) {
        for (let seed = 1; seed <= seeds; seed += 1) {
          runs.push({
            task, framework: 'react', condition: `c1.${variant}`, trial: seed,
            out: join(ROOT, 'traces', 'runs', 'pilot-p6', `${task}.react.c1.${variant}.s${seed}.json`),
            timeoutMs: 90 * 60000,
            argv: [task, 'react', '--driver', 'anthropic', '--model', model,
              '--condition', 'c1', '--tau', '32000', '--variant', variant,
              '--trial', '1', '--seed', String(seed), ...REGISTERED],
          });
        }
      }
    }
    for (const task of generation) {
      for (let seed = 1; seed <= seeds; seed += 1) {
        runs.push({
          task, framework: 'react', condition: 'c0', trial: seed,
          out: join(ROOT, 'traces', 'runs', 'pilot-p6', `${task}.react.c0.s${seed}.json`),
          timeoutMs: 90 * 60000,
          argv: [task, 'react', '--driver', 'anthropic', '--model', model,
            '--condition', 'c0', '--trial', '1', '--seed', String(seed), ...REGISTERED],
        });
      }
    }
    return runs;
  },
  // P7 — THE TRAP ARM. §12 Stage 4 (a) keeps R's observation-count criterion
  // under (a) because "the per-stage counts the pilot's own trap runs supply"
  // — the one unexecuted check of the four that reads runs rather than an
  // authored sample. p5 and p6 ran no Trap task, so it had no population at
  // all (corpus/stage-4-0.7.json).
  //
  // The tasks are the catalogue's SELECTED trap row (§4.1's matrix, one per
  // level), read from the manifests rather than listed here: which tasks the
  // row holds is §4.5's selection and moves with it.
  //
  // WHAT THIS ARM CAN AND CANNOT SETTLE. §6.4's s_trap row registers 60 trap
  // task-seeds per scored condition per paraphrase variant, so s_trap = 15 at
  // n_trap = T_max; --seeds defaults to 2, an eighth of that. The criterion
  // asks whether each stage reaches n_min = 20 observations and at this
  // allocation no stage can, so the verdict is not in reach. What IS in reach
  // is the sizing's own inputs: the unaided share u (registered assumption
  // u₀ = 0.5), the share v of runs stopping at ladder step 1, and the
  // per-stage pass rates (p₁ = 0.4, p₂–p₄ = 0.8). Those are what the
  // sufficiency calculation rests on, and measuring them says whether the
  // REGISTERED allocation would deliver n_min — which is a finding about
  // the registry and not about this arm's size. It is also the first time
  // the attributor meets a trace a model produced rather than one the
  // generator planted.
  p7: () => {
    const seeds = Number(flag('--seeds', '2'));
    const tasks = readdirSync(join(ROOT, 'tasks'))
      .filter((id) => existsSync(join(ROOT, 'tasks', id, 'task.json')))
      .filter((id) => { const m = JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8')); return m.type === 'Trap' && m.selected === true; })
      .sort();
    if (!tasks.length) { console.error('no selected Trap task in the catalogue — p7 has no trap row to run'); process.exit(2); }
    const runs = [];
    for (const task of tasks) {
      for (let seed = 1; seed <= seeds; seed += 1) {
        runs.push({
          task, framework: 'react', condition: 'c2', trial: seed,
          out: join(ROOT, 'traces', 'runs', 'pilot-p7', `${task}.react.c2.s${seed}.json`),
          timeoutMs: 90 * 60000,
          argv: [task, 'react', '--driver', 'anthropic', '--model', model,
            '--condition', 'c2', '--trial', '1', '--seed', String(seed),
            '--n-sub', '10', '--n-stall', '3', '--n-idle', '30', '--run-limit', '600',
            '--wall-clock-min', '60', '--token-limit', '2000000'],
        });
      }
    }
    return runs;
  },
  // P8 — THE FIRST RUNS AT slice_model (audit §215). Every paid run before
  // this one ran claude-haiku-4-5, which is not in the frozen model set, and
  // the user decided that Stage 4 runs at slice_model from here on — part (a)
  // as well as part (b). Nothing had run at it, so this plan is a smoke and not
  // a pilot arm: §12's eight slice cells (the six C2 tasks and the two C0
  // ones) at the pilot framework, one seed, at the registered values. What it
  // is for is two things only: that the harness runs at slice_model under the
  // request configuration REQUESTS pins, and what a run there actually costs,
  // which turns the extrapolated quote for part (b) into a measured one.
  //
  // The model is the panel's and not a flag: a smoke of slice_model run at a
  // model someone typed would be a smoke of something else, so a --model that
  // differs is refused. The kill guard is raised above p5's because a call
  // may now take up to fifteen minutes, and the wall-clock is checked between
  // calls, so a run can pass its sixty agent minutes by one call before it
  // stops; a run the OS kills writes no ledger entry (§183).
  p8: () => {
    const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
    const slice = panel.models?.slice_model;
    if (!slice) { console.error('the panel names no slice_model — p8 runs at it and has nothing to run at'); process.exit(2); }
    if (args.includes('--model') && model !== slice) {
      console.error(`p8 runs at the panel's slice_model, ${slice}, and --model asked for ${model}`);
      process.exit(2);
    }
    const seeds = Number(flag('--seeds', '1'));
    const runs = [];
    for (const [tasks, cond] of [[SLICE_C2, 'c2'], [SLICE_C0, 'c0']]) {
      for (const task of tasks) {
        for (let seed = 1; seed <= seeds; seed += 1) {
          runs.push({
            task, framework: 'react', condition: cond, trial: seed, model: slice,
            out: join(ROOT, 'traces', 'runs', 'pilot-p8', `${task}.react.${cond}.s${seed}.json`),
            timeoutMs: 120 * 60000,
            argv: [task, 'react', '--driver', 'anthropic', '--model', slice,
              '--condition', cond, '--trial', '1', '--seed', String(seed),
              '--n-sub', '10', '--n-stall', '3', '--n-idle', '30', '--run-limit', '600',
              '--wall-clock-min', '60', '--token-limit', '2000000'],
          });
        }
      }
    }
    return runs;
  },
  // P10 — p5 AGAIN, AT slice_model (audit §218). Stage 4 (a) runs at the
  // panel's slice_model from §215 on, so the ladder calibration p5 took at
  // claude-haiku-4-5 is taken again where the scored runs will be: the ten P1
  // tasks at the pilot framework under C2, two seeds, at §6.4's registered
  // values, one plan and one directory, so the population §2.3 reads is one
  // plan's and not stitched from p8's smoke. What it re-derives is what p5 did
  // — n_sub, N_stall, N_idle and run_limit — and the run_limit row is where
  // the model shows: at p8's 28 seconds a call, sixty minutes buys about 128
  // invocations where p5's latencies bought 1,095.
  p10: () => ladderPlan('p10'),
  // P11 — THE L1 SATURATION TEST AT ITS REGISTERED ALLOCATION, AT slice_model
  // (audit §218). p6 ran §7.3's arm at two seeds a variant, where no outcome
  // can clear θ_sat (corpus/saturation-0.7.json). §10-1's carve-out gives each
  // L1 Generation task twenty seeds in each paraphrase variant under C1 at
  // τ_max — the top of the measured push band, 32k — and the verdict reads the
  // one-sided bound on the worse variant. Beside it, C0 at the floor (s_base
  // in each variant) supplies S_C0, which P_L1* divides when §7.3's branch (2)
  // is the one that fires. The L1 Generation tasks are read from the
  // manifests, as p6 read them, rather than listed here.
  p11: () => saturationPlan('p11'),
  // P15 — THE TWO CELLS p14 FOUND WRONG, AFTER THEIR REPAIR (audit §224). p14's
  // smoke left two cells reading the task rather than the framework:
  // t-retry-after-failure failed at every framework on a key that left out a
  // function the behaviour runs, and t-tally-board's C2 first submissions
  // failed whole at vue and svelte under a prompt naming src/lib/tally.ts, which
  // the run was never given. The key now names start and the manifest gives the
  // file. This is the confirmation the user approved: those two cells at every
  // framework of the panel, one seed, registered values — read as a check that
  // the repair took, and like p14 not as a comparison of frameworks.
  p15: () => {
    const slice = sliceModel('p15');
    const runs = [];
    for (const task of ['t-retry-after-failure', 't-tally-board']) {
      for (const framework of FRAMEWORKS) {
        runs.push({
          task, framework, condition: 'c2', trial: 1, model: slice,
          out: join(ROOT, 'traces', 'runs', 'pilot-p15', `${task}.${framework}.c2.s1.json`),
          timeoutMs: 120 * 60000,
          argv: [task, framework, '--driver', 'anthropic', '--model', slice,
            '--condition', 'c2', '--trial', '1', '--seed', '1', ...KNOBS_0_8],
        });
      }
    }
    return runs;
  },
  // P16 — THE THREE RUNS p15 LEFT WRONG, AFTER THEIR REPAIR (audit §225). p15
  // confirmed the key repair at four frameworks and left three runs reading
  // the instrument: svelte's t-retry-after-failure, whose reference edition
  // re-asked until svelte stopped it, and vue's and svelte's t-tally-board,
  // whose first submissions failed whole on a core runner that could not
  // resolve the scaffold's own import alias. The edition and the runners are
  // repaired; this is the confirmation the user approved, one seed each.
  p16: () => {
    const slice = sliceModel('p16');
    return [['t-retry-after-failure', 'svelte'], ['t-tally-board', 'vue'], ['t-tally-board', 'svelte']].map(([task, framework]) => ({
      task, framework, condition: 'c2', trial: 1, model: slice,
      out: join(ROOT, 'traces', 'runs', 'pilot-p16', `${task}.${framework}.c2.s1.json`),
      timeoutMs: 120 * 60000,
      argv: [task, framework, '--driver', 'anthropic', '--model', slice,
        '--condition', 'c2', '--trial', '1', '--seed', '1', ...KNOBS_0_8],
    }));
  },
  // P13 — THE TRAP ARM AT slice_model (audit §223). p7 ran §5.2-R's
  // observation-count arm at claude-haiku-4-5, outside the model set (hole
  // #21), on first artifacts hole #24 still reached, with the scaffold's README
  // in the tree where §3.1 removes it on every trap task, and at whatever react
  // was newest that day. This is p7's arm again with all four corrected: the
  // selected trap row at react under C2, two seeds, at §6.4's registered
  // values, at slice_model, on the frozen scaffold. Like p7 it cannot reach the
  // verdict — n_min = 20 is out of reach of eight runs — and what it measures
  // is the shares the s_trap sizing rests on, u and v, at the model the scored
  // runs will use (0.9's u₀ / v₀ item).
  p13: () => trapPlan('p13'),
  // P14 — THE MULTI-FW SMOKE (audit §223). Every slice_model run so far was
  // at react; the four other frameworks have never met slice_model, the
  // corrected task set or the frozen scaffolds. Hole #24 was a framework-
  // dependent defect a react pilot found by luck, and §223's scaffold drift
  // stopped every svelte reference building — so before part (b) spends about
  // $560 across the panel, this asks the cheap question first: does each
  // framework's run reach a verdict the instrument can stand behind. §12's
  // slice cells less t-due-dates (87% of p8's cost, and a Modification task
  // whose starting trees the zero-cost stub sweep already exercises), at vue,
  // svelte, solid and angular, one seed, registered values.
  //
  // WHAT IT IS NOT. One seed per cell is no allocation, and the results are
  // not read as a comparison of frameworks: §0.2-4 has the slice decide that,
  // at the allocation §12 registers. A defect found here is fixed as hole #24
  // was; anything this shows about saturation is the slice's to measure.
  p14: () => smokePlan('p14'),
  // P12 — p11 AGAIN, ON THE CORRECTED TASK SET (audit §221). p11 measured, at
  // C1, whether a react subject guessed that the core mount imports the
  // component by name: its first submissions failed whole on `export default`
  // (audit §220). The mounts now read either form, so this is the arm p11 was
  // meant to be, in a directory of its own because the task set it runs on is
  // not p11's — 0.8's frozen set moved at §221, and this is the set 0.9 takes.
  p12: () => saturationPlan('p12'),
  // P9 — THE EFFORT LEVER (audit §216). p8 put 87% of its eight-cell cost on
  // one run: t-due-dates at effort high, green on its ninth submission for
  // $9.82, with 2,035 output tokens and 113,066 context tokens per call. Effort
  // is the first lever on both, since it sets how much the model thinks and
  // thinking blocks go back into the history. This is that cell again — same
  // task, framework, condition, seed and slice_model — with the effort alone
  // moved, so the pair differs in one setting. One run measures the lever on
  // the cell that dominates the cost; it says nothing yet about what the
  // setting does to pass rates, which is what deciding D2 again would need.
  p9: () => {
    const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
    const slice = panel.models?.slice_model;
    if (!slice) { console.error('the panel names no slice_model — p9 runs at it and has nothing to run at'); process.exit(2); }
    if (args.includes('--model') && model !== slice) {
      console.error(`p9 runs at the panel's slice_model, ${slice}, and --model asked for ${model}`);
      process.exit(2);
    }
    const effort = flag('--effort', 'medium');
    return [{
      task: 't-due-dates', framework: 'react', condition: `c2.${effort}`, trial: 1, model: slice,
      out: join(ROOT, 'traces', 'runs', 'pilot-p9', `t-due-dates.react.c2.s1.${effort}.json`),
      timeoutMs: 120 * 60000,
      argv: ['t-due-dates', 'react', '--driver', 'anthropic', '--model', slice, '--effort', effort,
        '--condition', 'c2', '--trial', '1', '--seed', '1',
        '--n-sub', '10', '--n-stall', '3', '--n-idle', '30', '--run-limit', '600',
        '--wall-clock-min', '60', '--token-limit', '2000000'],
    }];
  },
  // P17 — THE 5.5 CANDIDATE ON THE COSTLIEST CELL (user's decision B,
  // 2026-11-10). 0.9 is to take claude-opus-5-5 as slice_model where 0.8 has
  // claude-opus-5, and part (b)'s quote rests on one cell: t-due-dates at
  // react under C2, 87% of p8's cost. At claude-opus-5 and effort high that
  // cell has three runs — p8 s1 green for $9.82 and p10 s1 green for $11.92,
  // 78 calls each, and p10 s2 not green for $6.96. Repriced at the 5.5 list
  // prices with the tokens unchanged they would cost about 0.64x; this run asks
  // whether the tokens stay unchanged, since the 5.5 model at a given effort is
  // documented to think more per turn and to finish in fewer. Same task,
  // framework, condition, seed 1 and registered values, the request pinned at
  // claude-opus-5's configuration (tools/harness.mjs REQUESTS). One thing
  // besides the model differs and is named: p8 and p10 met react 19.3.0 on a
  // live scaffold, and this run meets the frozen scaffold at the panel's
  // 19.2.8 (audit §223).
  //
  // WHAT IT IS. A model outside 0.8's set, so evidence no row of §6.4 reads —
  // the plan names its model rather than reading the panel's slice_model,
  // which the panel will name only when 0.9 freezes it. What it is read for is
  // the quote: cost, calls, tokens per call and API seconds per call on the
  // cell that sets the price of part (b) and of the re-takes.
  //
  // WHAT IT FOUND (audit §227): not green, $2.23, every submission 4/5 on the
  // one assertion that needs the page's fixed today — which no starting tree
  // held. The cell's price had been the price of searching for it; see p18.
  p17: () => dueDatesAtCandidate('p17'),
  // P18 — p17 AGAIN, ON THE REPAIRED TASK (audit §227). p17 found what every
  // t-due-dates run had been measuring: the prompt says the day the page treats
  // as today is fixed in src/lib/plan.ts, and no edition's starting plan.ts held
  // it, so each subject searched a hidden date range on its submissions — every
  // run of every model failed that one assertion at every submission. The day
  // is handed over now, in all five starting trees, and check-tasks holds it.
  // Same cell, model and request as p17, in a directory of its own because the
  // task it runs on is not p17's.
  p18: () => dueDatesAtCandidate('p18'),
  // P19 — AND AGAIN, WITH BOTH REPAIRS (audit §228). p18 still failed the same
  // assertion at every submission: the variants put [data-overdue] on the row
  // and the core set read it only below the row. It reads both now (the
  // tolerance form), and the ledger now keeps each call's stop_reason and HTTP
  // attempts, which p17's early stop and p18's 149.7 s per call lacked.
  p19: () => dueDatesAtCandidate('p19'),
  // P20-P23 — THE RE-TAKES AT 0.9's slice_model (user's decisions B and 3-A,
  // audit §228). Each is an arm 0.8 ran at claude-opus-5, run again at the
  // panel's slice_model, which is claude-opus-5-5 from §228, on the frozen
  // scaffolds and the task set as repaired through §228: p20 is p10's ladder
  // calibration (whose two t-due-dates runs measured the defect, audit §227),
  // p21 p13's trap arm (whose shares measured two other defects, audit §224),
  // p22 p12's L1 saturation arm (slice_model's verdict), and p23 p14's
  // multi-FW smoke. Their read-outs are 0.9's figures: N_idle and run_limit
  // from p20, u₀ and v₀ from p21, θ_sat from p22.
  p20: () => ladderPlan('p20'),
  p21: () => trapPlan('p21'),
  p22: () => saturationPlan('p22'),
  p23: () => smokePlan('p23'),
  // P24 — 0.9's OWN STAGE 4 PART (a): THE LADDER CALIBRATION AT 0.9's VALUES
  // (audit §237). 0.9 registers N_idle 10 and a 920,100-token ceiling as
  // provisional figures chosen at the version boundary from p20, which ran at
  // 0.8's; read for 0.9, p20 ran at stand-ins on both, so §2.3's stand-in branch
  // leaves 0.9's values standing un-derived until a pilot runs at them. This is
  // that pilot: p10's and p20's arm at slice_model and 0.9's registered values,
  // resolved in §2.3's order (measure-knobs and measure-run-limit, --version 0.9).
  p24: () => ladderPlan('p24', KNOBS_0_9),
  // P25 — §3.5's C-MIX CHECK, 0.9's (audit §239; the user chose the
  // recommended seeds for the comparison arms). The check has never run: 0.8
  // carried the condition into the harness at §223 and stopped there. Four arms,
  // all at slice_model and 0.9's registered values:
  //   C-mix          — the Generation tasks and the selected Trap tasks, at the
  //                    variant frozen in corpus/c-mix.json, s_base's
  //                    recommendation (10) for every task, trap tasks included
  //                    ("s_trap does not apply here");
  //   C1 at 8k, C2   — Δ_mix's comparison arms: the Generation tasks at both
  //                    variants and the version's allocation (10 at the
  //                    recommendation), so each is twice the C-mix arm's
  //                    Generation half and Δ_mix lies on a 1.25-point grid;
  //   C2 on Trap     — the pull-suppression comparison: the selected Trap tasks
  //                    at the C-mix variant alone, s_trap = ⌈60 / n_trap⌉.
  // 300 runs at four Generation and four Trap tasks.
  p25: () => cmixPlan('p25'),
  // P26 — 0.9's STAGE 4 PART (b), THE MULTI-FW SLICE (audit §240). §12's
  // definition site: "every framework of the panel, at slice_model (§6.4), at
  // the floor seed allocation, over Comprehension L2 / L3, Modification L3 / L4
  // and Generation L1 under C2, plus Generation L1 under C0 — 6 tasks × n_para
  // × s_base plus the C0 arm's 2 × n_para × s_base, which is 80 runs per
  // framework and 80 · n_FW across the panel". n_para is 2 and the floor s_base
  // 5 (§6.4), so 400 runs at five frameworks. The allocation is the clause's
  // and not a flag: a slice at other seeds is not the slice, so --seeds is
  // refused. p3's reduced allocation (one paraphrase, a handful of seeds) was
  // what fitted the cap then; this is the allocation itself.
  p26: () => slicePlan('p26'),
  // P27 — PART (b)'s D ARM, WITH THE ARTIFACTS KEPT (audit §244). D_conv judges
  // each green run's final artifact against the reference equivalence class
  // (§5.2-D), and p26's traces carry a file list and a hash: the trees were
  // gone. This re-runs the slice's Generation L1 cells — the D pair's cell,
  // under C2 and under C0, the two conditions §12 gives it — at the same floor
  // allocation, every framework, slice_model and 0.9's values, and keeps each
  // submitted tree (--keep-submissions, its own files and nothing installed)
  // under traces/runs/pilot-p27-artifacts/<the trace's name>/. 2 tasks × 2
  // conditions × n_para 2 × s_base 5 = 40 runs per framework, 200 in all.
  // p26's runs stay the slice for every other view; this arm reads D alone.
  p27: () => slicePlan('p27', {
    cells: [...SLICE_C0.map((t) => [t, 'c2']), ...SLICE_C0.map((t) => [t, 'c0'])],
    keepArtifacts: true,
  }),
  // P28 — THE PANEL'S SECOND MODEL, BEFORE STAGE 5 (audit §251). Every paid run
  // at 0.9 was at slice_model; claude-sonnet-5-5 is the other member of the
  // version's model set and had not run here at all. Stage 5 runs the whole
  // panel at both, so this is the smoke the second model never had: the slice's
  // cells at every framework (one seed, v1), plus one run at react of every
  // other cell of §4.1's matrix the harness can run, which is what prices
  // Stage 5 at this model — C1 at both push points and the Generation L2 / L3
  // tasks being the costliest cells at slice_model. C3 (Migration and Trap) is
  // not here: the harness does not run it yet. 60 runs at 0.9's values.
  p28: () => secondModelSmokePlan('p28'),
  // P29 — C3, THE FIRST LIVE RUNS (audit §251). The harness gained C3 at §251:
  // pull over the adversarial corpus. Stage 5 runs it for Migration and Trap
  // (§4.2), so this is one run of each of those cells at react, at both models
  // of the version's set — what C3 costs per cell, and whether the instrument
  // holds with a live model on the adversarial pool. 12 runs at 0.9's values.
  p29: () => c3SmokePlan('p29'),
  // STAGE 5 — the first published measurement over the registered panel (§12
  // Stage 5) at §10-1's allocation (audit §253). Not a pilot: the runs are the
  // version's scored runs. --allocation floor (default) or recommended;
  // --stub runs each distinct cell once with the stub drivers, at no cost, to
  // show the whole allocation runs before any of it is paid for.
  s5: () => stage5Plan(),
  // 1.1's PILOT, WITHDRAWN (audit §335) — no paid session of p1.1 or p1.1-proto starts;
  // what 1.1 runs is e1.1, below. (The pre-registration, audit §298; the plan, §328): the three
  // scored candidates under C2 (300), the Generation L3 candidate under C0 (100), each
  // framework's matrix under C2 at one seed a wording (320) and the continuous-change
  // arm (300), at both models of the set and §6.4's registered values, the submitted
  // trees kept — tools/lib/pilot-1.1.mjs builds it. --only <part> runs one part
  // (candidates, c0, matrix, arm), --part <model> one model; --stub runs each distinct
  // cell once at the stub drivers. A paid session records the commits it ran at and
  // starts only from clean trees (--departure "<reason>" where the commits moved).
  // The arm's own plan of audit §327, p1.1-arm, is its part "arm" now: it passed no
  // registered values and would have run at the harness's stand-ins.
  'p1.1': () => pilot11Plan(),
  // ITS SMOKE (audit §328): one run of each new part at each model — the three
  // candidates, the C0 candidate, one series — on two frameworks a part, and beside two
  // candidates the task of 1.0's matrix in their cell; 22 runs that price the pilot.
  'p1.1-smoke': () => pilot11SmokePlan(),
  // THE CANDIDATES' DIFFICULTY SCREEN (audit §330): the three candidates under C2, both
  // models, every framework, both public wordings, once — 60 runs, before the pilot and
  // no part of it. tools/measure-candidates.mjs --screen reads it.
  'p1.1-screen': () => pilot11ScreenPlan(),
  'p1.1-proto': () => pilot11PrototypePlan(),
  // 1.1's MEASUREMENT, the effort of reaching green (the pre-registration's second part,
  // audit §335): the fifteen tasks 1.0 did not run (600), 1.0's ten code tasks that are no
  // trap at one seed (200) and the continuous-change arm (200), all under C2 at both models
  // and §6.4's registered values — tools/lib/effort-1.1.mjs builds it. --only <part> runs
  // one part (new, first, arm); --part <model> one model; --stub runs each distinct cell
  // once at the stub driver. Its first paid session is the freeze: a later one at another
  // instrument needs --departure "<reason>". tools/measure-effort.mjs --measurement reads it.
  'e1.1': () => effort11Plan(),
  // ITS SMOKE: the twelve tasks no live run has met, once each, before the freeze.
  'e1.1-smoke': () => effort11SmokePlan(),
  p3: () => {
    const seeds = Number(flag('--seeds', '3'));
    const runs = [];
    for (const framework of FRAMEWORKS) {
      for (const [tasks, cond] of [[SLICE_C2, 'c2'], [SLICE_C0, 'c0']]) {
        for (const task of tasks) {
          for (let seed = 1; seed <= seeds; seed += 1) {
            runs.push({
              task, framework, condition: cond, trial: seed,
              out: join(ROOT, 'traces', 'runs', 'pilot-p3', `${task}.${framework}.${cond}.s${seed}.json`),
              argv: [task, framework, '--driver', 'anthropic', '--model', model,
                '--condition', cond, '--trial', '1', '--seed', String(seed)],
            });
          }
        }
      }
    }
    return runs;
  },
};

// §6.4's registered values, per version. p5 to p23 ran at 0.8's (their argv
// names them, so a re-run of one of those plans is still the run it was);
// 0.9 registers N_idle 10 and a 920,100-token ceiling, provisional, and its own
// Stage 4 runs at them (0.9's Stage 1, audit §237).
const KNOBS_0_8 = ['--n-sub', '10', '--n-stall', '3', '--n-idle', '30', '--run-limit', '600',
  '--wall-clock-min', '60', '--token-limit', '2000000'];
const KNOBS_0_9 = ['--n-sub', '10', '--n-stall', '3', '--n-idle', '10', '--run-limit', '600',
  '--wall-clock-min', '60', '--token-limit', '920100'];

// The panel's slice_model, which a plan that runs at it reads rather than takes
// from --model; a --model that differs is refused (p8's rule).
function sliceModel(name) {
  const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
  const slice = panel.models?.slice_model;
  if (!slice) { console.error(`the panel names no slice_model — ${name} runs at it and has nothing to run at`); process.exit(2); }
  if (args.includes('--model') && model !== slice) {
    console.error(`${name} runs at the panel's slice_model, ${slice}, and --model asked for ${model}`);
    process.exit(2);
  }
  return slice;
}

// The panel's model that is not slice_model — the second member of the
// version's model set, which a plan that runs at it reads rather than takes from
// --model; a --model that differs is refused, as sliceModel refuses one.
function secondModel(name) {
  const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
  const slice = panel.models?.slice_model;
  const others = (panel.models?.chosen ?? []).filter((m) => m !== slice);
  if (!slice || others.length !== 1) { console.error(`the panel's model set does not name exactly one model beside slice_model — ${name} has no second model to run at`); process.exit(2); }
  if (args.includes('--model') && model !== others[0]) {
    console.error(`${name} runs at the panel's second model, ${others[0]}, and --model asked for ${model}`);
    process.exit(2);
  }
  return others[0];
}

// p28's plan (audit §251): the slice cells at every framework, then one run at
// react of each other cell of §4.1's matrix the harness can run. The tasks are
// read off the catalogue by type and level, and the trap row off the
// selection, so the plan follows the catalogue rather than a list typed here.
function secondModelSmokePlan(name) {
  const second = secondModel(name);
  const manifestOf = (id) => JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8'));
  const ids = readdirSync(join(ROOT, 'tasks')).filter((id) => existsSync(join(ROOT, 'tasks', id, 'task.json'))).sort();
  const of = (type, level) => ids.filter((id) => { const m = manifestOf(id); return m.type === type && m.level === level; });
  const TAU_BASE = 8000; // §3.2's base push budget (= τ_mix, §6.4)
  const TAU_MAX = 32000; // the top of the measured push band (§6.4)
  const runs = [];
  const add = (task, framework, cond, tau = null) => {
    const label = tau ? `c1-${tau}` : cond;
    runs.push({
      task, framework, condition: `${label}.v1`, trial: 1, model: second,
      out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.${framework}.${label}.v1.s1.json`),
      timeoutMs: 120 * 60000,
      argv: [task, framework, '--driver', 'anthropic', '--model', second,
        '--condition', cond, ...(tau ? ['--tau', String(tau)] : []), '--variant', 'v1', '--trial', '1', '--seed', '1', ...KNOBS_0_9],
    });
  };
  // The slice's cells at every framework.
  for (const framework of FRAMEWORKS) {
    for (const task of SLICE_C2) add(task, framework, 'c2');
    for (const task of SLICE_C0) add(task, framework, 'c0');
  }
  // The rest of the matrix at react: Generation at both C1 points (and C0 / C2
  // where the slice did not run the task), Repair and Migration under C2, the
  // selected trap row under C2.
  for (const task of of('Generation', 'L1')) for (const tau of [TAU_BASE, TAU_MAX]) add(task, 'react', 'c1', tau);
  for (const level of ['L2', 'L3']) {
    for (const task of of('Generation', level)) {
      add(task, 'react', 'c0');
      for (const tau of [TAU_BASE, TAU_MAX]) add(task, 'react', 'c1', tau);
      add(task, 'react', 'c2');
    }
  }
  for (const type of ['Repair', 'Migration']) for (const level of ['L2', 'L3']) for (const task of of(type, level)) add(task, 'react', 'c2');
  for (const task of ids.filter((id) => { const m = manifestOf(id); return m.type === 'Trap' && m.selected === true; })) add(task, 'react', 'c2');
  return runs;
}

// §12 Stage 5's runs at §10-1's allocation (audit §253, §254).
//
// THE CELLS are the allocation frozen in catalog/harness-<v>.json — §2.1 puts
// the run allocation in the harness group, so harness@v identifies it — which
// tools/freeze-components.mjs took over the frozen tasks@v's matrix by §10-1's
// rule in tools/lib/allocation.mjs: each type under the conditions §4.2 assigns
// it, both paraphrase variants, s_base seeds (5 at the floor, 10 at the
// recommendation), 20 per variant for the L1 Generation C1@τ_max carve-out, and
// s_trap = ⌈60 / n_trap⌉ per trap cell — 560 runs per framework × model at the
// floor and 800 at the recommendation, §10's figures. The plan refuses where the
// object is absent or edited, where it was taken over another tasks object, or
// where the rule applied to the matrix no longer yields its cells: the plan runs
// what the stamp names.
//
// THE ORDER. Model, framework, task, condition, variant, then seed innermost:
// a cell's seeds run back to back. The C1 push bundle is a function of (task,
// framework) and the prompt, so consecutive seeds read it from the provider's
// prompt cache instead of writing it again — the difference between about
// $303 and about $449 for the floor at 0.9's prices (audit §251). The cache is
// an exact-prefix cache and changes no output. A plan stopped part-way leaves
// whole cells missing rather than every cell thin; the pilot skips the traces
// already written, so a stopped run resumes where it stopped.
//
// BEFORE IT SPENDS (audit §254). A paid plan computes every cell's harness and
// tasks fields, and the weights and registry fields, with tools/lib/stamps.mjs —
// the code the harness stamps with — and refuses unless each names its frozen
// object. A run stamped "unfrozen" is one a reader of scored runs refuses, and
// finding that in the first trace is finding it after paying for it. The stub
// sweep is exempt: its stamps are what it is run to show.
//
// --part <model> runs one model of the set (audit §254). The set is not a
// choice; when each half runs is, and the halves are priced against two credit
// grants. Stage 5 is complete when both halves are, and a part is not a smaller
// Stage 5.
//
// THE ARTIFACTS are kept (--keep-submissions): B, T's classifier, R4 / R5 and
// D read the submitted tree, and a trace carries its file list and hash only.
//
// PER FRAMEWORK (audit §320). Under 1.1's allocation rule each framework runs its
// own matrix (tools/lib/matrix.mjs) — the trap tasks at its placements — and the
// held-out variant's cells beside its scored ones, after them; 0.9's object holds
// one list every framework runs.
async function stage5Plan() {
  const refuse = (why) => { console.error(why); process.exit(2); };
  const stub = args.includes('--stub');
  const allocation = flag('--allocation', 'floor');
  if (!Object.keys(PER_POINT).includes(allocation)) refuse(`--allocation is floor or recommended (§10-1), not ${allocation}`);
  if (args.includes('--model')) refuse('Stage 5 runs the version\'s whole model set (§12 Stage 5); --model is not a choice it leaves (--part runs one half of it)');
  if (args.includes('--seeds')) refuse('Stage 5\'s seeds are §10-1\'s allocation; --seeds is not a choice it leaves');
  const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
  const slice = panel.models?.slice_model;
  const models = [slice, ...(panel.models?.chosen ?? []).filter((m) => m !== slice)];
  if (!slice || models.length !== 2) refuse('the panel does not name a two-model set with a slice_model');
  const part = flag('--part', null);
  if (part !== null && !models.includes(part)) refuse(`--part names one model of the version's set (${models.join(', ')}), not ${part}`);
  if (part !== null && stub) refuse('--part splits the paid runs; the stub sweep runs every cell once at one model');

  const CATALOG = join(ROOT, 'catalog');
  const tasksName = latestFrozen(CATALOG, 'tasks');
  if (!tasksName) refuse('no catalog/tasks-<v>.json — Stage 5 runs the frozen tasks@v (tools/freeze-components.mjs)');
  const tasksObj = JSON.parse(readFileSync(join(CATALOG, tasksName), 'utf8'));
  if (frozenDigest(tasksIdentity(tasksObj)) !== tasksObj.digest) refuse(`catalog/${tasksName} does not hash to its digest`);
  const version = tasksObj.version;
  let matrixOf;
  try { for (const fw of FRAMEWORKS) frozenMatrixOf(tasksObj, fw); matrixOf = (fw) => frozenMatrixOf(tasksObj, fw); } catch (e) { refuse(`catalog/${tasksName}: ${e.message}`); }
  // EVERY CELL CAN BE SCAFFOLDED. The harness resolves a task's spec at
  // tools/pair-specs/<fw>.<task>.json and refuses a run without one, so a
  // missing file leaves the allocation short by whole cells, found only when
  // the plan reaches them. The stub sweep found sixteen missing — the trap tasks
  // at every framework but react, §201 having derived react's alone — so the
  // plan refuses before it runs anything (audit §253).
  const unscaffoldable = FRAMEWORKS.flatMap((fw) => matrixOf(fw)
    .filter((id) => !existsSync(join(ROOT, 'tools', 'pair-specs', `${fw}.${id}.json`)))
    .map((id) => `${fw}.${id}`));
  if (unscaffoldable.length) refuse(`no tools/pair-specs file for ${unscaffoldable.length} framework × task cell(s), each of which the harness would refuse — ${unscaffoldable.join(', ')}`);

  const harnessName = latestFrozen(CATALOG, 'harness');
  if (!harnessName) refuse('no catalog/harness-<v>.json — Stage 5 runs the allocation frozen with the harness (tools/freeze-components.mjs)');
  const h = JSON.parse(readFileSync(join(CATALOG, harnessName), 'utf8'));
  if (frozenDigest(harnessIdentity(h)) !== h.digest) refuse(`catalog/${harnessName} does not hash to its digest`);
  // Taken over the tasks object the frozen one supersedes is accepted (audit §259:
  // the tasks were re-frozen and the harness, whose identity holds the cells and
  // not the digest they were taken over, was not); the rule's reproduction of the
  // cells over the frozen tasks object's matrix, checked next, is what holds it.
  const fromSuperseded = Boolean(tasksObj.supersedes && h.allocation?.matrix_from === `tasks@${tasksObj.supersedes.digest}`);
  if (h.allocation?.matrix_from !== `tasks@${tasksObj.digest}` && !fromSuperseded) refuse(`catalog/${harnessName}'s allocation was taken over ${h.allocation?.matrix_from}, and the frozen tasks object is tasks@${tasksObj.digest}`);
  const manifestOf = (id) => JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8'));
  const rule = ruleOf(h);
  const perPoint = PER_POINT_BY_RULE[rule];
  if (!perPoint) refuse(`§10 states no per framework × model figure for ${rule}'s allocation rule`);
  let cellsOf;
  let heldOf;
  try {
    cellsOf = Object.fromEntries(FRAMEWORKS.map((fw) => [fw, frozenCellsOf(h, fw)]));
    heldOf = Object.fromEntries(FRAMEWORKS.map((fw) => [fw, frozenHeldOutOf(h, fw)]));
  } catch (e) { refuse(`catalog/${harnessName}: ${e.message}`); }
  const problems = reproduceAllocation(h, matrixOf, manifestOf, FRAMEWORKS);
  if (problems.length) refuse(`§10-1's rule (tools/lib/allocation.mjs) applied to tasks@${tasksObj.digest}'s matrix no longer yields the cells harness@${h.digest} froze — ${problems.join('; ')}`);
  for (const fw of FRAMEWORKS) {
    if (runsPerPoint(cellsOf[fw], allocation) !== perPoint[allocation]) refuse(`harness@${h.digest} allocates ${runsPerPoint(cellsOf[fw], allocation)} runs per ${fw} × model at the ${allocation} allocation and §10 states ${perPoint[allocation]}`);
  }

  if (!stub) {
    const TS = await parser();
    const self = harnessSelf(TS, ROOT);
    const dirty = [];
    const weights = weightsStamp({ catalogDir: CATALOG });
    const registry = registryStamp({ root: ROOT, catalogDir: CATALOG });
    if (!isClean(weights)) dirty.push(`weights — ${weights}`);
    if (!isClean(registry)) dirty.push(`registry — ${registry}`);
    for (const task of [...new Set(FRAMEWORKS.flatMap((fw) => matrixOf(fw)))]) {
      const t = tasksStamp({ root: ROOT, catalogDir: CATALOG, taskId: task });
      if (!isClean(t)) dirty.push(`${task} tasks — ${t}`);
    }
    for (const framework of FRAMEWORKS) {
      for (const task of matrixOf(framework)) {
        const hs = harnessStamp({ T: TS, root: ROOT, catalogDir: CATALOG, framework, taskId: task, self });
        if (!isClean(hs)) dirty.push(`${framework}.${task} harness — ${hs}`);
      }
    }
    if (dirty.length) refuse(`refused before spending: ${dirty.length} field(s) would not name a frozen object —\n  ${dirty.slice(0, 12).join('\n  ')}${dirty.length > 12 ? '\n  …' : ''}`);
  }

  const runModels = stub ? [models[0]] : part !== null ? [part] : models;
  const runs = [];
  for (const model of runModels) {
    for (const framework of FRAMEWORKS) {
      for (const c of [...cellsOf[framework], ...heldOf[framework]]) {
        const label = cellLabel(c);
        const n = stub ? 1 : c.seeds[allocation];
        for (let seed = 1; seed <= n; seed += 1) {
          const base = `${c.task}.${framework}.${label}.${c.variant}.s${seed}`;
          const dir = stub ? `stage5-${version}-stub` : `stage5-${version}-${model}`;
          const driver = stub ? ['--driver', c.type === 'Comprehension' ? 'stub-answer' : 'stub-green'] : ['--driver', 'anthropic', '--model', model];
          const keep = stub ? [] : ['--keep-submissions', '--work', join(ROOT, 'traces', 'runs', `stage5-${version}-artifacts`, model, base)];
          runs.push({
            task: c.task, framework, condition: `${label}.${c.variant}`, trial: seed, model: stub ? 'stub' : model,
            out: join(ROOT, 'traces', 'runs', dir, `${base}.json`),
            timeoutMs: 120 * 60000,
            argv: [c.task, framework, ...driver, '--condition', c.condition, ...(c.tau ? ['--tau', String(c.tau)] : []),
              '--variant', c.variant, '--trial', '1', '--seed', String(seed), ...KNOBS_0_9, ...keep],
          });
        }
      }
    }
  }
  return runs;
}

// The version's model set, slice_model first, which 1.1's pilot runs whole: --model
// is refused, as Stage 5 refuses it, and --part names one model of the set.
function versionModels(name) {
  const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
  const slice = panel.models?.slice_model;
  const models = [slice, ...(panel.models?.chosen ?? []).filter((m) => m !== slice)];
  if (!slice || models.length !== 2) refusePlan(`the panel does not name a two-model set with a slice_model — ${name} runs at both`);
  if (args.includes('--model')) refusePlan(`${name} runs the version's model set; --model is not a choice it leaves (--part runs one model of it)`);
  if (args.includes('--seeds')) refusePlan(`${name}'s seeds are the pre-registration's; --seeds is not a choice it leaves`);
  return models;
}

function refusePlan(why) { console.error(why); process.exit(2); }

// 1.1's pilot (tools/lib/pilot-1.1.mjs, audit §328).
function pilot11Plan() {
  const models = versionModels('p1.1');
  const stub = args.includes('--stub');
  const part = flag('--part', null);
  const only = flag('--only', null);
  if (part !== null && !models.includes(part)) refusePlan(`--part names one model of the version's set (${models.join(', ')}), not ${part}`);
  if (part !== null && stub) refusePlan('--part splits the paid runs; the stub sweep runs every cell once at no model');
  if (only !== null && !PARTS.includes(only)) refusePlan(`--only names one part of the pilot (${PARTS.join(', ')}), not ${only}`);
  let runs;
  try { runs = pilotRuns({ root: ROOT, models, stub, only }); } catch (e) { refusePlan(`p1.1: ${e.message}`); }
  return part === null ? runs : runs.filter((r) => r.model === part);
}

// Its smoke (tools/lib/pilot-1.1.mjs, audit §328).
function pilot11SmokePlan() {
  const models = versionModels('p1.1-smoke');
  for (const f of ['--stub', '--part', '--only']) if (args.includes(f)) refusePlan(`p1.1-smoke is 22 paid runs that price the pilot; ${f} is the pilot's`);
  try { return smokeRuns({ root: ROOT, models }); } catch (e) { return refusePlan(`p1.1-smoke: ${e.message}`); }
}

// The candidates' difficulty screen (tools/lib/pilot-1.1.mjs, audit §330).
function pilot11ScreenPlan() {
  const models = versionModels('p1.1-screen');
  for (const f of ['--part', '--only']) if (args.includes(f)) refusePlan(`p1.1-screen is 60 runs read together; ${f} is the pilot's`);
  try { return screenRuns({ root: ROOT, models, stub: args.includes('--stub') }); } catch (e) { return refusePlan(`p1.1-screen: ${e.message}`); }
}

// A rewritten candidate's prototype at one framework (tools/lib/pilot-1.1.mjs, audit §332).
function pilot11PrototypePlan() {
  const models = versionModels('p1.1-proto');
  for (const f of ['--part', '--only']) if (args.includes(f)) refusePlan(`p1.1-proto is ten runs read together; ${f} is the pilot's`);
  try { return prototypeRuns({ root: ROOT, models, task: flag('--task', null), stub: args.includes('--stub') }); } catch (e) { return refusePlan(`p1.1-proto: ${e.message}`); }
}

// 1.1's measurement (tools/lib/effort-1.1.mjs, audit §335).
function effort11Plan() {
  const models = versionModels('e1.1');
  const stub = args.includes('--stub');
  const part = flag('--part', null);
  const only = flag('--only', null);
  if (part !== null && !models.includes(part)) refusePlan(`--part names one model of the version's set (${models.join(', ')}), not ${part}`);
  if (part !== null && stub) refusePlan('--part splits the paid runs; the stub sweep runs every cell once at no model');
  if (only !== null && !EFFORT_PARTS.includes(only)) refusePlan(`--only names one part of the measurement (${EFFORT_PARTS.join(', ')}), not ${only}`);
  let runs;
  try { runs = effortRuns({ root: ROOT, models, stub, only }); } catch (e) { refusePlan(`e1.1: ${e.message}`); }
  return part === null ? runs : runs.filter((r) => r.model === part);
}

// Its smoke (tools/lib/effort-1.1.mjs, audit §335).
function effort11SmokePlan() {
  const models = versionModels('e1.1-smoke');
  for (const f of ['--stub', '--part', '--only']) if (args.includes(f)) refusePlan(`e1.1-smoke is twelve paid runs, one a task no live run has met; ${f} is the measurement's`);
  try { return effortSmokeRuns({ root: ROOT, models }); } catch (e) { return refusePlan(`e1.1-smoke: ${e.message}`); }
}

// The plans the pre-registration's second part withdraws: read and dry-run, never paid for.
const WITHDRAWN = ['p1.1', 'p1.1-proto'];

// The plans whose paid sessions record the instrument they ran (openSession).
const SESSION_FILES = { 'p1.1': 'pilot-1.1.sessions.json', 'p1.1-smoke': 'pilot-1.1-smoke.sessions.json', 'p1.1-screen': 'pilot-1.1-screen.sessions.json', 'e1.1': 'effort-1.1.sessions.json', 'e1.1-smoke': 'effort-1.1-smoke.sessions.json', 'p1.1-proto': `pilot-1.1-proto-${flag('--task', 'none')}.sessions.json` };

// p29's plan (audit §251): the cells §4.2 runs under C3 — Migration L2 / L3 and
// the selected trap row — at react, one run each, at slice_model and at the
// second model.
function c3SmokePlan(name) {
  const models = [sliceModel(name), secondModel(name)];
  const manifestOf = (id) => JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8'));
  const ids = readdirSync(join(ROOT, 'tasks')).filter((id) => existsSync(join(ROOT, 'tasks', id, 'task.json'))).sort();
  const tasks = ids.filter((id) => { const m = manifestOf(id); return m.type === 'Migration' || (m.type === 'Trap' && m.selected === true); });
  const runs = [];
  for (const m of models) {
    for (const task of tasks) {
      runs.push({
        task, framework: 'react', condition: 'c3.v1', trial: 1, model: m,
        out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.react.c3.v1.s1.${m}.json`),
        timeoutMs: 120 * 60000,
        argv: [task, 'react', '--driver', 'anthropic', '--model', m,
          '--condition', 'c3', '--variant', 'v1', '--trial', '1', '--seed', '1', ...KNOBS_0_9],
      });
    }
  }
  return runs;
}

// t-due-dates at react under C2, seed 1, registered values, at the 5.5
// candidate for slice_model: p17 on the task as 0.8 froze it, p18 on the
// repaired one (audit §227). The plan names its model rather than reading the
// panel's, which names 0.9's only when 0.9 freezes it.
function dueDatesAtCandidate(name) {
  const candidate = 'claude-opus-5-5';
  if (args.includes('--model') && model !== candidate) {
    console.error(`${name} runs at the 5.5 candidate, ${candidate}, and --model asked for ${model}`);
    process.exit(2);
  }
  return [{
    task: 't-due-dates', framework: 'react', condition: 'c2', trial: 1, model: candidate,
    out: join(ROOT, 'traces', 'runs', `pilot-${name}`, 't-due-dates.react.c2.s1.json'),
    timeoutMs: 120 * 60000,
    argv: ['t-due-dates', 'react', '--driver', 'anthropic', '--model', candidate,
      '--condition', 'c2', '--trial', '1', '--seed', '1', ...KNOBS_0_8],
  }];
}

// §218's ladder calibration (p10), §223's trap arm (p13) and §223's multi-FW
// smoke (p14), as functions of the directory a run of them writes to, so that a
// re-take is the same plan under a name of its own (audit §228).
function ladderPlan(name, knobs = KNOBS_0_8) {
  const slice = sliceModel(name);
  const seeds = Number(flag('--seeds', '2'));
  const runs = [];
  for (const task of P1_TASKS) {
    for (let seed = 1; seed <= seeds; seed += 1) {
      runs.push({
        task, framework: 'react', condition: 'c2', trial: seed, model: slice,
        out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.react.c2.s${seed}.json`),
        timeoutMs: 120 * 60000,
        argv: [task, 'react', '--driver', 'anthropic', '--model', slice,
          '--condition', 'c2', '--trial', '1', '--seed', String(seed), ...knobs],
      });
    }
  }
  return runs;
}

function trapPlan(name) {
  const slice = sliceModel(name);
  const seeds = Number(flag('--seeds', '2'));
  const tasks = readdirSync(join(ROOT, 'tasks'))
    .filter((id) => existsSync(join(ROOT, 'tasks', id, 'task.json')))
    .filter((id) => { const m = JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8')); return m.type === 'Trap' && m.selected === true; })
    .sort();
  if (!tasks.length) { console.error(`no selected Trap task in the catalogue — ${name} has no trap row to run`); process.exit(2); }
  const runs = [];
  for (let seed = 1; seed <= seeds; seed += 1) {
    for (const task of tasks) {
      runs.push({
        task, framework: 'react', condition: 'c2', trial: seed, model: slice,
        out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.react.c2.s${seed}.json`),
        timeoutMs: 120 * 60000,
        argv: [task, 'react', '--driver', 'anthropic', '--model', slice,
          '--condition', 'c2', '--trial', '1', '--seed', String(seed), ...KNOBS_0_8],
      });
    }
  }
  return runs;
}

function smokePlan(name) {
  const slice = sliceModel(name);
  const runs = [];
  for (const framework of FRAMEWORKS.filter((f) => f !== 'react')) {
    for (const [tasks, cond] of [[SLICE_C2.filter((t) => t !== 't-due-dates'), 'c2'], [SLICE_C0, 'c0']]) {
      for (const task of tasks) {
        runs.push({
          task, framework, condition: cond, trial: 1, model: slice,
          out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.${framework}.${cond}.s1.json`),
          timeoutMs: 120 * 60000,
          argv: [task, framework, '--driver', 'anthropic', '--model', slice,
            '--condition', cond, '--trial', '1', '--seed', '1', ...KNOBS_0_8],
        });
      }
    }
  }
  return runs;
}

// §7.3's saturation arm at §10-1's carve-out, at slice_model: p11 and p12 are
// the same plan on two task sets, so the plan is written once (audit §221).
function saturationPlan(name) {
  const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
  const slice = panel.models?.slice_model;
  if (!slice) { console.error(`the panel names no slice_model — ${name} runs at it and has nothing to run at`); process.exit(2); }
  if (args.includes('--model') && model !== slice) {
    console.error(`${name} runs at the panel's slice_model, ${slice}, and --model asked for ${model}`);
    process.exit(2);
  }
  const tasks = readdirSync(join(ROOT, 'tasks'))
    .filter((id) => existsSync(join(ROOT, 'tasks', id, 'task.json')))
    .filter((id) => { const m = JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8')); return m.type === 'Generation' && m.level === 'L1' && m.selected === true; })
    .sort();
  if (tasks.length === 0) { console.error(`no L1 Generation task in the catalogue — ${name} has no pool to test`); process.exit(2); }
  const carve = Number(flag('--seeds', '20'));
  const floor = Number(flag('--c0-seeds', '5'));
  const REGISTERED = ['--n-sub', '10', '--n-stall', '3', '--n-idle', '30', '--run-limit', '600',
    '--wall-clock-min', '60', '--token-limit', '2000000'];
  const runs = [];
  // Seed-major, so a run the cap stops leaves both tasks and both variants
  // equally short rather than one task complete and the other untouched.
  for (let seed = 1; seed <= carve; seed += 1) {
    for (const task of tasks) {
      for (const variant of ['v1', 'v2']) {
        runs.push({
          task, framework: 'react', condition: `c1.${variant}`, trial: seed, model: slice,
          out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.react.c1.${variant}.s${seed}.json`),
          timeoutMs: 120 * 60000,
          argv: [task, 'react', '--driver', 'anthropic', '--model', slice,
            '--condition', 'c1', '--tau', '32000', '--variant', variant,
            '--trial', '1', '--seed', String(seed), ...REGISTERED],
        });
      }
    }
  }
  for (let seed = 1; seed <= floor; seed += 1) {
    for (const task of tasks) {
      for (const variant of ['v1', 'v2']) {
        runs.push({
          task, framework: 'react', condition: `c0.${variant}`, trial: seed, model: slice,
          out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.react.c0.${variant}.s${seed}.json`),
          timeoutMs: 120 * 60000,
          argv: [task, 'react', '--driver', 'anthropic', '--model', slice,
            '--condition', 'c0', '--variant', variant,
            '--trial', '1', '--seed', String(seed), ...REGISTERED],
        });
      }
    }
  }
  return runs;
}

// §3.5's C-mix check at the pilot framework. The task lists are read from the
// catalogue (every Generation task; every selected Trap task) and the C-mix
// variant from corpus/c-mix.json, so a re-selection or a re-frozen variant
// moves the plan without an edit here. Seed-major across the four arms, so a
// run the cap or the Console limit stops leaves every arm equally short rather
// than one complete and another untouched.
function cmixPlan(name) {
  const slice = sliceModel(name);
  const manifestOf = (id) => JSON.parse(readFileSync(join(ROOT, 'tasks', id, 'task.json'), 'utf8'));
  const ids = readdirSync(join(ROOT, 'tasks')).filter((id) => existsSync(join(ROOT, 'tasks', id, 'task.json'))).sort();
  const gen = ids.filter((id) => manifestOf(id).type === 'Generation');
  const trap = ids.filter((id) => { const m = manifestOf(id); return m.type === 'Trap' && m.selected === true; });
  if (!gen.length) { console.error(`no Generation task in the catalogue — ${name} has no Δ_mix arm to run`); process.exit(2); }
  const frozen = JSON.parse(readFileSync(join(ROOT, 'corpus', 'c-mix.json'), 'utf8')).variant;
  if (!frozen) { console.error(`corpus/c-mix.json freezes no variant — ${name} runs C-mix at the one §3.5 freezes with the set`); process.exit(2); }
  const sBase = Number(flag('--seeds', '10'));
  const sTrap = trap.length ? Math.ceil(60 / trap.length) : 0;
  const arms = [
    { cond: 'cmix', tasks: [...gen, ...trap], variants: [frozen], seeds: sBase, extra: () => ['--condition', 'cmix'] },
    { cond: 'c1', tasks: gen, variants: ['v1', 'v2'], seeds: sBase, extra: (v) => ['--condition', 'c1', '--tau', '8000', '--variant', v] },
    { cond: 'c2', tasks: gen, variants: ['v1', 'v2'], seeds: sBase, extra: (v) => ['--condition', 'c2', '--variant', v] },
    { cond: 'c2', tasks: trap, variants: [frozen], seeds: sTrap, extra: (v) => ['--condition', 'c2', '--variant', v] },
  ];
  const runs = [];
  const top = Math.max(...arms.map((a) => a.seeds));
  for (let seed = 1; seed <= top; seed += 1) {
    for (const a of arms) {
      if (seed > a.seeds) continue;
      for (const task of a.tasks) {
        for (const v of a.variants) {
          runs.push({
            task, framework: 'react', condition: `${a.cond}.${v}`, trial: seed, model: slice,
            out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.react.${a.cond}.${v}.s${seed}.json`),
            timeoutMs: 120 * 60000,
            argv: [task, 'react', '--driver', 'anthropic', '--model', slice, ...a.extra(v),
              '--trial', '1', '--seed', String(seed), ...KNOBS_0_9],
          });
        }
      }
    }
  }
  return runs;
}

// §12's part (b) at its own allocation. Seed-major, then framework, then cell
// and variant: a run the cap or the Console limit stops leaves every framework
// and every cell short by the same seeds, so whatever completed is still a
// balanced slice at fewer seeds rather than four frameworks and a fragment.
function slicePlan(name, { cells: only = null, keepArtifacts = false } = {}) {
  const slice = sliceModel(name);
  if (args.includes('--seeds')) {
    console.error(`${name} is §12's part (b), which runs at the floor seed allocation (s_base 5); --seeds is not a choice the clause leaves`);
    process.exit(2);
  }
  const S_BASE_FLOOR = 5;
  const PARA = ['v1', 'v2']; // n_para 2 (§6.4)
  for (const task of [...SLICE_C2, ...SLICE_C0]) {
    for (const v of PARA) {
      if (!existsSync(join(ROOT, 'tasks', task, 'variants', `${v}.md`))) {
        console.error(`${task} publishes no ${v}, and the slice runs every cell at n_para = ${PARA.length}`);
        process.exit(2);
      }
    }
  }
  const cells = only ?? [...SLICE_C2.map((t) => [t, 'c2']), ...SLICE_C0.map((t) => [t, 'c0'])];
  const runs = [];
  for (let seed = 1; seed <= S_BASE_FLOOR; seed += 1) {
    for (const framework of FRAMEWORKS) {
      for (const [task, cond] of cells) {
        for (const v of PARA) {
          const base = `${task}.${framework}.${cond}.${v}.s${seed}`;
          // Each run's submitted trees land under a directory named for its
          // trace, so the D read-out finds a run's artifact from the trace
          // alone (tools/measure-d.mjs).
          const keep = keepArtifacts
            ? ['--keep-submissions', '--work', join(ROOT, 'traces', 'runs', `pilot-${name}-artifacts`, base)]
            : [];
          runs.push({
            task, framework, condition: `${cond}.${v}`, trial: seed, model: slice,
            out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${base}.json`),
            timeoutMs: 120 * 60000,
            argv: [task, framework, '--driver', 'anthropic', '--model', slice,
              '--condition', cond, '--variant', v, '--trial', '1', '--seed', String(seed), ...KNOBS_0_9, ...keep],
          });
        }
      }
    }
  }
  return runs;
}

function plan(name, tasks) {
  const runs = [];
  for (const task of tasks) {
    for (const cond of [['c1', ['--condition', 'c1', '--tau', '8000']], ['pull', ['--condition', 'pull']]]) {
      for (const trial of [1, 2]) {
        runs.push({
          task, framework: 'react', condition: cond[0], trial,
          out: join(ROOT, 'traces', 'runs', `pilot-${name}`, `${task}.${cond[0]}.t${trial}.json`),
          argv: [task, 'react', '--driver', 'anthropic', '--model', model,
            ...cond[1], '--trial', String(trial), '--seed', String(trial)],
        });
      }
    }
  }
  return runs;
}

if (!PLANS[planName]) {
  console.error(`usage: node tools/pilot.mjs --plan ${Object.keys(PLANS).join('|')} [--dry] [--model <id>]`);
  process.exit(2);
}
const runs = await PLANS[planName]();

// A plan that fixes its own model says so on every run; the banner reports
// that model and not the flag's default, which the plan never used.
const planModels = [...new Set(runs.map((r) => r.model ?? model))];
console.log(`pilot ${planName}: ${runs.length} run(s), model ${planModels.join(', ')}${dry ? ' (dry — nothing executes)' : ''}`);
const partsOf = [...new Set(runs.map((r) => r.part).filter(Boolean))];
for (const p of partsOf) console.log(`  part ${p}: ${runs.filter((r) => r.part === p).length} run(s)`);
if (args.includes('--departure') && (!SESSION_FILES[planName] || args.includes('--stub'))) {
  refusePlan(`--departure is recorded by a paid session of ${Object.keys(SESSION_FILES).join(' or ')}`);
}
if (dry) {
  for (const r of runs) console.log(`  ${r.task} ${r.framework} ${r.condition} trial ${r.trial}${r.model ? ` ${r.model}` : ''}${existsSync(r.out) ? '  [already done — would skip]' : ''}`);
  process.exit(0);
}

if (WITHDRAWN.includes(planName) && !args.includes('--stub')) refusePlan(`${planName} is withdrawn by the second part of 1.1's pre-registration (audit §335): what 1.1 runs is --plan e1.1`);

// A PAID SESSION OF 1.1 RECORDS THE INSTRUMENT IT RAN (audit §328). No component of 1.1 is
// a frozen object of the catalogue, so its traces stamp "unfrozen" and only the commits say what
// ran: the session starts from clean trees, this repository's and the private one's,
// and records both commits; commits other than the last session's are a departure.
if (SESSION_FILES[planName] && !args.includes('--stub')) {
  const withheldRoot = process.env.AOI_WITHHELD_ROOT;
  if (!withheldRoot) refusePlan(`${planName} reads the withheld members (AOI_WITHHELD_ROOT names the private repository), and a session records its commit`);
  const stopped = stoppedOutside(runs);
  if (stopped.length) refusePlan(`${planName} does not start: ${stopped.length} run(s) were stopped from outside before a green verdict, and whether each stays or is set aside and run again is the user's to decide (§2.2, audit §261, §328) — ${stopped.map((r) => r.out).join(', ')}`);
  let state;
  try { state = instrumentState({ root: ROOT, withheldRoot }); } catch (e) { refusePlan(`${planName}: ${e.message}`); }
  const s = openSession({ file: join(ROOT, 'traces', 'runs', SESSION_FILES[planName]), plan: planName, argv: args, state, departure: flag('--departure', null) });
  if (!s.ok) refusePlan(`${planName} does not start: ${s.why}`);
  console.log(`session ${s.sessions} of ${planName}: ${state.commit.slice(0, 12)}, private ${state.withheld_commit.slice(0, 12)}`);
}

const ledgerPath = process.env.AOI_LEDGER_PATH || join(ROOT, 'tools', 'run-ledger.json');
const ledgerAt = () => (existsSync(ledgerPath) ? JSON.parse(readFileSync(ledgerPath, 'utf8')) : { runs: [], spent_usd: 0 });
const startCount = ledgerAt().runs.length;
const t0 = Date.now();
const results = [];

for (const [i, r] of runs.entries()) {
  const label = `${r.task} ${r.framework} ${r.condition} t${r.trial}${r.model ? ` ${r.model}` : ''}`;
  if (existsSync(r.out)) {
    console.log(`[${i + 1}/${runs.length}] ${label} — already done, skipped`);
    results.push({ ...r, skipped: true });
    continue;
  }
  mkdirSync(dirname(r.out), { recursive: true });
  const started = Date.now();
  // A stage of a continuous-change series knows its argv only once the stage before it
  // has run (tools/lib/series.mjs): argvAt() reads it then.
  let argv;
  try { argv = r.argvAt ? r.argvAt() : r.argv; } catch (e) {
    console.log(`[${i + 1}/${runs.length}] ${label} — NOT STARTED: ${e.message}`);
    results.push({ ...r, refused: true, why: e.message });
    continue;
  }
  const p = spawnSync(process.execPath, [join(ROOT, 'tools', 'harness.mjs'), ...argv, '--out', r.out],
    { encoding: 'utf8', timeout: r.timeoutMs ?? 1800000 });
  const mins = ((Date.now() - started) / 60000).toFixed(1);
  const summary = (p.stdout ?? '').split(LF).filter((l) => /run\.end|spend:|ABORTED/.test(l)).map((l) => l.trim()).join('  |  ');
  if (p.status === 3) {
    // The valve refused. Asking again cannot help; stop and say why.
    console.log(`[${i + 1}/${runs.length}] ${label} — REFUSED, pilot stops:`);
    console.log((p.stderr ?? '').trim().split(LF)[0]);
    break;
  }
  // A RUN THE OS KILLED IS NOT A RUN THAT EXECUTED. spawnSync returns a null
  // status when the child dies on a signal, and such a run reaches neither the
  // run-end checkpoint, nor the ledger write, nor the trace — so any money it
  // spent before dying is unrecorded. That is §166's hole reached by a path a
  // driver throw cannot cover: a throw becomes an abort and still writes the
  // ledger; a signal catches nothing. p4 hit it twice, at 143.2 and 82.2
  // minutes against the 30-minute timeout below, and the summary still
  // reported both as executed. They are named as killed now, and counted apart.
  //
  // A NULL STATUS WITH A TRACE WRITTEN IS NOT A KILL (audit §259). The timeout
  // is wall clock, and a PC that sleeps or hibernates mid-run stops the child but
  // not the clock: s5's t-note-list.solid.c1-8000.v1.s4 finished at 18:19:23 on
  // 2026-12-05, trace, checkpoint trees and ledger entry all written, the PC
  // hibernated as it ended, and on resume the 120-minute timeout fired on a run
  // already over — reported here as "KILLED … no trace, no ledger entry", both
  // false. The trace is the test, as it is for a refusal below: a run that wrote
  // its trace executed, and the timeout is reported beside it.
  const timedOutAfterTrace = p.status === null && existsSync(r.out);
  const killed = p.status === null && !timedOutAfterTrace;
  // A RUN THE HARNESS REFUSED IS NOT A RUN THAT EXECUTED, AND THE REASON IS
  // NOT THIS FILE'S TO SWALLOW. The harness fails closed on anything it
  // cannot run — a missing task spec, an unreadable catalogue — and exits
  // non-zero having written nothing. p7 hit that on every one of eight runs
  // and this summary said "8 executed, 0.00h wall clock" with no reason
  // shown, because only the valve's own exit 3 was being read and the
  // harness's stderr went nowhere. A run that exits non-zero having WRITTEN
  // a trace is different: it executed and ended badly, which the trace
  // records. The test is therefore the trace and not the exit code alone.
  const wroteTrace = existsSync(r.out);
  const refused = !killed && p.status !== 0 && !wroteTrace;
  const why = (p.stderr ?? '').trim().split(LF).filter(Boolean)[0] ?? 'no reason on stderr';
  results.push({ ...r, status: p.status, minutes: Number(mins), killed, timedOutAfterTrace, refused, why: refused ? why : null, error: p.error?.message ?? null });
  console.log(`[${i + 1}/${runs.length}] ${label} — ${killed
    ? `KILLED after ${mins}m — no trace, no ledger entry; any spend before the kill is unrecorded${p.error ? ` (${p.error.message})` : ''}`
    : timedOutAfterTrace
      ? `TIMED OUT after ${mins}m of wall clock with its trace already written (a sleep or hibernation stops the run, not the clock) — the run executed; its trace and ledger entry are the record`
      : refused
        ? `REFUSED (exit ${p.status}, nothing written): ${why}`
        : `exit ${p.status} in ${mins}m`}  ${summary}`);
  // A STOP FROM OUTSIDE THE RUN STOPS THE PILOT (carry-forward 12, aoi-trace/0.8).
  // An expired key, an exhausted budget or a host that cannot reach the provider
  // fails every run after it in seconds: 0.9's sonnet half wrote eleven such
  // traces before anyone saw them. The first one ends the plan, and the runs not
  // reached stay unrun and are re-run once the cause is cleared.
  if (wroteTrace) {
    let end = null;
    try { end = JSON.parse(readFileSync(r.out, 'utf8')).events?.at(-1) ?? null; } catch { /* an unreadable trace is the harness's to refuse */ }
    if (end?.stop_reason === 'external') {
      console.log(`[${i + 1}/${runs.length}] stopped from outside (${end.stopped_by}) — pilot stops; clear the cause, decide whether this run stays (§2.2) or is set aside and run again, and run the plan again, which skips what is done`);
      break;
    }
  }
}

// ---- what the plan measured -------------------------------------------------------
const ledger = ledgerAt();
const mine = ledger.runs.slice(startCount);
const killedRuns = results.filter((r) => r.killed);
const refusedRuns = results.filter((r) => r.refused);
const executed = results.filter((r) => !r.skipped && !r.killed && !r.refused);
const skippedRuns = results.filter((r) => r.skipped);
console.log(`${LF}pilot ${planName}: ${executed.length} executed, ${skippedRuns.length} skipped, ` +
  `${refusedRuns.length} refused, ${killedRuns.length} killed, ${((Date.now() - t0) / 3600000).toFixed(2)}h wall clock`);
// EVERY RUN REFUSED IS A PLAN THAT CANNOT RUN, NOT A PILOT THAT RETURNED
// NOTHING. Saying so once, with the distinct reasons, is what p7 needed.
if (refusedRuns.length && !executed.length) {
  console.log(`  NOTHING RAN. Every run of this plan was refused before it started, so there is no result and no spend.`);
}
for (const w of [...new Set(refusedRuns.map((r) => r.why))]) {
  console.log(`  REFUSED (${refusedRuns.filter((r) => r.why === w).length} run(s)) — ${w}`);
}
for (const k of killedRuns) {
  console.log(`  KILLED — ${k.task} ${k.framework} ${k.condition} t${k.trial} after ${k.minutes}m: `
    + 'no trace was written and no ledger entry exists, so re-running retries it and any spend before the kill is unrecorded');
}
for (const k of results.filter((r) => r.timedOutAfterTrace)) {
  console.log(`  TIMED OUT AFTER ITS TRACE — ${k.task} ${k.framework} ${k.condition} t${k.trial} after ${k.minutes}m of wall clock: `
    + 'the run executed and is counted as executed; its trace and ledger entry are the record');
}
if (mine.length) {
  const cost = mine.reduce((n, e) => n + (e.cost_usd ?? 0), 0);
  const green = mine.filter((e) => e.status === 'green').length;
  const calls = mine.map((e) => e.calls).sort((a, b) => a - b);
  const mid = (xs) => (xs.length ? xs[Math.floor(xs.length / 2)] : 0);
  console.log(`  ${mine.length} paid run(s): ${green} green, $${cost.toFixed(4)} this pilot, $${ledger.spent_usd} of $${ledger.cap_usd} on the ledger`);
  console.log(`  API calls per run: min ${calls[0]} / median ${mid(calls)} / max ${calls.at(-1)}`);
  const dirs = [...new Set(runs.map((r) => dirname(r.out).slice(ROOT.length + 1)))];
  console.log(`${LF}The per-run detail is in the ledger and in ${dirs.join(', ')}; the`);
  console.log('calibration read-out (invocations, submissions, hints, per §2.3) comes from the traces.');
}
