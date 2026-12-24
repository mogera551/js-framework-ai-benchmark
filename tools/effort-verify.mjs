#!/usr/bin/env node
// Work out AOI 1.1's result again from its published traces, and compare it with the
// record (audit §339).
//
//   node verify-effort.mjs [<set dir>]        (inside a publication set, as it is shipped)
//   node tools/effort-verify.mjs [<dir>]      (here, over traces/runs)
//
// tools/build-bundle.mjs copies this file into 1.1's set as verify-effort.mjs, so it
// imports nothing but Node's own modules: a reader runs it with Node 18 or later. It
// shares no code with tools/measure-effort.mjs, which made the record. It reads the 1,000
// traces, corpus/effort-1.1.json and corpus/effort-1.1-runs.csv, and does this:
//
//   1. The effort of each run: the output tokens of its model.call events, less those of
//      a call whose write_files the harness refused. It is the CSV's effort_tokens. And
//      the tokens of the closing message among them, written after the submission that
//      passed: the CSV's closing_tokens.
//   2. The main test over the fifteen new tasks: each framework's index, F, p by 20,000
//      relabellings from the registered seed, and the ten pairs with Holm's p.
//   3. The same without the runs that failed a shipped test under the harness that did
//      not say why (the departure).
//   4. The growth of effort over stages 2 to 5 of the continuous-change arm.
//   5. The main test and the one without the departure's runs again, without the closing
//      message, against corpus/effort-1.1-beside.json. The registered words end the effort
//      at the submission that passed, and the registered program does not.
//
// It prints each beside the record's and ends with status 1 where one differs.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRAMEWORKS = ['angular', 'react', 'solid', 'svelte', 'vue'];
const DRAWS = 20000;
const SEED = 334;
/** The harness that did not say why a shipped test failed, as a trace names it. */
const FIRST_HARNESS = 'self@1a3b0e0586aca89e';

const sum = (x) => x.reduce((a, b) => a + b, 0);
const avg = (x) => sum(x) / x.length;
const pct = (d) => Math.round(1000 * (Math.exp(d) - 1)) / 10;

/** One run read off its trace. */
export function readRun(trace) {
  const run = trace.run; const events = trace.events;
  let effort = 0; let closing = 0; let last = null; let wrote = false; let blind = false; let passed = false;
  for (const e of events) {
    if (e.type === 'model.call') { last = e.output_tokens; effort += last; if (passed) closing += last; }
    else if (e.type === 'agent.rejected' && e.tool === 'write_files' && last !== null) { effort -= last; last = null; }
    else if (e.type === 'exec.accept' && e.core.length && e.core.every((c) => c.passed)) passed = true;
    else if (e.type === 'gen.edit') wrote = true;
    else if (e.type === 'exec.test' && wrote && (e.failed.length || !e.passed.length)) blind = true;
  }
  return { task: run.task.id, framework: run.framework.name, model: run.model.name, wording: run.prompt_variant, seed: run.seed, stage: run.series?.stage ?? null, green: events.at(-1).status === 'green', effort, closing, blind: blind && String(run.components.harness).includes(FIRST_HARNESS) };
}

/** Rows × frameworks: each task's mean log effort over models, wordings and seeds in turn. */
export function table(runs, tasks) {
  const mean = (xs, keys) => (keys.length ? avg([...new Set(xs.map((r) => r[keys[0]]))].map((v) => mean(xs.filter((r) => r[keys[0]] === v), keys.slice(1)))) : avg(xs.map((r) => Math.log(r.effort))));
  return tasks.map((t) => FRAMEWORKS.map((f) => mean(runs.filter((r) => r.task === t && r.framework === f), ['model', 'wording'])));
}

function parts(rows) {
  const k = rows[0].length; const all = avg(rows.flat()); const columns = rows[0].map((_, j) => avg(rows.map((r) => r[j])));
  const between = rows.length * sum(columns.map((c) => (c - all) ** 2)); const total = sum(rows.map((r) => { const m = avg(r); return sum(r.map((x) => (x - m) ** 2)); }));
  return { effects: columns.map((c) => c - all), f: between / (k - 1) / ((total - between) / ((k - 1) * (rows.length - 1))) };
}

