#!/usr/bin/env node
// The self-test of tools/check-freeze.mjs.
//
//   node tools/test-freeze.mjs
//
// WHAT THIS FILE EXISTS TO CATCH, IN ONE SENTENCE: a row that ASSERTS its state
// instead of reading it.
//
// check-freeze inventories §9-4's members against what the version holds, and
// for most of its life a third of its rows answered with a literal string. That
// is invisible while the literal happens to be right and stays invisible after
// it stops being right, because an absent member reads as a debt §12 accounts
// for — so nobody goes looking. Six members went on being reported ABSENT after
// Stage 3 built them, and the judge's row said in so many words that "§5.2-D's
// conformance test has nothing to run on" while that test was running over nine
// hundred pairs. The file had already found the defect once, at the
// authored-surplus row, and fixed that row alone.
//
// A LITERAL AND A READ LOOK THE SAME FROM OUTSIDE. Only one thing tells them
// apart: move the artifact and see whether the row moves. Every check below does
// that — it copies the tree, removes or empties ONE artifact, and asserts the
// row for it changes state. A row that answers the same either way is a row that
// is not looking, whatever its detail says.
//
// The copy is of the files check-freeze reads and not of the repository, which
// is 700MB of node_modules and takes minutes; check-freeze grows a --root option
// for that, and the option is itself a thing this file has to check, because a
// --root that silently fell back to the real tree would make every control below
// pass while testing nothing.

