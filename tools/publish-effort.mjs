#!/usr/bin/env node
// Write what 1.1 publishes of its effort comparison, off the records and the traces
// (audit §339).
//
//   node tools/publish-effort.mjs            write the four files below
//   node tools/publish-effort.mjs --check    compare them, and write nothing
//
//   corpus/effort-1.1-runs.csv    a line a run: what it was, what it wrote, what it cost.
//                                 API time and dollars are the ledger's, which is not
//                                 published; the rest is in the traces.
//   corpus/effort-1.1-set.json    the commits the runs were made at, each session of them,
//                                 and the digest of the 1,000 traces, which
//                                 tools/build-bundle.mjs holds the published ones to
//   docs/AOI-1.1-registration.md  the pre-registration as the commit that put it in force
//                                 has it, both parts and the reading, and the departure
//   docs/AOI-1.1-publication.md   its tables, between the marks "generated:<name>"; the
//                                 text around them is written by hand
//
// The first two are read off traces/runs, which is not committed. Where it is not there,
// --check compares the other two alone and says so.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { loadRuns } from './score/lib/runs.mjs';
import { guardArgs } from './lib/cli.mjs';
import { EFFORT_TASKS, measurementDirs } from './lib/effort-1.1.mjs';
import { FRAMEWORKS, effortOf } from './measure-effort.mjs';
import { closingTokens } from './measure-effort-beside.mjs';
import { traceSetDigest } from './bundle-verify.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const read = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(read(p));
const posix = (p) => p.split('\\').join('/');

export const RUNS = 'corpus/effort-1.1-runs.csv';
export const SET = 'corpus/effort-1.1-set.json';
export const REGISTRATION = 'docs/AOI-1.1-registration.md';
export const PAGE = 'docs/AOI-1.1-publication.md';
const SESSIONS = 'traces/runs/effort-1.1.sessions.json';
/** The commit that put the second part in force, before any run it reads. */
const IN_FORCE = '57193b3c';
const DRAFT = 'docs/AOI-spec-1.1-draft.md';