/** Student's t, both tails, by Simpson's rule on the density. */
export function tTails(t, df) {
  const c = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI); const n = 4000; const h = Math.abs(t) / n;
  const f = (x) => c * (1 + (x * x) / df) ** (-(df + 1) / 2); let s = f(0) + f(Math.abs(t));
  for (let i = 1; i < n; i++) s += f(i * h) * (i % 2 ? 4 : 2);
  return Math.max(0, 1 - (2 * s * h) / 3);
}
function logGamma(x) { let s = 0; let z = x; while (z < 20) { s -= Math.log(z); z += 1; } return s + (z - 0.5) * Math.log(z) - z + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * z) - 1 / (360 * z ** 3); }

/** The registered stream: mulberry32, a row's labels shuffled from its last to its first. */
function relabelled(rows) {
  let a = SEED; const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const own = parts(rows).f; let count = 1;
  for (let d = 1; d < DRAWS; d++) {
    const mixed = rows.map((r) => { const x = r.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); const y = x[i]; x[i] = x[j]; x[j] = y; } return x; });
    if (parts(mixed).f >= own - 1e-12) count += 1;
  }
  return count / DRAWS;
}

/** Index, F, p and the pairs of one table. */
export function read(rows) {
  const { effects, f } = parts(rows); const pairs = [];
  for (let i = 0; i < FRAMEWORKS.length; i++) for (let j = i + 1; j < FRAMEWORKS.length; j++) {
    const d = rows.map((r) => r[i] - r[j]); const m = avg(d); const se = Math.sqrt(sum(d.map((x) => (x - m) ** 2)) / (d.length - 1) / d.length);
    pairs.push({ pair: `${FRAMEWORKS[i]} and ${FRAMEWORKS[j]}`, difference: pct(m), p: tTails(m / se, d.length - 1) });
  }
  let floor = 0; [...pairs].sort((a, b) => a.p - b.p).forEach((x, i) => { floor = Math.max(floor, Math.min(1, x.p * (pairs.length - i))); x.holm = floor; });
  return { index: effects.map(pct), f, p: relabelled(rows), pairs };
}

