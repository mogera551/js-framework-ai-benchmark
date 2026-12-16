#!/usr/bin/env node
// The publication bundle's checks (tools/build-bundle.mjs, tools/bundle-verify.mjs;
// audit §272), over a small repository built here: what goes in, what is withheld,
// what stops the build, and what the shipped verifier catches in a bundle edited
// after it was built — each edit made so that SHA256SUMS still agrees, since a
// check that only the file hashes catch is not a check of the others.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { buildBundle } from './build-bundle.mjs';
import { verifyBundle, treeHash, traceSetDigest, blobPath } from './bundle-verify.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
let ran = 0;
let failed = 0;
function check(ok, name, detail = '') {
  ran += 1;
  if (!ok) { failed += 1; console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`); }
}
const refusal = (f) => { try { f(); return null; } catch (e) { return e.message; } };

const work = mkdtempSync(join(tmpdir(), 'aoi-bundle-'));
const repo = join(work, 'repo');
const runs = join(work, 'runs');
const w = (p, s) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s); };
const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.autocrlf=false', ...a]).toString().trim();
const walk = (d, b = d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name), b) : [relative(b, join(d, e.name)).split(sep).join('/')]));
const resum = (dir) => writeFileSync(join(dir, 'SHA256SUMS'), walk(dir).filter((p) => p !== 'SHA256SUMS').sort().map((p) => `${sha256(readFileSync(join(dir, ...p.split('/'))))}  ${p}`).join('\n') + '\n');

try {
  // ---- the repository ---------------------------------------------------------------
  const split = { public: ['variants/v1.md'], held_out: ['variants/v2.md'] };
  w(join(repo, 'tasks/t-a/task.json'), JSON.stringify({ id: 't-a', variant_split: split }));
  w(join(repo, 'tasks/t-a/variants/v1.md'), 'public wording\n');
  w(join(repo, 'tasks/t-a/variants/v2.md'), 'held-out wording\n');
  w(join(repo, 'tasks/t-a/core/assertions.mjs'), 'export const core = 1;\n');
  w(join(repo, 'tasks/t-a/reference/react/files/x.ts'), 'export const x = 1;\n');
  w(join(repo, 'tasks/t-a/answer/v1/key.json'), '{"k":1}\n');
  w(join(repo, 'tasks/t-a/answer/v2/key.json'), '{"k":2}\n');
  w(join(repo, 'docs/AOI-spec-0.9.md'), '# spec\n');
  w(join(repo, 'docs/AOI-0.9-publication.md'), '# publication\n');
  w(join(repo, 'docs/AOI-spec-0.6-consistency-audit.ja.md'), '# audit\n');
  w(join(repo, 'corpus/manifest.json'), '{}\n');
  w(join(repo, 'corpus/documents/react@19--README.md'), 'third-party text\n');
  w(join(repo, 'tools/other.mjs'), '// a tool\n');
  w(join(repo, 'LICENSE'), 'MIT\n');
  copyFileSync(join(HERE, 'bundle-verify.mjs'), join(repo, 'tools/bundle-verify.mjs'));

  // ---- the runs: one public run with a submission, one held-out run --------------------
  const files = { 'a.txt': 'alpha\n', 'b.txt': 'beta\n' };
  const th = treeHash(Object.keys(files), (p) => Buffer.from(files[p]));
  const trace = (v, snap) => JSON.stringify({ schema: 'aoi-trace/0.7', run: { task: { id: 't-a', variant: 'public' }, prompt_variant: v }, events: [...(snap ? [{ type: 'artifact.snapshot', submission_index: 1, tree_hash: th, files: Object.keys(files) }] : []), { type: 'run.end', status: 'green' }] }) + '\n';
  w(join(runs, 's/t-a.react.c2.v1.s1.json'), trace('v1', true));
  w(join(runs, 's/t-a.react.c2.v1.s1.checkpoints/manifest.json'), '{"checkpoints":[]}\n');
  w(join(runs, 's/t-a.react.c2.v2.s1.json'), trace('v2', false));
  for (const [p, s] of Object.entries(files)) w(join(runs, 'art/t-a.react.c2.v1.s1/aoi-run-react-x/submissions/1', p), s);
  const lines = readdirSync(join(runs, 's')).filter((f) => f.endsWith('.json')).map((f) => `s/${f} ${sha256(readFileSync(join(runs, 's', f)))}`);
  w(join(repo, 'catalog/registry-stage5-0.9.json'), JSON.stringify({ digest: 'x', sources: { traces: { traces: lines.length, sha256: traceSetDigest(lines) } } }));
  execFileSync('git', ['init', '-q', repo]);
  git('add', '-A');
  git('commit', '-q', '-m', 'fixture');
  const set = { scored: [{ dir: 's', artifacts: 'art' }], setAside: [], registryStage5: 'catalog/registry-stage5-0.9.json', documents: ['docs/AOI-spec-0.9.md', 'docs/AOI-0.9-publication.md'] };
  const build = (name, extra = {}) => buildBundle({ root: repo, version: '0.9', set, runs, out: join(work, name), ...extra });

  // ---- what goes in ------------------------------------------------------------------
  const r = build('b1');
  const has = (p) => existsSync(join(r.out, ...p.split('/')));
  check(has('tasks/t-a/variants/v1.md') && has('tasks/t-a/answer/v1/key.json') && has('tasks/t-a/reference/react/files/x.ts') && has('tasks/t-a/task.json'),
    'the public variant, its answer key, the reference and the manifest go in');
  check(!has('tasks/t-a/variants/v2.md') && !has('tasks/t-a/answer/v2/key.json') && !has('tasks/t-a/core/assertions.mjs'),
    'the held-out variant, its answer key and the core set stay out');
  check(!has('docs/AOI-spec-0.6-consistency-audit.ja.md') && !has('tools/other.mjs') && !has('corpus/documents/react@19--README.md') && has('corpus/manifest.json') && has('verify.mjs'),
    'working documents, tools and corpus documents stay out; the seal and the verifier go in');
  check(has('traces/runs/s/t-a.react.c2.v1.s1.json') && has('traces/runs/s/t-a.react.c2.v1.s1.checkpoints/manifest.json') && !has('traces/runs/s/t-a.react.c2.v2.s1.json'),
    'the public run\'s trace and checkpoint tree go in, and the held-out run\'s trace does not');
  const man = JSON.parse(readFileSync(join(r.out, 'MANIFEST.json'), 'utf8'));
  check(man.traces.withheld.length === 1 && man.traces.withheld[0].trace === 's/t-a.react.c2.v2.s1.json' && man.traces.withheld[0].sha256 === sha256(readFileSync(join(runs, 's/t-a.react.c2.v2.s1.json'))),
    'the withheld trace is listed by its SHA-256', JSON.stringify(man.traces.withheld));
  check(r.blobs === 2 && r.submissions === 1 && has(blobPath(sha256(Buffer.from('alpha\n')))), 'the submitted tree is stored once per content');
  check(man.repository.withheld['the harness-held core acceptance set (§4.5-c, §9-4)'] === 1 && man.repository.withheld['the held-out variant of every task (§9-1, §9-4)'] === 1,
    'the manifest counts what it withheld, by member', JSON.stringify(man.repository.withheld));
  check(verifyBundle(r.out).ok, 'the bundle verifies', JSON.stringify(verifyBundle(r.out).problems));
  check(build('b1again').bundle_digest === r.bundle_digest, 'the same commit and runs give the same bundle digest');

  // ---- the side follows the split ----------------------------------------------------
  w(join(repo, 'tasks/t-a/task.json'), JSON.stringify({ id: 't-a', variant_split: { public: ['variants/v2.md'], held_out: ['variants/v1.md'] } }));
  git('commit', '-q', '-am', 'swap');
  rmSync(join(runs, 'art'), { recursive: true });
  w(join(runs, 's/t-a.react.c2.v1.s1.json'), trace('v1', true));
  const swapped = refusal(() => build('b2'));
  const r2 = swapped ? null : { out: join(work, 'b2') };
  check(swapped === null && existsSync(join(r2.out, 'tasks/t-a/variants/v2.md')) && !existsSync(join(r2.out, 'tasks/t-a/variants/v1.md'))
    && existsSync(join(r2.out, 'traces/runs/s/t-a.react.c2.v2.s1.json')) && !existsSync(join(r2.out, 'traces/runs/s/t-a.react.c2.v1.s1.json')),
    'with the split swapped, v2 and its run go in and v1 and its run stay out — the side is the split\'s, not the file name\'s', swapped ?? '');
  git('reset', '-q', '--hard', 'HEAD~1');
  for (const [p, s] of Object.entries(files)) w(join(runs, 'art/t-a.react.c2.v1.s1/aoi-run-react-x/submissions/1', p), s);

  // ---- what stops the build ----------------------------------------------------------
  w(join(repo, 'tasks/t-a/secrets/x.txt'), 'unclassified\n');
  git('add', '-A'); git('commit', '-q', '-m', 'unknown kind');
  check(/no rule names/.test(refusal(() => build('b3')) ?? ''), 'a kind of task entry no rule names stops the build');
  git('reset', '-q', '--hard', 'HEAD~1');

  w(join(runs, 'art/t-a.react.c2.v1.s1/aoi-run-react-x/submissions/1/a.txt'), 'alpha, edited\n');
  check(/hash to/.test(refusal(() => build('b4')) ?? ''), 'a kept tree that does not hash to its trace stops the build');
  w(join(runs, 'art/t-a.react.c2.v1.s1/aoi-run-react-x/submissions/1/a.txt'), files['a.txt']);

  w(join(runs, 's/t-a.react.c2.v1.s2.json'), trace('v1', false));
  check(/not the runs the version froze/.test(refusal(() => build('b5')) ?? ''), 'a scored directory that is not the frozen trace set stops the build');
  rmSync(join(runs, 's/t-a.react.c2.v1.s2.json'));

  check(/inside the repository/.test(refusal(() => build('x', { out: join(repo, 'bundle') })) ?? ''), 'a bundle is not assembled inside the repository');
  check(/not empty/.test(refusal(() => build('b1')) ?? ''), 'a bundle is not assembled over a non-empty directory');

  // ---- what the shipped verifier catches -----------------------------------------------
  const fresh = (name) => { const x = build(name); return x.out; };
  const v = (dir) => verifyBundle(dir);
  const says = (dir, tag) => v(dir).problems.some((p) => p.startsWith(`[${tag}]`));

  let d = fresh('t1');
  writeFileSync(join(d, 'traces/runs/s/t-a.react.c2.v1.s1.json'), trace('v1', true).replace('green', 'GREEN'));
  check(says(d, 1) && !v(d).ok, 'an edited trace fails the file list');

  d = fresh('t2');
  w(join(d, 'extra.txt'), 'x');
  check(says(d, 1), 'an unlisted file fails the file list');

  d = fresh('t3');
  w(join(d, 'tasks/t-a/core/assertions.mjs'), 'export const core = 1;\n'); resum(d);
  check(says(d, 5) && !says(d, 1), 'a planted core set fails the withheld check with the sums rewritten', JSON.stringify(v(d).problems));

  d = fresh('t4');
  w(join(d, 'tasks/t-a/variants/v2.md'), 'held-out wording\n'); w(join(d, 'tasks/t-a/answer/v2/key.json'), '{"k":2}\n'); resum(d);
  check(v(d).problems.filter((p) => p.startsWith('[5]')).length === 2, 'a planted held-out variant and answer key each fail the withheld check', JSON.stringify(v(d).problems));

  d = fresh('t5');
  copyFileSync(join(runs, 's/t-a.react.c2.v2.s1.json'), join(d, 'traces/runs/s/t-a.react.c2.v2.s1.json')); resum(d);
  check(says(d, 5) && says(d, 4), 'a planted held-out trace fails the withheld check and the trace set', JSON.stringify(v(d).problems));

  d = fresh('t6');
  const bp = join(d, ...blobPath(sha256(Buffer.from('alpha\n'))).split('/'));
  writeFileSync(bp, 'alpha, swapped\n'); resum(d);
  check(says(d, 2), 'a blob swapped under its name fails the tree hash with the sums rewritten', JSON.stringify(v(d).problems));

  d = fresh('t7');
  const art = JSON.parse(readFileSync(join(d, 'artifacts/s/t-a.react.c2.v1.s1.json'), 'utf8'));
  const other = sha256(Buffer.from('alpha, other\n'));
  w(join(d, ...blobPath(other).split('/')), 'alpha, other\n');
  art.submissions[0].files[0][1] = other;
  writeFileSync(join(d, 'artifacts/s/t-a.react.c2.v1.s1.json'), JSON.stringify(art)); resum(d);
  check(says(d, 2), 'a submission pointed at another content fails the tree hash', JSON.stringify(v(d).problems));

  d = fresh('t8');
  const m8 = JSON.parse(readFileSync(join(d, 'MANIFEST.json'), 'utf8'));
  m8.traces.withheld = []; writeFileSync(join(d, 'MANIFEST.json'), JSON.stringify(m8)); resum(d);
  check(says(d, 4), 'a withheld digest removed from the manifest fails the trace set', JSON.stringify(v(d).problems));

  d = fresh('t9');
  rmSync(join(d, 'artifacts/s/t-a.react.c2.v1.s1.json')); resum(d);
  check(says(d, 3), 'a published submission without its tree fails completeness', JSON.stringify(v(d).problems));

  d = fresh('t10');
  const outside = execFileSync(process.execPath, [join(HERE, 'bundle-verify.mjs'), d], { encoding: 'utf8' });
  check(/^verified: /.test(outside), 'the repository\'s verifier, given a bundle, verifies it', outside);
  const shipped = execFileSync(process.execPath, [join(d, 'verify.mjs')], { encoding: 'utf8', cwd: work });
  check(/^verified: /.test(shipped) && shipped.includes(v(d).bundle_digest), 'the shipped verify.mjs, run inside the bundle with no argument, verifies it and prints its digest', shipped);

  // ---- a set that releases the held-out side and carries calibration runs ---------------
  // the held-out run has a submission of its own here, kept; the calibration runs' is not
  w(join(runs, 'p/t-a.react.c2.v1.s9.json'), trace('v1', true));
  w(join(runs, 'p/t-a.react.c2.v2.s9.json'), trace('v2', true));
  w(join(runs, 'q/t-a.react.c2.v2.s9.json'), trace('v2', true));
  for (const [p, s] of Object.entries(files)) w(join(runs, 'qart/t-a.react.c2.v2.s9/aoi-run-react-x/submissions/1', p), s);
  const set10 = { ...set, released: { variants: ['v2'], why: 'released' }, pilots: [{ dir: 'p', artifacts: null, why: 'no trees' }, { dir: 'q', artifacts: 'qart', why: 'trees' }] };
  const r10 = build('r1', { set: set10, version: '1.0' });
  const in10 = (p) => existsSync(join(r10.out, ...p.split('/')));
  const man10 = JSON.parse(readFileSync(join(r10.out, 'MANIFEST.json'), 'utf8'));
  check(in10('tasks/t-a/variants/v2.md') && in10('tasks/t-a/answer/v2/key.json') && in10('traces/runs/s/t-a.react.c2.v2.s1.json') && man10.traces.withheld.length === 0 && man10.traces.published === 2,
    'a released side goes in: its wording, its answer key and its trace', JSON.stringify(man10.traces));
  check(!in10('tasks/t-a/core/assertions.mjs') && man10.repository.withheld['the harness-held core acceptance set (§4.5-c, §9-4)'] === 1, 'the core set stays out of a set that releases the held-out side');
  check(in10('traces/runs/p/t-a.react.c2.v1.s9.json') && in10('traces/runs/p/t-a.react.c2.v2.s9.json') && man10.traces.pilots[0].submissions_without_trees === 2 && man10.traces.pilots[0].trees === 'not kept'
    && in10('artifacts/q/t-a.react.c2.v2.s9.json') && man10.traces.pilots[1].submissions_without_trees === 0,
    'calibration runs go in apart from the scored set, with their trees where they were kept and a count where not', JSON.stringify(man10.traces.pilots));
  const v10 = verifyBundle(r10.out);
  check(v10.ok && v10.unkept === 2 && v10.submissions === 2, 'the set verifies, and the verifier counts the submissions without trees', JSON.stringify(v10));
  check(man10.traces.trace_set.sha256 === man.traces.trace_set.sha256, 'the scored trace set is the same one, the calibration runs outside it');

  const edit10 = (name, fn) => { const x = build(name, { set: set10, version: '1.0' }).out; fn(x); resum(x); return x; };
  d = edit10('r2', (x) => w(join(x, 'tasks/t-a/core/assertions.mjs'), 'export const core = 1;\n'));
  check(says(d, 5), 'a planted core set fails in a set that releases the held-out side', JSON.stringify(v(d).problems));
  d = edit10('r3', (x) => { const m = JSON.parse(readFileSync(join(x, 'MANIFEST.json'), 'utf8')); delete m.released; writeFileSync(join(x, 'MANIFEST.json'), JSON.stringify(m)); });
  check(v(d).problems.filter((p) => p.startsWith('[5]')).length >= 3, 'without the release in its manifest the same files fail as withheld', JSON.stringify(v(d).problems));
  d = edit10('r4', (x) => rmSync(join(x, 'traces/runs/p/t-a.react.c2.v2.s9.json')));
  check(says(d, 3), 'a calibration trace taken out fails the count', JSON.stringify(v(d).problems));
  d = edit10('r5', (x) => rmSync(join(x, 'artifacts/q/t-a.react.c2.v2.s9.json')));
  check(says(d, 3), 'a kept tree of a calibration run taken out fails completeness', JSON.stringify(v(d).problems));
  check(refusal(() => build('r6', { set: { ...set, pilots: set10.pilots }, version: '1.0' })) === null && !existsSync(join(work, 'r6/traces/runs/p/t-a.react.c2.v2.s9.json')), 'without a release a held-out calibration run stays out');
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(`${ran} checks, ${failed} failed`);
process.exit(failed ? 1 : 0);