const NAME = { angular: 'Angular', react: 'React', solid: 'Solid', svelte: 'Svelte', vue: 'Vue' };
const MODEL = { 'claude-opus-5-5': 'Opus', 'claude-sonnet-5-5': 'Sonnet' };
const signed = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toFixed(1)}%`;
const range = ([a, b]) => `${signed(a)} to ${signed(b)}`;
const pValue = (p) => (p <= 0.0001 ? '0.0001' : p < 0.001 ? p.toFixed(4) : p.toFixed(3));
const row = (cells) => `| ${cells.join(' | ')} |`;
const tableOf = (head, rows, left = 1) => [row(head), row(head.map((_, i) => (i < left ? '---' : '---:'))), ...rows.map(row)].join('\n');

// ---- the runs ---------------------------------------------------------------------------

const COLUMNS = ['trace', 'part', 'task', 'type', 'level', 'stage', 'framework', 'model', 'wording', 'seed', 'green', 'effort_tokens', 'closing_tokens', 'output_tokens', 'written_tokens', 'calls', 'submissions', 'hints', 'refused_write_calls', 'failed_a_test_unsaid_why', 'api_ms', 'cost_usd'];

export function runLines() {
  const ledger = new Map(json('tools/run-ledger.json').runs.filter((e) => e.trace).map((e) => [posix(e.trace), e]));
  const digests = [];
  const rows = measurementDirs(ROOT).flatMap((dir) => loadRuns({ root: ROOT, dir }).map((r) => {
    const trace = posix(relative(ROOT, r.path)); const e = ledger.get(trace); const x = effortOf(r, e);
    if (!e) throw new Error(`${trace} has no ledger entry`);
    digests.push(`${dir}/${r.file} ${sha256(readFileSync(r.path))}`);
    const part = r.series ? 'arm' : EFFORT_TASKS.includes(r.task) ? 'new' : 'first';
    return [trace, part, r.task, r.type, r.level, r.series?.stage ?? '', r.framework, r.model.name, r.variant, r.seed, r.green ? 1 : 0, x.output, closingTokens(r), x.output_all, x.written, x.calls, r.events.filter((v) => v.type === 'exec.accept').length, r.hints.length, x.refused_calls, x.blind ? 1 : 0, e.api_ms, e.cost_usd];
  }));
  const order = (r) => `${['new', 'first', 'arm'].indexOf(r[1])}|${r[0].split('/').pop()}|${r[0]}`;
  rows.sort((a, b) => (order(a) < order(b) ? -1 : 1));
  return { csv: [COLUMNS, ...rows].map((r) => r.join(',')).join('\n') + '\n', digests, cost: rows.reduce((s, r) => s + r.at(-1), 0) };
}

function setRecord({ digests }) {
  const s = json(SESSIONS); const made = [460, 540];
  if (s.sessions.length !== made.length) throw new Error(`${SESSIONS} names ${s.sessions.length} sessions, and the runs were made in ${made.length}`);
  return JSON.stringify({
    _what: "The runs of 1.1's effort comparison (audit §339): the commits each paid session was made at — this repository's, and the private one's that holds the core acceptance sets — and the digest of their traces. Written by tools/publish-effort.mjs from the run directories and the pilot's record of its sessions.",
    dirs: measurementDirs(ROOT),
    sessions: s.sessions.map((x, i) => ({ runs: made[i], started_utc: x.started_utc, commit: x.commit, withheld_commit: x.withheld_commit, ...(x.departure ? { departure: x.departure, moved: x.moved } : {}) })),
    sources: { traces: { traces: digests.length, sha256: traceSetDigest(digests), rule: 'SHA-256 over the sorted lines "<directory name>/<trace file> <SHA-256 of the trace>", joined by LF' } },
  }, null, 2) + '\n';
}

// ---- the registration -------------------------------------------------------------------

/** The lines of a text from the heading that starts with `from` to the next that starts with one of `to`. */
export function section(text, from, to) {
  const lines = text.split('\n'); const a = lines.findIndex((l) => l.startsWith(from)); if (a < 0) throw new Error(`no line starts with "${from}"`);
  const b = lines.findIndex((l, i) => i > a && to.some((t) => l.startsWith(t)));
  return lines.slice(a, b < 0 ? undefined : b).join('\n').trim();
}
const show = (commit, path) => execFileSync('git', ['-C', ROOT, 'show', `${commit}:${path}`], { maxBuffer: 1 << 28, encoding: 'utf8' }).replace(/\r\n/g, '\n');

export function registration() {
  const then = show(IN_FORCE, DRAFT); const code = show(IN_FORCE, 'tools/measure-effort.mjs').split('\n');
  const full = execFileSync('git', ['-C', ROOT, 'rev-parse', `${IN_FORCE}^{commit}`], { encoding: 'utf8' }).trim();
  const first = section(then, '### Pre-registration (2026-12-19', ['### Pre-registration, second part']); const second = section(then, '### Pre-registration, second part', ['### ']);
  const head = code.slice(1, code.findIndex((l) => l.startsWith('import '))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n').trim();
  const departure = section(read(DRAFT), '### Departure from the second part', ['### ']);
  const utc = (d) => `${new Date(d).toISOString().slice(0, 16).replace('T', ' at ')} UTC`;
  const made = utc(execFileSync('git', ['-C', ROOT, 'log', '-1', '--format=%cI', IN_FORCE], { encoding: 'utf8' }).trim()); const began = utc(json(existsSync(join(ROOT, SESSIONS)) ? SESSIONS : SET).sessions[0].started_utc);
  const lower = (t) => t.replace(/^### /, '## ');
  return `# AOI 1.1 — the pre-registration

What 1.1's comparison of effort was to read, how, and what its result could say, written
before any run it reads was made. The result is in \`AOI-1.1-publication.md\`.

The second part is the one the comparison follows. It came into force with the commit
\`${full}\`, made on ${made}. The first run it
reads began on ${began}. The first part, of 2026-12-19, planned a comparison
of success. It is withdrawn except where the second part keeps it, and is given because the
second refers to it.

The text below is copied from that commit by \`tools/publish-effort.mjs\` and not edited. It
was written as part of a working document: where it names a step, an audit section or a
tool, those are in the index repository. The reading is the head comment of the program
that made it, which the second part makes part of the registration.

One sentence of it does not hold: the first green submission does not end a run. The model
writes one closing message after it, and the program counts that message. The publication
gives the result both ways.

${lower(second)}

## The reading, as the registration has it

\`\`\`text
${head}
\`\`\`

${lower(departure)}

${lower(first)}
`;
}

