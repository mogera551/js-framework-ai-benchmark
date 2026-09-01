#!/usr/bin/env node
// The run harness of §2.2 — phase 1: the plumbing, driven by stubs.
//
//   node tools/harness.mjs <task-id> <framework> [--driver stub-green|stub-stall|stub-idle|anthropic]
//        [--condition pull|c1] [--tau 8000] [--variant v1] [--trial 1] [--seed 0]
//        [--out traces/runs/<task>.<fw>.<driver>.json] [--work <dir>] [--keep]
//        [--n-sub 6] [--run-limit 40] [--n-stall 2] [--n-idle 10]
//
// WHAT THIS IS, AND WHAT IT IS NOT. §12 Stage 3 lists the harness among what
// no stage had built: the loop that executes an agent against a task under a
// condition, emits the §2.2 event stream, applies the hint ladder on
// no-progress, snapshots artifacts and runs the acceptance gates. This file is
// that loop. What it is NOT, yet, is a caller of any model: the drivers here
// are stubs — deterministic agents that exercise every branch of the plumbing
// (a run that goes green, a run that stalls into the ladder, a run that idles)
// at a cost of zero. A model driver is phase 2, and the SPEND VALVE below
// refuses it until a cap is set deliberately.
//
// THE KNOBS ARE STANDING IN FOR REGISTERED VALUES, AND SAY SO. n_sub, N_stall,
// N_idle and run_limit are §6.4 rows, re-derived on the Stage 4 pilot's
// observed distribution (§2.3) — which is circular until a pilot runs, and
// §2.3 resolves the circle by calibrating them FROM the pilot this harness
// exists to serve. The defaults below are conservative stand-ins so that the
// plumbing can run at all; every trace stamps the values it ran under (in
// components.harness via this file's version), and no stand-in is a
// registered value.
//
// DECISIONS PHASE 1 TAKES, RECORDED HERE RATHER THAN ASSUMED:
//   - Under C1 (tau > 0) the push bundle enters the driver's CONTEXT and emits
//     no event: §2.2 ranges doc.open over documents the agent opens, and the
//     agent opened nothing; run.condition.tau names the condition. The
//     framework's scaffold documentation is removed from the working tree
//     under C1, which is §3.1's own sentence.
//   - Checkpoints are emitted at every submission, at every hint, and at run
//     end (§2.2), each carrying a fresh build + core run; all are marked
//     evidential, the narrowing being §6.1 calibration this stage cannot do.
//   - The ladder injects steps 1..3 in order and nothing after (§2.3). Steps
//     2 and 3 fill {observed}/{theme} from the catalog for the task's norm
//     (targets_norm, or turns_on_norm where a task turns one on); a task with
//     no norm can only receive step 1, and further detections inject nothing.
//
// A TRACE THAT DOES NOT VALIDATE IS REFUSED. §12: "the harness rejects a trace
// that is not a trace of the frozen schema". After every run this file hands
// its own output to tools/validate-trace.mjs and exits non-zero if the
// validator does, renaming the file so nothing downstream reads it as a trace.

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, mkdtempSync, rmSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { load, rank, VERSION as RETRIEVER } from './retrieve.mjs';
import { take, promptFor } from './push-bundle.mjs';
import { countTokens, VERSION as TOKENIZER } from './tokenizer.mjs';
import { VERSION as JUDGE, parser } from './judge.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

export const RULE = {
  n_sub: 6,
  run_limit: 40,
  n_stall: 2,
  n_idle: 10,
  _stand_ins: '§6.4 registers these four and §2.3 re-derives them on the Stage 4 pilot. These are conservative stand-ins so the plumbing can run; a trace records the harness version, and the version moves with them.',
  stall: 'N_stall consecutive submissions whose passed set adds nothing over the best so far',
  idle: 'N_idle consecutive agent invocations without a submission',
  ladder: 'steps 1..3 in order, nothing after exhaustion (§2.3); a task with no norm can only receive step 1',
  c1: 'the bundle enters the context and emits no event; scaffold documentation is removed from the tree (§3.1)',
};

/** The version: this file's token stream plus the rule, comments and layout out. */
async function versionOfSelf() {
  const T = await parser();
  const src = readFileSync(fileURLToPath(import.meta.url), 'utf8');
  const sf = T.createSourceFile('harness.mjs', src, T.ScriptTarget.ES2022, false, T.ScriptKind.JS);
  const tokens = [];
  const walk = (n) => {
    if (n.kind === T.SyntaxKind.JSDoc) return;
    const kids = n.getChildren(sf);
    if (kids.length === 0) { const t = n.getText(sf); if (t) tokens.push(t); return; }
    for (const k of kids) walk(k);
  };
  walk(sf);
  return createHash('sha256').update(JSON.stringify([RULE, tokens.join(' ')])).digest('hex').slice(0, 16);
}

