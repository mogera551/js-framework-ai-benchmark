#!/usr/bin/env node
// Assemble the version's publication (§7.2, §7.4, §7.5, §7.6) from the scored
// output, Stage 5's traces and the frozen records.
//
//   node tools/score/publish.mjs --score <score.json> --dir <run dir> [--dir …]
//                                [--out <publication.json>]
//
// The score JSON is tools/score/score.mjs's output over the same directories.
// Nothing here scores: the composites and axes are the scorer's, and the rows
// are diagnostics read beside them (§7.5: "Unscored Diagnostics").
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuns } from './lib/runs.mjs';
import { loadContext } from './lib/context.mjs';
import { scaffoldTestFiles } from './axes/k.mjs';
import { fpsr, effectiveContext, ladderSteps, r1Gap, submissionAndGreen, execTest, agentStepsRow } from './views/trace-rows.mjs';
import { lDiagnostics, kOutside, pResidual, interAxisCorrelation, contaminationGap, shippedTestEdits } from './views/score-rows.mjs';
import { pushCoverage, l1Saturation } from './views/l1-rows.mjs';
import { gateEvidence } from './views/gate-rows.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * The ledger's wall clock per run, keyed by the trace's path relative to the root.
 * A sonnet trace path the withdrawn half (§258) and its re-run (§261) share has two
 * entries; the later one is the run the trace is.
 */
export function ledgerWallClock(root) {
  const L = JSON.parse(readFileSync(join(root, 'tools', 'run-ledger.json'), 'utf8')).runs;
  const by = new Map();
  for (const e of L) {
    if (!e.trace || typeof e.harness_ms !== 'number') continue;
    const prev = by.get(e.trace);
    if (!prev || e.at > prev.at) by.set(e.trace, e);
  }
  return (run) => {
    const rel = run.path ? run.path.slice(root.length + 1).split('\\').join('/') : null;
    const e = rel ? by.get(rel) : null;
    return e ? e.harness_ms / 60000 : null;
  };
}

export function publish({ root = ROOT, dirs, score }) {
  if (!score) throw new Error('the publication reads the scored output: pass --score');
  const ctx = loadContext({ root, version: score.version ?? '0.9' });
  const runs = dirs.flatMap((d) => loadRuns({ root, dir: d }));
  const wallClock = ledgerWallClock(root);
  const coverage = pushCoverage(runs, { root });
  const saturation = l1Saturation(runs, coverage, ctx);
  // Table order (§7.5): each row's line in the spec is carried with it.
  const rows = [
    coverage,
    saturation,
    fpsr(runs),
    effectiveContext(runs),
    ladderSteps(runs),
    r1Gap(runs),
    lDiagnostics(score, ctx),
    kOutside(runs, ctx),
    pResidual(runs, score, saturation),
    submissionAndGreen(runs),
    execTest(runs),
    agentStepsRow(runs, { wallClock }),
    interAxisCorrelation(score),
    shippedTestEdits(runs, { scaffoldTests: (fw) => scaffoldTestFiles(root, fw) }),
    contaminationGap(runs),
    gateEvidence(runs, score),
  ].sort((a, b) => a.line - b.line);
  return { version: score.version ?? '0.9', runs: runs.length, rows };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dirs = [];
  let out = null;
  let scorePath = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--dir') { dirs.push(args[i + 1]); i += 1; }
    else if (args[i] === '--out') { out = args[i + 1]; i += 1; }
    else if (args[i] === '--score') { scorePath = args[i + 1]; i += 1; }
  }
  if (!dirs.length) { console.error('usage: node tools/score/publish.mjs --score <score.json> --dir <run dir> [--dir …] [--out file.json]'); process.exit(2); }
  const score = scorePath ? JSON.parse(readFileSync(scorePath, 'utf8')) : null;
  const pub = publish({ dirs, score });
  const json = JSON.stringify(pub, null, 2) + '\n';
  if (out) writeFileSync(out, json); else console.log(json);
}
