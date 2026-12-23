#!/usr/bin/env node
// The candidates' first-submission green rates: the difficulty screen's verdict and
// the pilot's adoption verdict (the pre-registration, audit §298; the screen, §330).
//
//   node tools/measure-candidates.mjs --screen   the screen's 60 runs (pilot plan p1.1-screen)
//   node tools/measure-candidates.mjs --pilot    the pilot's candidates part and its arm (p1.1)
//   node tools/measure-candidates.mjs --prototype <id>   a prototype's ten runs (p1.1-proto)
//
// WITHDRAWN (audit §335): the second part of the pre-registration withdraws the pilot, its
// adoption criteria and the prototypes' runs, none of which was made. The screen was (audit
// §331), and --screen still reads it. What 1.1 compares is tools/measure-effort.mjs's.
//
// A run is green at its first submission where the first artifact builds and passes
// every core assertion — §5.2-P's pass@1, read by the scorer's own rule
// (tools/score/axes/p.mjs); a run that never submitted is not. The rate pools the five
// frameworks, both models and both public wordings.
//
// THE SCREEN, fixed before its runs: a candidate with 19 or 20 of its 20 runs green at
// the first submission is too easy for the registered 0.3 to 0.8 and is written again
// before the pilot; any other goes to the pilot as it is. A rate of 0.8 meets that rule
// with probability 0.07 and one of 0.95 with probability 0.74. The screen admits nothing:
// the pilot's criteria do.
//
// THE PILOT: a candidate is admitted where the rate over its 100 runs lies between 0.3
// and 0.8 inclusive; the arm where the median number of stages its 60 series survive is
// above the first stage and below the last. The candidates' other condition, that they
// stand as tasks, is tools/check-candidate.mjs's.
//
// A PROTOTYPE, fixed before its runs (audit §333): of the ten, 3 to 8 green at the first
// submission and the other four editions are made; 9 or 10 and it is too easy, 0 to 2 and
// it is too hard, and it is written again. A rate of 0.5 goes on with probability 0.93,
// 0.8 with 0.62, 0.9 with 0.26 and 0.95 with 0.09. It admits nothing either.
//
// NO DIFFERENCE BETWEEN FRAMEWORKS ENTERS either verdict, and none is printed. What is
// printed beside the pooled rate is what failed: the core assertions the first
// submissions missed, which say where a task is hard.
//
// Exit 0 with a verdict for every candidate, 1 where the runs are not all there.
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { loadRuns } from './score/lib/runs.mjs';
import { pass1 } from './score/axes/p.mjs';
import { pilotTasks, screenRuns, pilotRuns, prototypeRuns } from './lib/pilot-1.1.mjs';
import { stagesSurvived } from './lib/series.mjs';
import { guardArgs } from './lib/cli.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const SCREEN = { runs: 20, too_easy_from: 19 };
export const ADOPTION = { runs: 100, from: 0.3, to: 0.8 };
export const ARM = { series: 60 };
export const PROTOTYPE = { runs: 10, from: 3, to: 8 };

export function prototypeVerdict({ runs, green }) {
  if (runs !== PROTOTYPE.runs) return 'incomplete';
  return green > PROTOTYPE.to ? 'too easy' : green < PROTOTYPE.from ? 'too hard' : 'the other four editions are made';
}

/** The pooled first-submission count of one task's runs, and the core assertions the first submissions missed. */
export function firstPass(runs) {
  const missed = new Map();
  let green = 0;
  let unsubmitted = 0;
  let unbuilt = 0;
  for (const r of runs) {
    if (pass1(r)) { green++; continue; }
    if (!r.first) { unsubmitted++; continue; }
    if (r.first.build_ok === false) { unbuilt++; continue; }
    for (const a of r.first.accept?.core ?? []) if (!a.passed) missed.set(a.test_id, (missed.get(a.test_id) ?? 0) + 1);
  }
  return { runs: runs.length, green, unsubmitted, unbuilt, green_at_end: runs.filter((r) => r.green).length, missed: [...missed].sort((a, b) => b[1] - a[1]) };
}

export function screenVerdict({ runs, green }) {
  if (runs !== SCREEN.runs) return 'incomplete';
  return green >= SCREEN.too_easy_from ? 'too easy' : 'to the pilot';
}

export function adoptionVerdict({ runs, green }) {
  if (runs !== ADOPTION.runs) return 'incomplete';
  const rate = green / runs;
  return rate >= ADOPTION.from && rate <= ADOPTION.to ? 'admitted' : rate > ADOPTION.to ? 'not admitted: above 0.8' : 'not admitted: below 0.3';
}

/** The arm's verdict on the stages each series survived. */
export function armVerdict(survived, stages) {
  if (survived.length !== ARM.series) return { verdict: 'incomplete', median: null };
  const s = [...survived].sort((a, b) => a - b);
  const median = (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  return { verdict: median > 1 && median < stages ? 'admitted' : 'not admitted', median };
}

async function main() {
  guardArgs(import.meta.url, { string: ['--prototype'], boolean: ['--screen', '--pilot'] });
  const screen = process.argv.includes('--screen');
  const prototype = process.argv.includes('--prototype') ? process.argv[process.argv.indexOf('--prototype') + 1] : null;
  if ([screen, process.argv.includes('--pilot'), prototype !== null].filter(Boolean).length !== 1) { console.error('name one of --screen, --pilot and --prototype <id>'); process.exit(2); }
  const models = (() => { const p = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8')).models; return [p.slice_model, ...p.chosen.filter((m) => m !== p.slice_model)]; })();
  const planned = prototype ? prototypeRuns({ root: ROOT, models, task: prototype }) : screen ? screenRuns({ root: ROOT, models }) : pilotRuns({ root: ROOT, models, only: 'candidates' });
  const files = new Set(planned.map((r) => r.out));
  const loaded = [...new Set(planned.map((r) => dirname(r.out)))].filter(existsSync).flatMap((dir) => loadRuns({ root: ROOT, dir }).filter((r) => files.has(join(dir, r.file))));
  let whole = true;
  for (const task of prototype ? [prototype] : pilotTasks(ROOT).candidates) {
    const f = firstPass(loaded.filter((r) => r.task === task));
    const v = prototype ? prototypeVerdict(f) : screen ? screenVerdict(f) : adoptionVerdict(f);
    if (v === 'incomplete') whole = false;
    console.log(`${task}: ${f.green} of ${f.runs} green at the first submission — ${v}  (green at the end ${f.green_at_end}, never submitted ${f.unsubmitted}, first did not build ${f.unbuilt})`);
    for (const [name, n] of f.missed) console.log(`    missed at the first submission by ${n}: ${name}`);
  }
  if (!screen && !prototype) {
    const arm = pilotRuns({ root: ROOT, models, only: 'arm' }).filter((r) => existsSync(r.out));
    const survived = stagesSurvived(arm.map((r) => JSON.parse(readFileSync(r.out, 'utf8'))));
    const stages = pilotTasks(ROOT).series.stages;
    const a = armVerdict(survived.filter((s) => s.run === stages).map((s) => s.survived), stages);
    if (a.verdict === 'incomplete') whole = false;
    console.log(`the arm: ${survived.length} series, median stages survived ${a.median ?? '—'} of ${stages} — ${a.verdict}`);
  }
  process.exit(whole ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