// ---- the tables of the page ---------------------------------------------------------------

export function blocks() {
  const e = json('corpus/effort-1.1.json'); const b = json('corpus/effort-1.1-beside.json'); const d = e.departure_337; const a = e.continuous_change_arm;
  const byEffort = [...FRAMEWORKS].sort((x, y) => e.main.index[x].percent - e.main.index[y].percent);
  const indices = (x) => FRAMEWORKS.map((f) => signed(x.index[f].percent));
  const lineOf = (name, x, tasks) => [name, tasks ?? x.tasks, ...indices(x), x.f === undefined ? '—' : x.f.toFixed(2), x.p === undefined ? '—' : pValue(x.p)];
  const named = e.main.pairs.filter((x) => d.stated.pairs.includes(x.pair.join(' and ')));
  const same = (x, r) => r.pairs.find((y) => y.pair.join() === x.pair.join()).p_holm.toFixed(3); const f = b.after_the_fact; const c = f.closing_message;
  const readings = ['Reading', 'Tasks', ...FRAMEWORKS.map((f) => NAME[f]), 'F', 'p'];
  const runs = b.registered.given_a_hint;
  const [head, ...lines] = read(RUNS).trim().split('\n').map((l) => l.split(',')); const at = (l, c) => l[head.indexOf(c)];
  const median = (f) => { const x = lines.filter((l) => at(l, 'part') === 'new' && at(l, 'framework') === f).map((l) => Number(at(l, 'effort_tokens'))).sort((p, q) => p - q); return ((x[x.length / 2 - 1] + x[x.length / 2]) / 2).toLocaleString('en-US', { maximumFractionDigits: 0 }); };
  return {
    main: tableOf(['Framework', 'Effort to a right page, against the five\'s average', '95% interval', 'Median run, in tokens'], byEffort.map((f) => [NAME[f], signed(e.main.index[f].percent), range(e.main.index[f].interval_percent), median(f)])),
    pairs: tableOf(['Pair', 'Difference', '95% interval', 'p, adjusted for ten pairs', 'Without the five runs of the repaired fault', 'Without the closing message'], [...named].sort((x, y) => x.p_holm - y.p_holm).map((x) => { const up = x.difference_percent > 0; return [`${NAME[x.pair[0]]} wrote ${up ? 'more' : 'less'} than ${NAME[x.pair[1]]}`, signed(x.difference_percent), range(x.interval_percent), x.p_holm.toFixed(3), same(x, d.without_them), same(x, c.to_green)]; })),
    readings: tableOf(readings, [
      lineOf('**The main test**, as registered', e.main), lineOf('Without the five runs of the repaired fault', d.without_them),
      ...e.models.map((m) => lineOf(`${MODEL[m]} alone`, e.each_model[m])),
      lineOf('The tasks that make a page', e.making_a_page, e.making_a_page.tasks.length), lineOf('The tasks that change one', e.changing_a_page, e.changing_a_page.tasks.length),
      lineOf('The runs given no hint', e.without_the_hinted_runs),
      lineOf("1.0's ten tasks, run again", e.tasks_of_the_first_measurement), lineOf('All 25 tasks', e.every_task),
      ...[['calls', 'The number of calls to the model'], ['API time', 'The time the model took'], ['output tokens other than the code written', 'Tokens other than the code written'], ["every output token, the refused calls' too", 'Tokens with the refused writes in']].map(([k, n]) => lineOf(n, e.other_measures[k])),
    ]),
    after: tableOf(readings.filter((x) => x !== 'Tasks'), [['Without the closing message', c.to_green], ['Without the closing message and the five runs of the repaired fault', c.to_green_without_the_departures_runs], [`The ${f.by_kind.making.tasks} tasks that make a page`, f.by_kind.making], [`The ${f.by_kind.changing.tasks} tasks that change one`, f.by_kind.changing], ['The eleven runs with an unclear wording, cut at their first submission', f.contract], ['Less the test files a run wrote', f.test_files], ['Dollars in place of tokens', f.dollars]].map(([n, x]) => [n, ...indices(x), x.f.toFixed(2), pValue(x.p)])),
    arm: tableOf(['', ...FRAMEWORKS.map((f) => NAME[f])], [...a.stages.map((s) => [`Stage ${s.stage}, against the average`, ...FRAMEWORKS.map((f) => signed(s.index[f].percent))]), ['**Growth a stage, 2 to 5, against the average**', ...FRAMEWORKS.map((f) => `**${signed(a.growth.percent_a_stage[f].percent)}**`)], ['95% interval', ...FRAMEWORKS.map((f) => range(a.growth.percent_a_stage[f].interval_percent))]]),
    questions: tableOf(['Framework', 'First build failed', 'Of those, right in the end with no hint', 'Built before the first submission', 'Given a hint', 'Boilerplate count, Opus and Sonnet'], FRAMEWORKS.map((f) => { const h = b.registered.h5[f].both; const c = (m) => b.registered.h4.points.find((p) => p.framework === f && p.model === m).b_count; const s = (x) => `${x.runs} of ${x.of}`; return [NAME[f], s(h.first_build_failed), h.first_build_failed.runs ? String(h.of_them_green_with_no_hint.runs) : '—', s(h.built_before_submitting), s(runs[f].both), e.models.map((m) => c(m).toFixed(0)).join(' and ')]; })),
    tasks: tableOf(['Task', 'What it asks', ...FRAMEWORKS.map((f) => NAME[f])], [...e.tasks_tested].sort((x, y) => EFFORT_TASKS.indexOf(x) - EFFORT_TASKS.indexOf(y)).map((t) => [`\`${t}\``, e.making_a_page.tasks.includes(t) ? 'make a page' : 'change a page', ...FRAMEWORKS.map((f) => signed(e.by_task_percent[t][f]))]), 2),
  };
}