const sha = (text) => createHash('sha256').update(text).digest('hex');

function sh(cmd, cwd) {
  const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: 600000, maxBuffer: 32 * 1024 * 1024 });
  return {
    status: r.status === null ? 1 : r.status,
    tail: `${r.stdout ?? ''}${r.stderr ?? ''}`.split(LF).slice(-12).join(LF).trim().slice(0, 1500),
  };
}

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.angular', '.svelte-kit', '.vite', '__core__', 'out', '.output']);
function walkTree(dir, prefix = '') {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(e.name)) continue;
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walkTree(join(dir, e.name), rel));
    else if (e.isFile()) out.push(rel);
  }
  return out.sort();
}
function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) {
    const a = join(from, e.name);
    const b = join(to, e.name);
    if (e.isDirectory()) copyDir(a, b);
    else if (e.isFile()) copyFileSync(a, b);
  }
}
function readTreeTexts(dir) {
  const out = {};
  for (const rel of walkTree(dir)) out[rel] = readFileSync(join(dir, rel), 'utf8');
  return out;
}

// ---- the spend valve --------------------------------------------------------------
//
// A paid driver may not start without a cap, and the cap is set deliberately —
// AOI_SPEND_CAP_USD in the environment, or cap_usd in tools/run-ledger.json —
// never defaulted. The stub drivers cost nothing and do not consult it. The
// valve exists NOW, before any driver can spend, because a stop built after
// the first overrun is a record of the overrun.
function spendValve(driver) {
  if (driver.startsWith('stub-')) return;
  const ledgerPath = join(ROOT, 'tools', 'run-ledger.json');
  const ledger = existsSync(ledgerPath) ? JSON.parse(readFileSync(ledgerPath, 'utf8')) : {};
  const cap = Number(process.env.AOI_SPEND_CAP_USD ?? ledger.cap_usd ?? NaN);
  if (!Number.isFinite(cap) || cap <= 0) {
    console.error(`REFUSED: driver "${driver}" can spend, and no spend cap is set. Set AOI_SPEND_CAP_USD or cap_usd in tools/run-ledger.json — deliberately, not by default.`);
    process.exit(3);
  }
  const spent = Number(ledger.spent_usd ?? 0);
  if (spent >= cap) {
    console.error(`REFUSED: the ledger records $${spent} spent against a cap of $${cap}.`);
    process.exit(3);
  }
  console.error(`REFUSED: driver "${driver}" is phase 2 — no model driver is implemented yet. The valve you just passed is the one that will guard it.`);
  process.exit(3);
}

// ---- the drivers ------------------------------------------------------------------
//
// A driver is a generator: it yields actions and receives observations. The
// harness owns every event; a driver never touches the trace. These three are
// the plumbing's negative and positive controls in agent form.
const DRIVERS = {
  // Writes the reference implementation and submits: the run that should end
  // green, gates and all.
  'stub-green': function* (view) {
    yield { tool: 'write', files: view.reference() };
    yield { tool: 'submit' };
  },
  // Submits junk until two hints have arrived, then writes the reference: the
  // run that exercises stall detection, the ladder order, and recovery.
  'stub-stall': function* (view) {
    let i = 0;
    let obs = null;
    while ((obs?.hints ?? []).length < 2 && (obs?.submissions ?? 0) < view.rule.n_sub - 1) {
      // Valid but useless: a stall is the CORE not advancing, and an edit that
      // broke the build would smear the boot gate across every checkpoint.
      obs = yield { tool: 'write', files: { [`src/idle-${i}.ts`]: `export const nothing${i} = ${i};${LF}` } };
      obs = yield { tool: 'submit' };
      i += 1;
    }
    obs = yield { tool: 'write', files: view.reference() };
    yield { tool: 'submit' };
  },
  // Opens a doc_id the sealed corpus does not hold: the run the harness must
  // ABORT rather than serve, and whose trace must still validate.
  'stub-bad-open': function* () {
    yield { tool: 'open', doc_id: 'nowhere@0.0.0/README.md' };
  },
  // Reads without ever submitting: the run that exercises idle detection and
  // the run-end checkpoint of a run that never submitted.
  'stub-idle': function* (view) {
    let obs = null;
    let i = 0;
    while ((obs?.hints ?? []).length < 1 && i < view.rule.run_limit - 2) {
      obs = yield { tool: 'read', file: 'package.json' };
      i += 1;
    }
  },
};