/** The traces of `dir` against its record and its list of runs, or against those given. */
export function verifyEffort(dir, say = () => {}, given = {}) {
  const at = (p) => join(dir, ...p.split('/')); const problems = []; let compared = 0;
  const same = (name, got, want, tolerance = 0) => { compared += 1; const ok = typeof got === 'number' ? Math.abs(got - want) <= tolerance + 1e-9 : JSON.stringify(got) === JSON.stringify(want); if (!ok) problems.push(`${name}: the traces give ${JSON.stringify(got)}, the record says ${JSON.stringify(want)}`); return ok; };
  const record = given.record ?? JSON.parse(readFileSync(at('corpus/effort-1.1.json'), 'utf8')); const runs = [];
  const [head, ...lines] = (given.csv ?? readFileSync(at('corpus/effort-1.1-runs.csv'), 'utf8')).trim().split(/\r?\n/).map((l) => l.split(',')); const col = (n) => head.indexOf(n); const listed = new Map(lines.map((l) => [l[col('trace')], l]));
  for (const d of record.dirs) {
    const tdir = `traces/runs/${d}`; if (!existsSync(at(tdir))) { problems.push(`${tdir} is not there`); continue; }
    for (const f of readdirSync(at(tdir)).filter((x) => x.endsWith('.json')).sort()) {
      const r = readRun(JSON.parse(readFileSync(at(`${tdir}/${f}`), 'utf8'))); runs.push(r); const row = listed.get(`${tdir}/${f}`);
      if (!row) problems.push(`${tdir}/${f} is not in the CSV`); else { same(`${tdir}/${f}: effort`, r.effort, Number(row[col('effort_tokens')])); same(`${tdir}/${f}: the closing message`, r.closing, Number(row[col('closing_tokens')])); }
    }
  }
  same('traces', runs.length, lines.length);
  if (problems.length) return { ok: false, problems, compared };
  const tasks = record.tasks_tested; const green = runs.filter((r) => r.green);
  const against = (name, got, want) => {
    same(`${name}: indices`, got.index, FRAMEWORKS.map((f) => want.index[f].percent)); same(`${name}: F`, got.f, want.f, 0.005); same(`${name}: p`, got.p, want.p, 0.00005);
    for (const x of got.pairs) { const w = want.pairs.find((y) => y.pair.join(' and ') === x.pair); same(`${name}: ${x.pair}`, x.difference, w.difference_percent); same(`${name}: ${x.pair}, Holm's p`, x.holm, w.p_holm, 0.0001); }
    say(`${name}: ${FRAMEWORKS.map((f, i) => `${f} ${got.index[i] > 0 ? '+' : ''}${got.index[i]}%`).join('  ')}\n  F ${got.f.toFixed(2)}, p ${got.p.toFixed(4)}; pairs at Holm's p <= 0.05: ${got.pairs.filter((x) => x.holm <= 0.05).map((x) => x.pair).join(', ') || 'none'}`);
  };
  against('the main test', read(table(green, tasks)), record.main);
  const rest = green.filter((r) => !r.blind); same('runs the departure leaves out', green.length - rest.length, record.departure_337.runs_left_out);
  against('without the runs of the departure', read(table(rest, tasks)), record.departure_337.without_them);
  const beside = JSON.parse(readFileSync(at('corpus/effort-1.1-beside.json'), 'utf8')).after_the_fact.closing_message; const toGreen = (xs) => xs.map((r) => ({ ...r, effort: r.effort - r.closing }));
  against('without the closing message', read(table(toGreen(green), tasks)), beside.to_green);
  against('without the closing message and the runs of the departure', read(table(toGreen(rest), tasks)), beside.to_green_without_the_departures_runs);
  // A block is a model, a wording and a seed; a series' slope is least squares over stages 2 to 5.
  const arm = runs.filter((r) => r.stage > 1); const blocks = [...new Set(arm.map((r) => `${r.model}|${r.wording}|${r.seed}`))];
  const slope = (b, f) => sum([2, 3, 4, 5].map((k) => (k - 3.5) * Math.log(arm.find((r) => r.framework === f && r.stage === k && `${r.model}|${r.wording}|${r.seed}` === b).effort))) / 5;
  const growth = blocks.map((b) => FRAMEWORKS.map((f) => slope(b, f))); const g = { ...parts(growth), p: relabelled(growth) }; const want = record.continuous_change_arm.growth;
  same('the arm: growth a stage', g.effects.map(pct), FRAMEWORKS.map((f) => want.percent_a_stage[f].percent)); same('the arm: F', g.f, want.f, 0.005); same('the arm: p', g.p, want.p, 0.00005);
  say(`the arm, growth a stage: ${FRAMEWORKS.map((f, i) => `${f} ${pct(g.effects[i]) > 0 ? '+' : ''}${pct(g.effects[i])}%`).join('  ')}\n  F ${g.f.toFixed(2)}, p ${g.p.toFixed(4)}`);
  return { ok: problems.length === 0, problems, compared, runs: runs.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h') || args.length > 1 || args[0]?.startsWith('-')) { console.log('usage: node verify-effort.mjs [<set dir>]'); process.exit(args.includes('--help') || args.includes('-h') ? 0 : 2); }
  const here = join(fileURLToPath(import.meta.url), '..'); const dir = args[0] ? resolve(args[0]) : existsSync(join(here, 'corpus', 'effort-1.1.json')) ? here : join(here, '..');
  const r = verifyEffort(dir, (m) => console.log(m));
  if (!r.ok) { console.error(`\n${r.problems.length} difference(s):\n  ${r.problems.slice(0, 20).join('\n  ')}`); process.exit(1); }
  console.log(`\nre-derived from ${r.runs} traces: ${r.compared} values compared with the record, all the same`);
}
