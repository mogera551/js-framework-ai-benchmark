#!/usr/bin/env node
// The publication tool's checks (tools/score/publish.mjs and tools/score/views/):
// the named states, the framework grain, and §2.3's trace predicates, over small
// records whose answers are worked out by hand.
import { state, isState, overPoints, pointsByFramework, dist, ladderLive } from './score/views/common.mjs';
import { detections, r1Gap, ladderSteps, submissionAndGreen } from './score/views/trace-rows.mjs';

let ran = 0;
let failed = 0;
function check(ok, name, detail = '') {
  ran += 1;
  if (!ok) { failed += 1; console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`); }
}

// ---- states and the framework grain ---------------------------------------------------
const s = state('notDefined', 'why');
check(isState(s) && s.state === 'not defined' && s.reason === 'why', 'a state carries its name and reason');
check(!isState(0) && !isState(null) && !isState({ value: 1 }), 'a number or a value object is not a state');

const pts = new Map([['m1', [1, 2]], ['m2', [3]]]);
const v = overPoints(pts, (rs) => rs.length);
check(v.value === 1.5 && Math.abs(v.between_model_sd - Math.SQRT1_2) < 1e-12, 'the framework value is the mean over points with the between-model sd');
const nd = overPoints(pts, (rs) => (rs.length === 1 ? null : 1), { why: 'empty' });
check(isState(nd) && nd.state === 'not defined' && /1 of the framework's 2 points/.test(nd.reason), 'a point without a value leaves the framework without one, and says how many');
const zs = overPoints(pts, () => state('zeroByConstruction', 'x'));
check(isState(zs) && zs.state.startsWith('zero by construction'), 'a state every point shares is the framework\'s');

const d = dist([3, 1, 2, 4]);
check(d.n === 4 && d.min === 1 && d.max === 4 && d.median === 2.5 && d.mean === 2.5, 'a distribution summary');

// ---- §2.3's trace predicates ----------------------------------------------------------
const step = { type: 'agent.step' };
const snap = (i) => ({ type: 'artifact.snapshot', submission_index: i });
const accept = (i, failing, green = failing === 0) => ({ type: 'exec.accept', submission_index: i, green, core: [...Array(4)].map((_, k) => ({ test_id: `t${k}`, passed: k >= failing })) });
const run = (events, extra = {}) => ({ events: [...events, { type: 'run.end' }], knobs: { N_idle: 10, N_stall: 3 }, hints: [], cond: 'c2', type: 'Generation', ...extra });

let r = run([...Array(10)].map(() => step));
check(detections(r).idle === 1 && detections(r).stall === 0, 'ten agent steps without a submission are one idle detection');
r = run([...Array(9)].map(() => step));
check(detections(r).idle === 0, 'nine are none');
r = run([...Array(25)].map(() => step));
check(detections(r).idle === 2, 'twenty-five are two: the counter restarts at each detection');
r = run([...Array(9)].map(() => step).concat([snap(1), accept(1, 2)], [...Array(9)].map(() => step)));
check(detections(r).idle === 0, 'a submission restarts the idle count');
r = run([...Array(10)].map(() => ({ type: 'retrieval.query' })).concat([{ type: 'retrieval.results' }]));
check(detections(r).idle === 1, 'a search is an agent step; its results are the harness\'s');
r = run([snap(1), accept(1, 2), snap(2), accept(2, 2), snap(3), accept(3, 3), snap(4), accept(4, 3)]);
check(detections(r).stall === 1, 'three consecutive submissions that do not shrink the distance from their predecessor\'s are one stall detection');
r = run([snap(1), accept(1, 2), snap(2), accept(2, 2), snap(3), accept(3, 3), snap(4), accept(4, 2)]);
check(detections(r).stall === 0, 'the comparison is with the immediate predecessor, not the running minimum: 3 → 2 shrinks');
r = run([snap(1), accept(1, 2), snap(2), accept(2, 1), snap(3), accept(3, 1), snap(4), accept(4, 0)]);
check(detections(r).stall === 0, 'a shrinking submission restarts the stall count, and green closes the domain');
r = run([snap(1), accept(1, 0), ...[...Array(12)].map(() => step)]);
check(detections(r).idle === 0, 'past the first green neither trigger fires');

// ---- rows over hand-built points ------------------------------------------------------
const mk = (fw, model, o) => ({ framework: fw, model: { name: model }, cond: 'c2', type: 'Trap', level: 'L1', hints: [], green: true, submitted: true, submissions: [], events: [], status: 'green', stop_reason: null, knobs: { n_sub: 10 }, ...o });
const runs = [
  mk('react', 'a', { hints: [{ step: 1, kind: 'idle', at: 0 }], green: true }),
  mk('react', 'a', { hints: [{ step: 1, kind: 'idle', at: 0 }], green: false, status: 'not_green' }),
  mk('react', 'b', { hints: [{ step: 2, kind: 'idle', at: 0 }], green: true }),
  mk('react', 'b', {}),
];
const g = r1Gap(runs).frameworks.react;
check(g.value === 0.75 && g.k === 2 && g.n === 3, 'R1_gap: the mean over points of the green share among hinted trap runs (½ and 1)', JSON.stringify(g));
const onlyOne = r1Gap(runs.filter((x) => !(x.model.name === 'b' && x.hints.length))).frameworks.react;
check(isState(onlyOne) && onlyOne.state === 'not defined', 'R1_gap: a point with no hinted trap run leaves the framework not defined');
const ls = ladderSteps(runs).frameworks.react.c2;
check(ls.n === 4 && ls.shares[0].value === 0.25 && ls.shares[1].value === 0.5 && ls.shares[2].value === 0.25, 'ladder steps: shares of the highest step per point, averaged', JSON.stringify(ls.shares));
check(ladderLive({ cond: 'c3', type: 'Trap' }) && !ladderLive({ cond: 'c2', type: 'Comprehension' }) && !ladderLive({ cond: 'c0', type: 'Generation' }), 'the ladder is live under C2 and C3 in code tasks only');

const sg = submissionAndGreen([
  mk('vue', 'a', { type: 'Generation', submissions: [{ accept: { green: true } }, { accept: { green: false } }], green: false, status: 'not_green' }),
  mk('vue', 'a', { type: 'Generation', stop_reason: 'harness_fault', status: 'aborted', green: false, submitted: false }),
  mk('vue', 'b', { type: 'Generation', submissions: [...Array(10)].map(() => ({ accept: { green: false } })), green: false, status: 'not_green' }),
  mk('vue', 'b', { type: 'Generation', submissions: [{ accept: { green: true } }] }),
]).frameworks.vue.units['Generation L1|c2'];
check(sg.submitted.value === 0.75 && sg.green.value === 0.25, 'submission and green shares, the mean over points', JSON.stringify([sg.submitted, sg.green]));
check(sg.green_at_an_intermediate_index_not_at_the_highest.k === 1, 'a run green at an intermediate index and not at its end is counted');
check(sg.unaided_ended_by_the_submission_cap_without_green.k === 1, 'the cap-ended unaided run is counted');
check(sg.harness_fault.aborted === 1 && sg.harness_fault.green_after_the_verdict === 0, 'harness_fault runs are counted by how they ended');

// ---- the scanner's counterfactuals (gate evidence) -------------------------------------
const { withoutHoldout, withoutLineSequence, boundaryResidue } = await import('./score/views/gate-rows.mjs');
const { isFormattingOnly, linesWithOffsets } = await import('./score/lib/formatting.mjs');
const L = (t) => linesWithOffsets(t);
// A re-spacing inside a string: not formatting-only as registered (the hold-out keeps the
// quoted whitespace), formatting-only once the hold-out is dropped.
let A = 'const s = "a b";'; let B = 'const s = "a  b";';
let aE = [[10, 15]]; let bE = [[10, 16]];
check(isFormattingOnly(L(A), aE, L(B), bE) === false && withoutHoldout(L(A), aE, L(B), bE) === true, 'the hold-out decides a re-spacing inside a quoted region');
// A join of two non-blank lines: outside the class as registered, inside it once joined.
A = 'f(a,\nb);'; B = 'f(a,b);';
check(isFormattingOnly(L(A), [], L(B), []) === false && withoutLineSequence(L(A), [], L(B), []) === true, 'the line-sequence limb decides a join of non-blank lines');
// Re-spacing around an operator: formatting-only, and a gap between tokens opened.
A = 'x=a+b;'; B = 'x = a + b;';
check(isFormattingOnly(L(A), [], L(B), []) === true && boundaryResidue(L(A), [], L(B), []) === true, 'a gap opened between tokens is the over-classification residue');
// Re-indentation alone: formatting-only, no interior gap moves.
A = '  return x;'; B = '    return x;';
check(isFormattingOnly(L(A), [], L(B), []) === true && boundaryResidue(L(A), [], L(B), []) === false, 'indentation alone is not the residue');

// ---- Spearman with ties ----------------------------------------------------------------
const { spearman } = await import('./score/views/score-rows.mjs');
const sp = spearman([1, 2, 3, 4, 5], [2, 4, 6, 8, 10]);
check(Math.abs(sp.rho - 1) < 1e-12 && sp.ci95[1] <= 1, 'Spearman: a monotone pair has ρ = 1');
const tied = spearman([1, 1, 2, 2], [1, 2, 3, 4]);
check(Math.abs(tied.rho - 0.894427191) < 1e-6, 'Spearman: ties take average ranks', String(tied.rho));

// ---- the scaffold prose (L844) ---------------------------------------------------------
const { scriptProse, fileProse } = await import('./score/views/prose-rows.mjs');
const sp1 = scriptProse('// a comment\nconst a = "two words"; const b = "one"; /* block */');
check(sp1.comments.length === 2 && sp1.strings.length === 1 && sp1.strings[0] === 'two words', 'prose: every comment, and only the strings holding whitespace', JSON.stringify(sp1));
check(fileProse('src/app.css', '/* x */ a { color: red }').comments.length === 1, 'prose: a stylesheet\'s comments');
check(fileProse('index.html', '<!-- note --><div title="a b"></div>').comments.length === 1, 'prose: markup comments (attribute strings are not read)');
check(fileProse('_gitignore', '# logs\nnode_modules\n').comments.length === 1, 'prose: an ignore file\'s # comments');
check(fileProse('src/a.png', '') === null, 'prose: a file type with no reading is named, not guessed');

// ---- §4.1's disclosed selection properties (L823, L840) ----------------------------------
const { selectionProperties } = await import('./score/views/r-rows.mjs');
const pool = [
  { norm: 'n-a', level: 'L1' }, { norm: 'n-a', level: 'L2' },
  { norm: 'n-b', level: 'L1' }, { norm: 'n-b', level: 'L2' },
];
const props = selectionProperties(pool, 2, [{ norm: 'n-a', level: 'L1' }, { norm: 'n-b', level: 'L2' }]);
check(props.tied_on_keys_1_to_4 === 2 && props.key5_settled_pairs.length === 2, 'key 5: an exchange of two norms\' levels ties on keys 1–4, and key 5 settles both pairs', JSON.stringify(props));
check(props.m_with_one_less_level === 2, 'key 1\'s trade: one level fewer still holds both norms at L1', String(props.m_with_one_less_level));
const solo = selectionProperties([{ norm: 'n-a', level: 'L1' }, { norm: 'n-b', level: 'L2' }], 2, [{ norm: 'n-a', level: 'L1' }, { norm: 'n-b', level: 'L2' }]);
check(solo.tied_on_keys_1_to_4 === 1 && solo.key5_settled_pairs.length === 0, 'key 5 settles nothing where no candidate ties');

// ---- the renderer ------------------------------------------------------------------------
const { cell } = await import('./score/render-publication.mjs');
check(cell({ state: 'not defined', reason: 'r' }) === '*not defined*: r', 'render: a state is its name and reason, never a number');
check(cell({ value: 0.5, between_model_sd: 0.1, k: 3, n: 6 }) === '0.5 (sd 0.1) [3/6]', 'render: a value with its sd and pooled count');

// ---- §12 Stage 5's confirmations and its registry extension (audit §271) -----------------
const { pairValue } = await import('./score/views/stage5-rows.mjs');
const { pairTest } = await import('./lib/non-degeneracy.mjs');
const ctx5 = { rows: { n_K: 5, n_T: 5 }, settled: { doc_open_token_knots: { x_floor: 0, x_cap: 20000 } } };
const cellRun = (extra) => ({ type: 'Modification', level: 'L3', cond: 'c2', green: true, submitted: true, opens: [], last: { accept: { new_regressions: [] } }, hints: [], ...extra });
const opened = (tokens) => cellRun({ opens: [{ tokens }] });
check(pairValue('K_ctx', 'Modification L3', 'c2', {}, [0, 0, 10000, 20000, 40000].map(opened), ctx5) === 50,
  'K_ctx: the median doc.open total of the green runs on the context knots (10,000 of 20,000 is 50 points)');
check(pairValue('K_ctx', 'Modification L3', 'c2', {}, [0, 0, 0, 0].map(opened), ctx5) === null, 'K_ctx: under n_K green runs the floor removes the point');
const reg = (k) => cellRun({ last: { accept: { new_regressions: k ? ['t1'] : [] } } });
check(pairValue('V_reg', 'Modification L3', 'c2', {}, [reg(1), reg(0), reg(0), reg(0), reg(0)], ctx5) === 80, 'V_reg: 100(1 − p) over the submitted runs\' last acceptance');
check(pairValue('V_reg', 'Modification L3', 'c2', {}, [reg(1), reg(0), cellRun({ submitted: false }), reg(0), reg(0)], ctx5) === null, 'V_reg: under n_T submitted runs the floor removes the point');
check(pairTest([100, 100, 100, 100, 100], { d_min: 5, d_near: 10 }).state === 'excluded' && pairTest([66.7, 66.7, 66.7, 66.7, 66.7], { d_min: 5, d_near: 10 }).state === 'not-near-top',
  'the test excludes a constant pair at the top and keeps a constant one below the band (K\'s touch side at 0.9)');
const { stage5RegistryIdentity } = await import('./lib/stage5-registry.mjs');
const { frozenDigest } = await import('./lib/frozen-digest.mjs');
const obj = { version: '0.9', extends: { stem: 'registry', digest: 'ef3852f8a1966801', path: 'x' }, values: { B: { lower_knot: 375, upper_knot: 750 }, F: { slope: null } }, sources: { a: 1 } };
const d0 = frozenDigest(stage5RegistryIdentity(obj));
check(d0 === frozenDigest(stage5RegistryIdentity({ ...obj, sources: { a: 2 }, frozen_at_utc: 'later' })), 'the Stage 5 registry\'s identity leaves its provenance out');
check(d0 !== frozenDigest(stage5RegistryIdentity({ ...obj, values: { ...obj.values, B: { lower_knot: 376, upper_knot: 752 } } })), 'a knot moved is another Stage 5 registry');
check(d0 !== frozenDigest(stage5RegistryIdentity({ ...obj, extends: { ...obj.extends, digest: '944ab5961d127e11' } })), 'an extension of another registry is another object');

// ---- §2.4's publication set: a run's side is read off its task's split (audit §272) -----
{
  const { sideOf, runSides, sourceLicences, unlicensedRepositories } = await import('./score/views/publication-set.mjs');
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const m = { variant_split: { public: ['variants/v1.md'], held_out: ['variants/v2.md'] } };
  check(sideOf(m, 'v1') === 'public' && sideOf(m, 'v2') === 'held_out' && sideOf(m, 'v3') === null, 'a variant is on the side its task\'s split names, and on none where neither names it');
  const swapped = { variant_split: { public: ['variants/v2.md'], held_out: ['variants/v1.md'] } };
  check(sideOf(swapped, 'v2') === 'public', 'the side follows the split, not the file name');
  // 1.1 rotated v2 onto the public side and kept 0.9's split beside it (audit §322).
  const rotated = { variant_split: { public: ['variants/v1.md', 'variants/v2.md'], held_out: ['variants/v3.md'], as_frozen_at_0_9: { public: ['variants/v1.md'], held_out: ['variants/v2.md'] } } };
  check(sideOf(rotated, 'v2', '0.9') === 'held_out' && sideOf(rotated, 'v3', '0.9') === null, "0.9's runs are read against the split 0.9 froze");
  check(sideOf(rotated, 'v2', '1.1') === 'public' && sideOf(rotated, 'v3', '1.1') === 'held_out' && sideOf(rotated, 'v2') === 'public', "a later version's runs are read against the split as it stands");
  check(sideOf(m, 'v2', '0.9') === 'held_out', "a task 1.1 did not rotate has one split, which 0.9's runs read");
  const root = mkdtempSync(join(tmpdir(), 'aoi-pubset-'));
  try {
    for (const [id, man] of [['t-a', m], ['t-b', swapped]]) { mkdirSync(join(root, 'tasks', id), { recursive: true }); writeFileSync(join(root, 'tasks', id, 'task.json'), JSON.stringify(man)); }
    const run = (task, variant, model = 'm1') => ({ file: `${task}.${variant}.json`, task, variant, model: { name: model }, header_variant: 'public' });
    const s = runSides([run('t-a', 'v1'), run('t-a', 'v2'), run('t-b', 'v1', 'm2'), run('t-b', 'v2', 'm2')], { root });
    check(s.public === 2 && s.held_out === 2 && s.perModel.m1.public === 1 && s.perModel.m2.held_out === 1,
      'the sides are counted per model over each run\'s own task', JSON.stringify(s));
    check(s.mislabelled === 2, 'a held-out run whose header says "public" is counted, and a public one is not', String(s.mislabelled));
    let refused = null;
    try { runSides([run('t-a', 'v3')], { root }); } catch (e) { refused = e.message; }
    check(/neither side/.test(refused ?? ''), 'a run whose variant neither side names is refused, not put on a side', refused);
  } finally { rmSync(root, { recursive: true, force: true }); }
  const lic = sourceLicences({ repositories: [{ licence: 'CC-BY-4.0' }, { licence: 'MIT' }, { licence: 'MIT' }, { licence: 'unstated — no file' }, { licence: 'unstated' }] });
  check(lic['CC-BY-4.0'] === 1 && lic.MIT === 2 && lic.unstated === 2, 'an unstated licence is counted as unstated whatever its note says', JSON.stringify(lic));
  const un = unlicensedRepositories({ repositories: [{ repo: 'o/a', licence: 'unstated — x' }, { repo: 'o/a', licence: 'unstated' }, { repo: 'o/b', licence: 'MIT' }] });
  check(JSON.stringify(un) === '["o/a"]', 'a repository pinned at two versions with no licence is one repository', JSON.stringify(un));
}

void pointsByFramework;
console.log(`${ran} checks, ${failed} failed`);
process.exit(failed ? 1 : 0);