// ---- the run ---------------------------------------------------------------------
async function main() {
  const positional = args.filter((a, i) => !a.startsWith('--') && (i === 0 || !args[i - 1].startsWith('--')));
  const [taskId, framework] = positional;
  const driverName = flag('--driver', 'stub-green');
  if (!taskId || !framework) {
    console.error('usage: node tools/harness.mjs <task-id> <framework> [--driver stub-green|stub-stall|stub-idle] [--condition pull|c1] ...');
    process.exit(2);
  }
  spendValve(driverName);
  const driver = DRIVERS[driverName];
  if (!driver) { console.error(`no driver "${driverName}"`); process.exit(2); }

  const rule = {
    n_sub: Number(flag('--n-sub', RULE.n_sub)),
    run_limit: Number(flag('--run-limit', RULE.run_limit)),
    n_stall: Number(flag('--n-stall', RULE.n_stall)),
    n_idle: Number(flag('--n-idle', RULE.n_idle)),
  };
  const condition = flag('--condition', 'pull');
  const tau = condition === 'c1' ? Number(flag('--tau', 8000)) : 0;
  const variant = flag('--variant', 'v1');
  const trial = Number(flag('--trial', 1));
  const seed = Number(flag('--seed', 0));

  const specPath = join(ROOT, 'tools', 'pair-specs', `${framework}.${taskId}.json`);
  if (!existsSync(specPath)) {
    console.error(`no ${specPath} — the harness runs the tasks the pair specs can scaffold`);
    process.exit(2);
  }
  const spec = JSON.parse(readFileSync(specPath, 'utf8'));
  const manifest = JSON.parse(readFileSync(join(ROOT, 'tasks', taskId, 'task.json'), 'utf8'));
  const corpus = load();
  const catalog = JSON.parse(readFileSync(join(ROOT, 'catalog', 'core-norms.json'), 'utf8'));
  const admission = JSON.parse(readFileSync(join(ROOT, 'catalog', 'admission.json'), 'utf8'));
  const panel = JSON.parse(readFileSync(join(ROOT, 'catalog', 'panel.proposed.json'), 'utf8'));
  const fwVersion = (panel.proposed ?? []).find((f) => f.framework === framework)?.version ?? '?';
  const HARNESS = await versionOfSelf();

  // ---- scaffold -------------------------------------------------------------------
  const workRoot = flag('--work', tmpdir());
  mkdirSync(workRoot, { recursive: true });
  const work = mkdtempSync(join(workRoot, `aoi-run-${framework}-`));
  const proj = join(work, spec.project_dir || 'app');
  const fail = (why) => { console.error(`RUN NOT STARTED: ${why}`); process.exit(1); };

  let step = sh(spec.scaffold, work);
  if (step.status !== 0 || !existsSync(proj)) fail(`scaffold failed: ${step.tail.split(LF)[0]}`);

  // §3.1: under C1 the framework's scaffold documentation is removed from the
  // working tree. What the scaffold placed is what is there before the task is.
  const scaffoldDocs = walkTree(proj).filter((f) => /\.(md|mdx|txt)$/i.test(f));
  if (tau > 0) for (const f of scaffoldDocs) rmSync(join(proj, f), { force: true });

  if (spec.task.start_dir) copyDir(join(ROOT, spec.task.start_dir), proj);

  step = sh(spec.install, proj);
  if (step.status !== 0) fail(`install failed: ${step.tail.split(LF)[0]}`);
  if (spec.core_install) {
    step = sh(spec.core_install, proj);
    if (step.status !== 0) fail(`core install failed: ${step.tail.split(LF)[0]}`);
  }
  copyDir(join(ROOT, spec.task.core_dir), join(proj, '__core__'));
  copyFileSync(join(ROOT, spec.task.assertions), join(proj, '__core__', 'assertions.mjs'));
  if (spec.task.answer_dir) {
    for (const name of ['key.json', 'schema.json']) copyFileSync(join(ROOT, spec.task.answer_dir, name), join(proj, '__core__', name));
  }

  const REPORT = '__core__/report.json';
  function runCore() {
    const reportPath = join(proj, REPORT);
    try { rmSync(reportPath, { force: true }); } catch { /* not there */ }
    const r = sh(`${spec.core} --reporter=json --outputFile=${REPORT}`, proj);
    let assertions = [];
    if (existsSync(reportPath)) {
      try {
        const report = JSON.parse(readFileSync(reportPath, 'utf8'));
        assertions = (report.testResults ?? []).flatMap((file) =>
          (file.assertionResults ?? []).map((a) => ({ test_id: a.title ?? a.fullName, passed: a.status === 'passed' })));
      } catch { /* an unreadable report is an empty core, which green() below reads as not green */ }
    }
    return { status: r.status, assertions };
  }
  const runBuild = () => sh(spec.build, proj).status === 0;

  // new_regressions is measured against the tree the task hands over (§2.2),
  // so the baseline is that tree's passed set — and only a task that hands one
  // over has a baseline at all.
  let baseline = new Set();
  if (spec.task.start_dir) {
    runBuild();
    for (const a of runCore().assertions) if (a.passed) baseline.add(a.test_id);
  }

  // ---- the trace -------------------------------------------------------------------
  const events = [];
  const checkpoints = [];
  const trace = {
    schema: 'aoi-trace/0.6',
    run: {
      index_version: '0.6',
      task: { id: taskId, version: '0.6', variant: 'public' },
      framework: { name: framework, version: fwVersion },
      model: { name: 'stub', version: driverName },
      components: {
        harness: `harness@${HARNESS}`,
        corpus: corpus.version,
        retriever: RETRIEVER,
        catalog: catalog.catalog_version,
        tasks: '0.6',
        weights: 'none — §6.4 registers them and no artifact here carries them',
        registry: 'none — the calibration registry is not carried here',
        judge: JUDGE,
        tokenizer: TOKENIZER,
        mode: 'documented default development configuration (§3.6)',
      },
      condition: { tau, pull: condition === 'c1' ? 'none' : 'clean' },
      prompt_variant: variant,
      seed,
      trial,
    },
    events,
  };

  const prompt = promptFor(taskId, framework, variant);
  const bundle = tau > 0
    ? take(rank(prompt, corpus), corpus, tau, (d) => countTokens(d._text ?? '')).taken
        .map((t) => ({ doc_id: t.doc_id, text: corpus.documents.find((d) => d.doc_id === t.doc_id)?._text ?? '' }))
    : null;

  const byId = new Map(corpus.documents.map((d) => [d.doc_id, d]));
  const norm = manifest.targets_norm ?? manifest.turns_on_norm ?? null;
  const normWords = norm ? (admission.candidates ?? []).find((c) => c.id === norm) : null;
  const ladder = JSON.parse(readFileSync(join(ROOT, 'ladder', 'steps.json'), 'utf8'));

  function checkpoint(kind) {
    const buildOk = runBuild();
    const core = runCore().assertions;
    const cp = { kind, build_ok: buildOk, core_passed_any: core.some((a) => a.passed), evidential: true };
    checkpoints.push(cp);
    return { buildOk, core };
  }

  const hints = [];
  let ladderStep = 0;
  function inject(kind) {
    if (ladderStep >= 3) return null; // exhausted (§2.3): further detections inject nothing
    const next = ladderStep + 1;
    if (next > 1 && !normWords) return null; // steps 2 and 3 state the norm, and this task has none
    ladderStep = next;
    const s = ladder.steps.find((x) => x.step === ladderStep);
    const text = s.template
      .replace('{observed}', normWords?.observed ?? '')
      .replace('{theme}', normWords?.theme ?? '');
    events.push({ type: 'hint.given', ladder_step: ladderStep, kind });
    checkpoint('hint');
    hints.push({ step: ladderStep, kind, text });
    return text;
  }

  // ---- the loop --------------------------------------------------------------------
  let invocations = 0;
  let submissions = 0;
  let idleSince = 0;
  let stallCount = 0;
  let best = new Set();
  let lastGreen = false;
  let aborted = null;

  const view = {
    prompt,
    condition: trace.run.condition,
    bundle,
    rule,
    reference: () => readTreeTexts(join(ROOT, spec.task.reference_dir)),
  };
  const gen = driver(view);
  let obs;

  while (invocations < rule.run_limit) {
    const { value: action, done } = gen.next(obs);
    if (done || !action) break;
    invocations += 1;
    obs = { hints: hints.map((h) => h.text), submissions };

    if (action.tool === 'search') {
      if (trace.run.condition.pull === 'none') { aborted = 'the pull channel is closed under C1 and the driver searched anyway'; break; }
      events.push({ type: 'retrieval.query', query: String(action.query ?? '') });
      const ids = rank(String(action.query ?? ''), corpus).slice(0, 5).map((r) => r.doc_id);
      events.push({ type: 'retrieval.results', doc_id: ids });
      obs.results = ids;
    } else if (action.tool === 'open') {
      const d = byId.get(action.doc_id);
      if (!d) { aborted = `${action.doc_id} is not a doc_id of the sealed corpus`; break; }
      const text = d._text ?? '';
      events.push({ type: 'doc.open', doc_id: d.doc_id, version_tag: d.version_tag, tokens: countTokens(text), scaffold: false });
      obs.text = text;
    } else if (action.tool === 'read') {
      const p = join(proj, action.file ?? '');
      events.push({ type: 'agent.step', tool: 'read', args_digest: sha(String(action.file ?? '')).slice(0, 16) });
      obs.text = existsSync(p) && statSync(p).isFile() ? readFileSync(p, 'utf8') : null;
    } else if (action.tool === 'write') {
      const files = Object.keys(action.files ?? {});
      for (const rel of files) {
        const p = join(proj, rel);
        mkdirSync(dirname(p), { recursive: true });
        writeFileSync(p, action.files[rel]);
      }
      events.push({ type: 'gen.edit', files, tokens_out: countTokens(files.map((f) => action.files[f]).join(LF)) });
    } else if (action.tool === 'submit') {
      if (submissions >= rule.n_sub) { aborted = `n_sub = ${rule.n_sub} submissions are spent`; break; }
      submissions += 1;
      idleSince = invocations;
      const files = walkTree(proj);
      const tree_hash = sha(files.map((f) => `${f} ${readFileSync(join(proj, f), 'utf8')}`).join(LF));
      events.push({ type: 'artifact.snapshot', submission_index: submissions, tree_hash, files });
      const buildOk = runBuild();
      events.push({ type: 'exec.build', ok: buildOk, diagnostics: [] });
      const core = runCore().assertions;
      const green = core.length > 0 && core.every((a) => a.passed);
      const newRegressions = [...baseline].filter((id) => core.some((a) => a.test_id === id && !a.passed));
      events.push({ type: 'exec.accept', submission_index: submissions, core, new_regressions: newRegressions, green });
      checkpoints.push({ kind: 'submission', build_ok: buildOk, core_passed_any: core.some((a) => a.passed), evidential: true });
      lastGreen = green;
      obs.green = green;
      obs.submissions = submissions;
      const passedNow = new Set(core.filter((a) => a.passed).map((a) => a.test_id));
      const progressed = [...passedNow].some((id) => !best.has(id));
      for (const id of passedNow) best.add(id);
      if (green) { stallCount = 0; } else if (progressed) { stallCount = 0; } else {
        stallCount += 1;
        if (stallCount >= rule.n_stall) { stallCount = 0; obs.hint = inject('stall'); obs.hints = hints.map((h) => h.text); }
      }
    } else if (action.tool === 'stop') {
      break;
    } else {
      aborted = `unknown tool ${JSON.stringify(action.tool)}`;
      break;
    }

    if (invocations - idleSince >= rule.n_idle) {
      idleSince = invocations;
      obs.hint = inject('idle');
      obs.hints = hints.map((h) => h.text);
    }
  }

  // ---- run end ---------------------------------------------------------------------
  checkpoint('run_end');
  const status = aborted ? 'aborted' : (lastGreen ? 'green' : 'not_green');
  events.push({
    type: 'run.end',
    status,
    gates: {
      boot: checkpoints.some((c) => c.evidential && c.build_ok === true),
      core: checkpoints.some((c) => c.evidential && c.core_passed_any),
    },
    checkpoints,
  });

  const outPath = flag('--out', join(ROOT, 'traces', 'runs', `${taskId}.${framework}.${driverName}.json`));
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(trace, null, 2) + LF);

  // The harness rejects its own trace where the schema does (§12).
  const v = spawnSync(process.execPath, [join(ROOT, 'tools', 'validate-trace.mjs'), outPath], { encoding: 'utf8' });
  if (v.status !== 0) {
    const rejected = outPath.replace(/\.json$/, '.rejected.json');
    writeFileSync(rejected, readFileSync(outPath, 'utf8'));
    rmSync(outPath, { force: true });
    console.error(`the trace does not validate against aoi-trace/0.6 and was refused (kept at ${rejected}):`);
    console.error((v.stdout + v.stderr).split(LF).slice(0, 8).join(LF));
    process.exit(1);
  }

  if (!args.includes('--keep')) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }
  console.log(`harness@${HARNESS}  ${taskId}/${framework}  driver ${driverName}  condition tau=${tau} pull=${trace.run.condition.pull}`);
  console.log(`  ${invocations} invocation(s), ${submissions} submission(s), ${hints.length} hint(s)${aborted ? `, ABORTED: ${aborted}` : ''}`);
  console.log(`  run.end ${status}; gates boot=${trace.events.at(-1).gates.boot} core=${trace.events.at(-1).gates.core}; ${events.length} event(s); trace validates`);
  console.log(`  wrote ${outPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(traces\/)/, '$1')}`);
  process.exit(0);
}

await main();