const MARK = /<!-- generated:([a-z]+) -->\n[\s\S]*?\n?<!-- \/generated -->/g;
/** A page with each marked table put in. */
export function fill(page, tables) {
  const met = new Set();
  const out = page.replace(MARK, (_, name) => { if (!(name in tables)) throw new Error(`${PAGE} asks for a table "${name}" this tool does not make`); met.add(name); return `<!-- generated:${name} -->\n${tables[name]}\n<!-- /generated -->`; });
  const left = Object.keys(tables).filter((k) => !met.has(k)); if (left.length) throw new Error(`${PAGE} has no place for the table ${left.join(', ')}`);
  return out;
}

function main() {
  guardArgs(import.meta.url, { boolean: ['--check'] });
  const check = process.argv.includes('--check'); const outputs = [];
  if (existsSync(join(ROOT, SESSIONS))) { const r = runLines(); outputs.push([RUNS, r.csv], [SET, setRecord(r)]); }
  else if (check) console.log(`the runs are not under traces/runs: ${RUNS} and ${SET} are not compared`);
  else throw new Error(`${SESSIONS} is not there, and ${RUNS} and ${SET} are read off the runs`);
  // The page's tables read the list of runs, so it is written first.
  if (!check) for (const [p, text] of outputs) writeFileSync(join(ROOT, p), text);
  outputs.push([REGISTRATION, registration()], [PAGE, fill(read(PAGE), blocks())]);
  let differ = 0;
  for (const [p, text] of outputs) {
    if (!check) { writeFileSync(join(ROOT, p), text); console.log(`wrote ${p}`); continue; }
    const same = existsSync(join(ROOT, p)) && read(p) === text; if (!same) differ += 1;
    console.log(`${same ? 'ok  ' : 'DIFFERS'}  ${p}`);
  }
  if (differ) { console.error(`${differ} file(s) are not what the records give: node tools/publish-effort.mjs`); process.exit(1); }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
