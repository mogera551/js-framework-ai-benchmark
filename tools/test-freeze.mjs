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
];
const TASK_FILES = ['task.json', 'injections.json'];
const TASK_SUBFILES = [['pairs', 'in-class.json'], ['pairs', 'inequivalent.json']];

function fixture() {
  const d = mkdtempSync(join(tmpdir(), 'aoi-freeze-'));
  for (const rel of NEEDED) {
    const from = join(ROOT, rel);
    if (!existsSync(from)) continue;
    const to = join(d, rel);
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to, { recursive: true });
  }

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
  return d;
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
  { member: 'hint-ladder parameters', artifact: 'ladder/steps.json', from: '~', to: '-' },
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
    cpSync(join(ROOT, 'tasks'), join(d, 'tasks'), { recursive: true });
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
  check(base.get(REG)?.mark === '+' && /registry@[0-9a-f]{16}: §6\.4 of docs\/AOI-spec-0\.9\.md verified/.test(base.get(REG)?.detail ?? ''),
    'the registry row holds registry@v, §6.4\'s text verified', `${base.get(REG)?.mark}: ${base.get(REG)?.detail}`);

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

rmSync(base, { recursive: true, force: true });

console.log(`\n${ran} checks, ${failures} failing`);
process.exit(failures ? 1 : 0);