import { cpSync, rmSync, mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

let failures = 0;
let ran = 0;
const check = (ok, okWhy, failWhy) => {
  ran++;
  if (ok) console.log(`ok    ${okWhy}`);
  else { failures++; console.log(`FAIL  ${failWhy ?? okWhy}`); }
};

// The paths check-freeze reads. Copying these and not the repository keeps the
// run in seconds, and two of the directories have to be FILTERED rather than
// copied — which is not a detail, because a test too slow to run is a test that
// stops being run.
//
//   catalog/examples is 707MB and 65,386 files: it holds an installed project
//   per violation example. check-freeze reads the NAMES of the files starting
//   with violation- and no content at all, so the fixture writes empty stubs
//   under the same names.
//
//   tasks/ is 8,724 files and check-freeze reads 81 of them — task.json,
//   injections.json, the two pair files and the Comprehension answer pair.
const NEEDED = [
  'corpus', 'ladder', 'schema',
  'tools/retrieve.mjs', 'tools/judge.mjs', 'tools/tokenizer.mjs', 'tools/harness.mjs', 'tools/check-freeze.mjs',
  // The harness group's members (audit §254): the modules the harness imports
  // that decide what a run is handed, and the pair specs.
  'tools/push-bundle.mjs', 'tools/lib', 'tools/pair-specs',
];
const TASK_FILES = ['task.json', 'injections.json'];
const TASK_SUBFILES = [['pairs', 'in-class.json'], ['pairs', 'inequivalent.json']];

// THE CASES START FROM A FROZEN TREE, AND BETWEEN FREEZES THE LIVE TREE IS NOT ONE
// (audit §301). Each case below is written against a member check-freeze reads as
// held, and 1.1's Step 3 changes the harness, its prompt builder and the ladder
// until Step 5 freezes them again. So the fixture takes those files as the last
// freeze left them — commit 60ecd618, the tree 1.0 froze and published — and
// check-freeze's logic is tested against the state it was written for. When 1.1
// freezes, FROZEN_AT moves to that commit. The files are the harness group's and
// the ladder's that differ from that commit, asked of git rather than listed, so
// a member 1.1 moves later (the angular pair specs, audit §302) is covered too.
// A pair spec added since (the five §304's selection needs) is taken out of the
// fixture, check-freeze counting a pair spec the freeze did not hold as unfrozen.
// Only pair specs: the stamp reads every file in that folder, while the modules it
// reads are a list, so a module added since (tools/lib/cli.mjs) moves nothing and
// stays, the tools copied in importing it.
const FROZEN_AT = '60ecd618';
const FROZEN_PATHS = ['tools/harness.mjs', 'tools/push-bundle.mjs', 'tools/lib', 'tools/pair-specs', 'ladder'];
// 1.1's Step 3 moves the tasks group too (audit §303, §304: shipped tests, trap
// fixes, the selection), so the task files and catalogue JSONs a fixture holds
// take that commit's content as well, and the whole-tree cases below lay the task
// tree as it stood there.
const FROZEN_DATA_PATHS = ['tasks', 'catalog'];
const sinceFreeze = (filter) => {
  const r = spawnSync('git', ['-C', ROOT, 'diff', '--name-only', `--diff-filter=${filter}`, FROZEN_AT, '--', ...FROZEN_PATHS], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git diff ${FROZEN_AT} failed: ${r.stderr}`);
  return r.stdout.split(/\r?\n/).filter(Boolean);
};
const MOVED_SINCE_FREEZE = sinceFreeze('MD');
// Added pair specs are asked of git twice over: committed since the freeze, and
// new in the working tree and not yet committed.
const ADDED_SINCE_FREEZE = [...new Set([
  ...sinceFreeze('A'),
  ...spawnSync('git', ['-C', ROOT, 'ls-files', '--others', '--exclude-standard', '--', ...FROZEN_PATHS], { encoding: 'utf8' }).stdout.split(/\r?\n/).filter(Boolean),
])].filter((rel) => rel.startsWith('tools/pair-specs/'));

function fixture() {
  const d = mkdtempSync(join(tmpdir(), 'aoi-freeze-'));
  for (const rel of NEEDED) {
    const from = join(ROOT, rel);
    if (!existsSync(from)) continue;
    const to = join(d, rel);
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to, { recursive: true });
  }
  for (const rel of MOVED_SINCE_FREEZE) {
    const r = spawnSync('git', ['-C', ROOT, 'show', `${FROZEN_AT}:${rel}`], { encoding: 'buffer', maxBuffer: 1 << 26 });
    if (r.status !== 0) throw new Error(`git show ${FROZEN_AT}:${rel} failed: ${String(r.stderr)}`);
    writeFileSync(join(d, ...rel.split('/')), r.stdout);
  }
  for (const rel of ADDED_SINCE_FREEZE) rmSync(join(d, ...rel.split('/')), { force: true });

  // catalog: the JSONs whole, and examples as names only.
  mkdirSync(join(d, 'catalog'), { recursive: true });
  for (const f of readdirSync(join(ROOT, 'catalog'))) {
    if (f.endsWith('.json')) cpSync(join(ROOT, 'catalog', f), join(d, 'catalog', f));
  }
  const ex = join(ROOT, 'catalog', 'examples');
  if (existsSync(ex)) {
    for (const norm of readdirSync(ex)) {
      // catalog/examples also holds loose config files beside the norm
      // directories, and readdir does not tell them apart.
      if (!statSync(join(ex, norm)).isDirectory()) continue;
      for (const fw of readdirSync(join(ex, norm))) {
        const here = join(ex, norm, fw);
        if (!statSync(here).isDirectory()) continue;
        const files = readdirSync(here).filter((f) => f.startsWith('violation-'));
        if (!files.length) continue;
        mkdirSync(join(d, 'catalog', 'examples', norm, fw), { recursive: true });
        for (const f of files) writeFileSync(join(d, 'catalog', 'examples', norm, fw, f), '');
      }
    }
  }

  for (const id of readdirSync(join(ROOT, 'tasks'))) {
    const src = join(ROOT, 'tasks', id);
    if (!existsSync(join(src, 'task.json'))) continue;
    mkdirSync(join(d, 'tasks', id), { recursive: true });
    for (const f of TASK_FILES) {
      if (existsSync(join(src, f))) cpSync(join(src, f), join(d, 'tasks', id, f));
    }
    for (const [sub, f] of TASK_SUBFILES) {
      if (!existsSync(join(src, sub, f))) continue;
      mkdirSync(join(d, 'tasks', id, sub), { recursive: true });
      cpSync(join(src, sub, f), join(d, 'tasks', id, sub, f));
    }
    const ans = join(src, 'answer');
    if (!existsSync(ans)) continue;
    for (const v of readdirSync(ans)) {
      mkdirSync(join(d, 'tasks', id, 'answer', v), { recursive: true });
      for (const f of ['key.json', 'schema.json']) {
        if (existsSync(join(ans, v, f))) cpSync(join(ans, v, f), join(d, 'tasks', id, 'answer', v, f));
      }
    }
  }
  restoreFrozenData(d);
  return d;
}

/** The task files and catalogue JSONs the fixture holds, as FROZEN_AT left them. */
function restoreFrozenData(d) {
  const r = spawnSync('git', ['-C', ROOT, 'diff', '--name-only', '--diff-filter=MD', FROZEN_AT, '--', ...FROZEN_DATA_PATHS], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`git diff ${FROZEN_AT} failed: ${r.stderr}`);
  for (const rel of r.stdout.split(/\r?\n/).filter(Boolean)) {
    const to = join(d, ...rel.split('/'));
    if (!existsSync(to)) continue;
    const g = spawnSync('git', ['-C', ROOT, 'show', `${FROZEN_AT}:${rel}`], { encoding: 'buffer', maxBuffer: 1 << 26 });
    if (g.status !== 0) throw new Error(`git show ${FROZEN_AT}:${rel} failed: ${String(g.stderr)}`);
    writeFileSync(to, g.stdout);
  }
}

/** The whole task tree as FROZEN_AT left it, in place of the fixture's. */
function layFrozenTasks(d) {
  rmSync(join(d, 'tasks'), { recursive: true, force: true });
  const a = spawnSync('git', ['-C', ROOT, 'archive', '--format=tar', FROZEN_AT, 'tasks'], { maxBuffer: 1 << 28 });
  if (a.status !== 0) throw new Error(`git archive ${FROZEN_AT} failed: ${String(a.stderr)}`);
  // Run in the fixture with the archive on stdin: no path reaches tar, whose GNU
  // build reads a drive letter's colon as a remote host.
  const x = spawnSync('tar', ['-xf', '-'], { cwd: d, input: a.stdout, maxBuffer: 1 << 26 });
  if (x.status !== 0) throw new Error(`tar failed: ${String(x.stderr)}`);
}

/** check-freeze over a fixture, as { rows: Map<name, {mark, detail}> }. */
function run(d) {
  const r = spawnSync(process.execPath, [join(HERE, 'check-freeze.mjs'), '--root', d], { encoding: 'utf8' });
  const rows = new Map();
  const lines = (r.stdout ?? '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = /^ {2}([+~-]) (.+?)\s{2,}(§.*)$/.exec(lines[i]);
    if (!m) continue;
    rows.set(m[2].trim(), { mark: m[1], detail: (lines[i + 1] ?? '').trim() });
  }
  return { rows, stdout: r.stdout ?? '', status: r.status };
}

const base = fixture();
const baseline = run(base);

// ---- the fixture is a working tree, or nothing below means anything ------------
check(baseline.rows.size > 20,
  `the fixture reproduces the inventory — ${baseline.rows.size} row(s)`,
  `the fixture produced ${baseline.rows.size} row(s); --root is not being honoured or NEEDED is short\n${baseline.stdout.slice(0, 400)}`);

// --root MUST ACTUALLY MOVE THE ROOT. A --root that fell back to the repository
// would make every control below pass while testing nothing at all, which is the
// same defect one layer up.
{
  const empty = mkdtempSync(join(tmpdir(), 'aoi-freeze-empty-'));
  const r = run(empty);
  const held = [...r.rows.values()].filter((x) => x.mark === '+').length;
  check(held === 0,
    '--root moves the root — an empty tree holds nothing',
    `--root is not honoured: an empty tree still reports ${held} held member(s)`);
}

// ---- one artifact at a time: remove it, and the row must move -------------------
//
// This is the whole test. Each case names a member, the artifact it should be
// reading, and what the row must become without it. A row that stays put is a
// row that asserts.
const CASES = [
  { member: 'the sealed corpus', artifact: 'corpus/manifest.json', from: '+', to: '-' },
  { member: 'the adversarial corpus', artifact: 'corpus/adversarial.json', from: '+', to: '-' },
  { member: 'the retriever', artifact: 'tools/retrieve.mjs', from: '+', to: '-' },
  { member: 'the C-mix document set', artifact: 'corpus/c-mix.json', from: '+', to: '-' },
  // Held since audit §254: the registry object carries the steps and settles
  // N_stall and N_idle, where the row had said partial with both "not here".
  { member: 'hint-ladder parameters', artifact: 'ladder/steps.json', from: '+', to: '-' },
  { member: 'gold document sets', artifact: 'corpus/gold-sets.json', from: '+', to: '-' },
  { member: 'the equivalence judge', artifact: 'tools/judge.mjs', from: '+', to: '-' },
  { member: 'the tokenizer', artifact: 'tools/tokenizer.mjs', from: '+', to: '-' },
  { member: 'the harness', artifact: 'tools/harness.mjs', from: '~', to: '-' },
  { member: 'the norm-intrinsic trap level data', artifact: 'catalog/trap-levels.json', from: '+', to: '-' },
  { member: 'the trap selection', artifact: 'catalog/trap-selection.json', from: '+', to: '-' },
  { member: 'the (view, cell) pairs excluded by §7.1’s non-degeneracy test', artifact: 'catalog/excluded-0.9.json', from: '+', to: '-' },
  { member: 'weights and intra-axis view weights', artifact: 'catalog/weights-0.9.json', from: '+', to: '-' },
];

for (const c of CASES) {
  const had = baseline.rows.get(c.member);
  if (!had) { check(false, `${c.member} is in the inventory`, `${c.member} is not a row of check-freeze at all`); continue; }
  check(had.mark === c.from,
    `${c.member} starts at ${c.from}`,
    `${c.member} starts at ${had.mark}, not ${c.from} — the case is written against a state the tree is not in\n      ${had.detail}`);

  const d = fixture();
  rmSync(join(d, c.artifact), { recursive: true, force: true });
  const got = run(d).rows.get(c.member);
  check(got?.mark === c.to,
    `without ${c.artifact} it moves to ${c.to} — the row reads`,
    `without ${c.artifact} it stayed at ${got?.mark ?? '(gone)'} — THE ROW ASSERTS ITS STATE INSTEAD OF READING IT\n      ${got?.detail ?? ''}`);
  rmSync(d, { recursive: true, force: true });
}

// ---- the seal is the digest, not the file ---------------------------------------
//
// A manifest beside a documents directory is not a sealed corpus. git's own CRLF
// conversion broke this seal once, and the digest check is what found it — so the
// row has to fall when a document's BYTES change and its manifest entry does not.
{
  const d = fixture();
  const m = JSON.parse(readFileSync(join(d, 'corpus/manifest.json'), 'utf8'));
  const first = (m.documents ?? [])[0];
  if (!first) {
    check(false, 'the corpus holds a document to tamper with', 'corpus/manifest.json holds no documents');
  } else {
    const p = join(d, 'corpus', first.text);
    writeFileSync(p, readFileSync(p, 'utf8') + '\nan edit the manifest does not know about\n');
    const got = run(d).rows.get('the sealed corpus');
    check(got?.mark === '~',
      'a document edited after sealing takes the corpus off held — the seal is the digest',
      `a document was edited and the row still says ${got?.mark} — the row checks the FILE and not the SEAL\n      ${got?.detail ?? ''}`);
  }
  rmSync(d, { recursive: true, force: true });
}

// ---- an artifact that exists and is EMPTY is not an artifact that is held --------
//
// gold-sets.json is the case this exists for: it is held, it is empty, and both
// of the two states the row used to have would misreport it. The same shape has
// to hold for the sets that are not empty today.
{
  const d = fixture();
  const a = JSON.parse(readFileSync(join(d, 'corpus/adversarial.json'), 'utf8'));
  a.documents = [];
  writeFileSync(join(d, 'corpus/adversarial.json'), JSON.stringify(a, null, 2));
  const got = run(d).rows.get('the adversarial corpus');
  check(got?.mark === '~',
    'an adversarial corpus with no documents is partial, not held',
    `an empty adversarial corpus still reports ${got?.mark} — the row checks the FILE and not its content`);
  rmSync(d, { recursive: true, force: true });
}

// ---- and a row that should NOT move ---------------------------------------------
//
// The paired control. Without it these checks show only that removing files
// changes output somewhere, which a single global counter would also do.
{
  const d = fixture();
  rmSync(join(d, 'corpus/c-mix.json'), { force: true });
  const got = run(d).rows.get('the sealed corpus');
  check(got?.mark === '+',
    'removing the C-mix set leaves the sealed corpus held — the rows are independent',
    `removing corpus/c-mix.json also moved the sealed corpus to ${got?.mark}`);
  rmSync(d, { recursive: true, force: true });
}

// ---- the judge row carries the verdict, not just the presence -------------------
//
// §9-4 freezes the judge, and a judge whose conformance test clears θ_D is
// frozen in a demoted state. A freeze list that said "held" and stopped would
// leave a reader to find that out somewhere else.
{
  const got = baseline.rows.get('the equivalence judge');
  check(/theta_D/.test(got?.detail ?? '') && /(CLEARS|does not clear)/.test(got?.detail ?? ''),
    'the judge row states its verdict against theta_D',
    `the judge row does not carry the theta_D verdict: ${got?.detail ?? '(no row)'}`);
}

// ---- the harness row reads its grounds ------------------------------------------------
//
// It asserted them as a literal and the literal went stale (audit §249): it
// named a ledger with paid runs as a ground and knobs still to be calibrated
// after 0.9's Stage 4 part (a) had calibrated them. A default changed in the
// harness must change what the row says.
{
  const d = fixture();
  const p = join(d, 'tools/harness.mjs');
  const src = readFileSync(p, 'utf8');
  writeFileSync(p, src.replace(/(export const RULE = \{\s*\n\s*n_sub: )\d+,/, '$110,'));
  const got = run(d).rows.get('the harness');
  check(got?.mark === '~' && /stand-ins \(10, /.test(got?.detail ?? ''),
    'the harness row reads its stand-in defaults off the harness: n_sub moved to 10 in the file, and the row says 10',
    `the harness row did not follow the file: ${got?.detail ?? '(no row)'}`);
  rmSync(d, { recursive: true, force: true });
}

// ---- the mode row reads the version's gate-3 re-measurement --------------------------
//
// Stage 2's gate rows were measured on the task trees of August 2026; a version
// re-measures gate 3 on the frozen scaffolds over its own trees (audit §250).
// A re-measurement that did not verify every pair is a mode §3.6 says cannot be
// frozen, and the row must say so rather than stand on the gate rows.
{
  const d = fixture();
  const p = join(d, 'corpus/gate3-0.9.json');
  const before = run(d).rows.get('the execution mode, its scaffold classification, and the FW version it was made against');
  const g = JSON.parse(readFileSync(p, 'utf8'));
  g.verified = g.pairs - 1;
  g.verdict = { state: 'not-verified', why: 'stand-in: one pair broke on the joint removal' };
  writeFileSync(p, JSON.stringify(g));
  const after = run(d).rows.get('the execution mode, its scaffold classification, and the FW version it was made against');
  check(before?.mark === '+' && /re-measured for 0\.9/.test(before?.detail ?? '') && after?.mark === '~' && /not-verified/.test(after?.detail ?? ''),
    'the mode row reads the gate-3 re-measurement: held at 85 of 85, partial when a pair did not verify',
    `the mode row did not follow the re-measurement: ${before?.mark} -> ${after?.mark}: ${after?.detail ?? ''}`);
  rmSync(d, { recursive: true, force: true });
}

// ---- tasks@v and registry@v are checked against the tree (audit §252) ------------------
//
// The ordinary fixture copies a few files of each task, so its task row is
// partial by construction; these controls lay the whole task tree and the
// specification §6.4 is read from.
{
  const full = () => {
    const d = fixture();
    layFrozenTasks(d);
    mkdirSync(join(d, 'docs'), { recursive: true });
    cpSync(join(ROOT, 'docs', 'AOI-spec-0.9.md'), join(d, 'docs', 'AOI-spec-0.9.md'));
    return d;
  };
  const TASKS = 'task specifications';
  const REG = 'the calibration registry';
  const d = full();
  const base = run(d).rows;
  check(base.get(TASKS)?.mark === '+' && /tasks@[0-9a-f]{16}, 51 task director/.test(base.get(TASKS)?.detail ?? ''),
    'over the whole task tree the task row holds tasks@v, every digest verified', `${base.get(TASKS)?.mark}: ${base.get(TASKS)?.detail}`);
  check(base.get(REG)?.mark === '+' && /registry@[0-9a-f]{16}: §6\.4 of docs\/AOI-spec-0\.9\.md and ladder\/steps\.json verified/.test(base.get(REG)?.detail ?? ''),
    'the registry row holds registry@v, §6.4\'s text and the ladder\'s steps verified', `${base.get(REG)?.mark}: ${base.get(REG)?.detail}`);

  const v = join(d, 'tasks', 't-note-list', 'variants', 'v1.md');
  writeFileSync(v, readFileSync(v, 'utf8') + '\none line more\n');
  const spec = join(d, 'docs', 'AOI-spec-0.9.md');
  writeFileSync(spec, readFileSync(spec, 'utf8').replace('### 6.4 Calibration Registry', '### 6.4 Calibration Registry '));
  const moved = run(d).rows;
  check(moved.get(TASKS)?.mark === '~' && /1 task\(s\) moved \(t-note-list\)/.test(moved.get(TASKS)?.detail ?? ''),
    'a task file changed after the freeze: the row goes partial and names the task', `${moved.get(TASKS)?.mark}: ${moved.get(TASKS)?.detail}`);
  check(moved.get(REG)?.mark === '~' && /no longer hashes/.test(moved.get(REG)?.detail ?? ''),
    'one character changed in §6.4 after the freeze: the registry row goes partial', `${moved.get(REG)?.mark}: ${moved.get(REG)?.detail}`);
  rmSync(d, { recursive: true, force: true });

  const g = full();
  rmSync(join(g, 'catalog', 'tasks-0.9.json'));
  rmSync(join(g, 'catalog', 'registry-0.9.json'));
  const gone = run(g).rows;
  check(gone.get(TASKS)?.mark === '+' && /no catalog\/tasks-<v>\.json freezes them/.test(gone.get(TASKS)?.detail ?? '') && gone.get(REG)?.mark === '-',
    'without the two objects the task row says nothing freezes them and the registry row is absent — the rows read',
    `${gone.get(TASKS)?.mark}: ${gone.get(TASKS)?.detail} | ${gone.get(REG)?.mark}`);
  rmSync(g, { recursive: true, force: true });
}

// ---- the Stage 4(b) objects are sealed by their digests -----------------------------
//
// A frozen exclusion set edited after the freeze — one pair moved to another
// cell — no longer hashes to excluded@v, and the row says so rather than
// reporting the edited file held. The weights were checked at the set that was
// frozen, so the same edit takes the weights row to partial too: §7.5's norm
// is a norm at one set. Provenance is not identity: a changed statistic beside
// an unchanged pair leaves both rows held.
{
  const d = fixture();
  const p = join(d, 'catalog/excluded-0.9.json');
  const f = JSON.parse(readFileSync(p, 'utf8'));
  f.excluded[0].cell = 'Comprehension L4';
  writeFileSync(p, JSON.stringify(f));
  const rows = run(d).rows;
  const ex = rows.get('the (view, cell) pairs excluded by §7.1’s non-degeneracy test');
  const wt = rows.get('weights and intra-axis view weights');
  check(ex?.mark === '~' && /edited since it was frozen/.test(ex?.detail ?? ''),
    'an excluded pair moved after the freeze: the excluded row goes partial and says it was edited',
    `an edited exclusion set stayed at ${ex?.mark}: ${ex?.detail}`);
  check(wt?.mark === '~' && /norm at one set/.test(wt?.detail ?? ''),
    '... and the weights row goes partial — they were checked at the set that was frozen, not this one',
    `the weights row stayed at ${wt?.mark} although the set it was checked at moved: ${wt?.detail}`);
  rmSync(d, { recursive: true, force: true });
}
{
  const d = fixture();
  const p = join(d, 'catalog/weights-0.9.json');
  const f = JSON.parse(readFileSync(p, 'utf8'));
  f.views.V.StG = 0.6;
  writeFileSync(p, JSON.stringify(f));
  const wt = run(d).rows.get('weights and intra-axis view weights');
  check(wt?.mark === '~' && /edited since it was frozen/.test(wt?.detail ?? ''),
    'a view weight changed after the freeze: the weights row goes partial',
    `an edited view weight stayed at ${wt?.mark}: ${wt?.detail}`);
  rmSync(d, { recursive: true, force: true });
}
{
  const d = fixture();
  const p = join(d, 'catalog/excluded-0.9.json');
  const f = JSON.parse(readFileSync(p, 'utf8'));
  f.excluded[0].statistic.s_hat = 9.99;
  f.sources = { elsewhere: true };
  writeFileSync(p, JSON.stringify(f));
  const rows = run(d).rows;
  check(rows.get('the (view, cell) pairs excluded by §7.1’s non-degeneracy test')?.mark === '+' && rows.get('weights and intra-axis view weights')?.mark === '+',
    'provenance is not identity: a changed statistic and source beside the same pairs leave both rows held',
    'a provenance edit moved a row, so the digest names the evidence rather than the object');
  rmSync(d, { recursive: true, force: true });
}

// ---- the harness group, its allocation, and the ladder (audit §254) ------------------
//
// Three rows were literals written before what they inventory existed — the
// submission protocol and the run allocation 'absent', the ladder 'partial'
// with "N_stall and N_idle are Stage 4's and are not here" after Stage 4 had
// settled both. Each now reads catalog/harness-<v>.json or the registry object,
// and each is moved here to see it move. A comment in a module and a note in a
// pair spec are not identity, and moving one leaves the row held.
{
  const { frozenDigest: fd, harnessIdentity } = await import(new URL('./lib/frozen-digest.mjs', import.meta.url).href);
  const SUB = 'the submission protocol';
  const ALLOC = 'the run allocation of §10-1';
  const LADDER = 'hint-ladder parameters';
  const REG = 'the calibration registry';
  const CAT = 'the common core norm catalog and the FW × norm status matrix';
  const rows0 = run(base).rows;
  check(rows0.get(SUB)?.mark === '+' && /harness@[0-9a-f]{16}: tools\/harness\.mjs self@[0-9a-f]{16} .*80 pair spec\(s\), every digest verified/.test(rows0.get(SUB)?.detail ?? ''),
    'the submission protocol row holds harness@v, the harness, its modules and 80 pair specs verified', `${rows0.get(SUB)?.mark}: ${rows0.get(SUB)?.detail}`);
  check(rows0.get(ALLOC)?.mark === '+' && /68 cell\(s\) per framework × model .*560 runs at the floor and 800 at the recommendation/.test(rows0.get(ALLOC)?.detail ?? ''),
    'the allocation row holds the frozen cells: 560 and 800 per point, and the rule reproduces them', `${rows0.get(ALLOC)?.mark}: ${rows0.get(ALLOC)?.detail}`);
  check(rows0.get(LADDER)?.mark === '+' && /carried by registry@[0-9a-f]{16} with N_stall 3 and N_idle 10/.test(rows0.get(LADDER)?.detail ?? ''),
    'the ladder row holds: the registry object carries the steps and settles N_stall and N_idle', `${rows0.get(LADDER)?.mark}: ${rows0.get(LADDER)?.detail}`);
  check(/catalog@[0-9a-f]{16}/.test(rows0.get(CAT)?.detail ?? ''),
    'the catalog row names the digest a run stamps over the catalog\'s content', `${rows0.get(CAT)?.detail}`);

  // A pair spec's command, a module's code, the harness's code: each named.
  const d = fixture();
  const spec = join(d, 'tools', 'pair-specs', 'vue.t-shout-box.json');
  writeFileSync(spec, readFileSync(spec, 'utf8').replace('"build": "npm run build"', '"build": "npm run build -- --mode x"'));
  const pb = join(d, 'tools', 'push-bundle.mjs');
  writeFileSync(pb, readFileSync(pb, 'utf8') + '\nexport const PROBE = 1;\n');
  const hm = join(d, 'tools', 'harness.mjs');
  writeFileSync(hm, readFileSync(hm, 'utf8') + '\nconst PROBE = 1;\n');
  const moved = run(d).rows.get(SUB);
  check(moved?.mark === '~' && /tools\/harness\.mjs moved; tools\/push-bundle\.mjs moved; 1 pair spec\(s\) moved or gone \(vue\.t-shout-box\)/.test(moved?.detail ?? ''),
    'a pair spec\'s build command, a module\'s code and the harness\'s code changed after the freeze: the row goes partial and names each',
    `${moved?.mark}: ${moved?.detail}`);
  rmSync(d, { recursive: true, force: true });

  const n = fixture();
  const spec2 = join(n, 'tools', 'pair-specs', 'vue.t-shout-box.json');
  writeFileSync(spec2, readFileSync(spec2, 'utf8').replace('"_derived_why": "', '"_derived_why": "A NOTE EDITED. '));
  const hm2 = join(n, 'tools', 'harness.mjs');
  writeFileSync(hm2, readFileSync(hm2, 'utf8') + '\n// a comment added after the freeze\n');
  const noted = run(n).rows.get(SUB);
  check(noted?.mark === '+',
    'a note in a pair spec and a comment in the harness are not identity: the row stays held',
    `a note or a comment moved the row to ${noted?.mark}: ${noted?.detail}`);
  rmSync(n, { recursive: true, force: true });

  // The allocation: an edit the digest was not recomputed over, then one it
  // was — the second is caught by the rule, not by the digest.
  const a = fixture();
  const hp = join(a, 'catalog', 'harness-0.9.json');
  const h = JSON.parse(readFileSync(hp, 'utf8'));
  const swapped = structuredClone(h);
  swapped.allocation.cells[0].variant = 'v3';
  writeFileSync(hp, JSON.stringify(swapped));
  const unsealed = run(a).rows;
  check(unsealed.get(ALLOC)?.mark === '~' && /edited since it was frozen/.test(unsealed.get(ALLOC)?.detail ?? '') && unsealed.get(SUB)?.mark === '~',
    'an allocation edited after the freeze no longer hashes: the allocation and submission rows go partial',
    `${unsealed.get(ALLOC)?.mark}: ${unsealed.get(ALLOC)?.detail} | ${unsealed.get(SUB)?.mark}`);
  swapped.digest = fd(harnessIdentity(swapped));
  writeFileSync(hp, JSON.stringify(swapped));
  const resealed = run(a).rows.get(ALLOC);
  check(resealed?.mark === '~' && /no longer yields the frozen cells/.test(resealed?.detail ?? ''),
    '... and resealed over the edit, the totals still match and the rule applied to the matrix does not yield the cells',
    `${resealed?.mark}: ${resealed?.detail}`);
  rmSync(a, { recursive: true, force: true });

  // The tasks object the allocation was taken over (audit §259): the one the frozen
  // tasks object supersedes is held, the rule reproducing the cells; any other is
  // partial, and so is the superseded one once the tasks object no longer records
  // superseding it. Neither field is identity, so no digest moves.
  const tasksNow = JSON.parse(readFileSync(join(ROOT, 'catalog', 'tasks-0.9.json'), 'utf8'));
  const harnessNow = JSON.parse(readFileSync(join(ROOT, 'catalog', 'harness-0.9.json'), 'utf8'));
  if (tasksNow.supersedes && harnessNow.allocation?.matrix_from === `tasks@${tasksNow.supersedes.digest}`) {
    check(rows0.get(ALLOC)?.mark === '+' && rows0.get(ALLOC)?.detail.includes(`(taken over tasks@${tasksNow.supersedes.digest}, which it supersedes)`),
      'an allocation taken over the tasks object the frozen one supersedes is held, and says so', `${rows0.get(ALLOC)?.mark}: ${rows0.get(ALLOC)?.detail}`);
  }
  const m = fixture();
  const mp = join(m, 'catalog', 'harness-0.9.json');
  const other = JSON.parse(readFileSync(mp, 'utf8'));
  other.allocation.matrix_from = 'tasks@0123456789abcdef';
  writeFileSync(mp, JSON.stringify(other));
  const elsewhere = run(m).rows.get(ALLOC);
  check(elsewhere?.mark === '~' && /the allocation was taken over tasks@0123456789abcdef/.test(elsewhere?.detail ?? ''),
    'an allocation taken over a tasks object the frozen one neither is nor supersedes goes partial', `${elsewhere?.mark}: ${elsewhere?.detail}`);
  rmSync(m, { recursive: true, force: true });
  if (tasksNow.supersedes && harnessNow.allocation?.matrix_from === `tasks@${tasksNow.supersedes.digest}`) {
    const u = fixture();
    const tp = join(u, 'catalog', 'tasks-0.9.json');
    const unlinked = JSON.parse(readFileSync(tp, 'utf8'));
    delete unlinked.supersedes;
    writeFileSync(tp, JSON.stringify(unlinked));
    const orphan = run(u).rows.get(ALLOC);
    check(orphan?.mark === '~' && /the allocation was taken over tasks@/.test(orphan?.detail ?? ''),
      '... and the superseded one goes partial once the tasks object no longer records superseding it', `${orphan?.mark}: ${orphan?.detail}`);
    rmSync(u, { recursive: true, force: true });
  }

  // The ladder: steps that moved since the registry froze them. The registry
  // row reads §6.4 before the steps, so this fixture carries the specification.
  const l = fixture();
  mkdirSync(join(l, 'docs'), { recursive: true });
  cpSync(join(ROOT, 'docs', 'AOI-spec-0.9.md'), join(l, 'docs', 'AOI-spec-0.9.md'));
  const lbase = run(l).rows;
  check(lbase.get(REG)?.mark === '+' && lbase.get(LADDER)?.mark === '+',
    'with the specification laid, the registry and ladder rows both start held', `${lbase.get(REG)?.mark}: ${lbase.get(REG)?.detail} | ${lbase.get(LADDER)?.mark}`);
  const lp = join(l, 'ladder', 'steps.json');
  const steps = JSON.parse(readFileSync(lp, 'utf8'));
  steps.steps[0].probe = 'moved';
  writeFileSync(lp, JSON.stringify(steps, null, 2));
  const lrows = run(l).rows;
  check(lrows.get(LADDER)?.mark === '~' && /no longer hashes to the steps registry@/.test(lrows.get(LADDER)?.detail ?? '')
    && lrows.get(REG)?.mark === '~' && /ladder\/steps\.json no longer hashes/.test(lrows.get(REG)?.detail ?? ''),
    'steps that moved after the registry froze them: the ladder row and the registry row go partial',
    `${lrows.get(LADDER)?.mark}: ${lrows.get(LADDER)?.detail} | ${lrows.get(REG)?.mark}: ${lrows.get(REG)?.detail}`);
  rmSync(l, { recursive: true, force: true });

  const g = fixture();
  rmSync(join(g, 'catalog', 'harness-0.9.json'));
  const gone = run(g).rows;
  check(gone.get(SUB)?.mark === '-' && gone.get(ALLOC)?.mark === '-',
    'without the harness object the submission and allocation rows are absent — the rows read',
    `${gone.get(SUB)?.mark}: ${gone.get(SUB)?.detail} | ${gone.get(ALLOC)?.mark}: ${gone.get(ALLOC)?.detail}`);
  rmSync(g, { recursive: true, force: true });
}

// ---- the transfer functions: B's knots and F's slope, frozen at Stage 5 (audit §271) ------
//
// The values §12 Stage 5 sets are frozen as an extension of the registry the runs
// stamped. The row holds where that object hashes, extends the latest registry and
// the record it was frozen from still hashes to what it names; each of the three
// controls breaks one of those.
{
  const TRANSFER = 'transfer functions';
  const held = baseline.rows.get(TRANSFER);
  check(held?.mark === '+' && /registry-stage5@[0-9a-f]{16}, extending registry@[0-9a-f]{16}: B's knots [0-9.]+ \/ [0-9.]+; F's slope not set/.test(held?.detail ?? ''),
    'the transfer row holds the Stage 5 registry: B\'s knots and F\'s state, extending the registry', `${held?.mark}: ${held?.detail}`);

  const r = fixture();
  const rec = join(r, 'corpus', 'stage-5-0.9.json');
  writeFileSync(rec, readFileSync(rec, 'utf8') + ' ');
  const moved = run(r).rows.get(TRANSFER);
  check(moved?.mark === '~' && /no longer hashes to the record the values were frozen from/.test(moved?.detail ?? ''),
    'a Stage 5 record edited after the freeze: the transfer row goes partial', `${moved?.mark}: ${moved?.detail}`);
  rmSync(r, { recursive: true, force: true });

  const v = fixture();
  const obj = join(v, 'catalog', 'registry-stage5-0.9.json');
  const f = JSON.parse(readFileSync(obj, 'utf8'));
  f.values.B.lower_knot += 1;
  writeFileSync(obj, JSON.stringify(f, null, 2));
  const edited = run(v).rows.get(TRANSFER);
  check(edited?.mark === '~' && /does not hash to registry-stage5@/.test(edited?.detail ?? ''),
    'a knot edited in the frozen object: the transfer row goes partial', `${edited?.mark}: ${edited?.detail}`);
  rmSync(v, { recursive: true, force: true });

  const n = fixture();
  rmSync(join(n, 'catalog', 'registry-stage5-0.9.json'));
  const none = run(n).rows.get(TRANSFER);
  check(none?.mark === '-' && /no catalog\/registry-stage5-0\.9\.json freezes them/.test(none?.detail ?? ''),
    'without the Stage 5 registry the transfer row is absent and names the tool that writes it', `${none?.mark}: ${none?.detail}`);
  rmSync(n, { recursive: true, force: true });
}

rmSync(base, { recursive: true, force: true });

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
