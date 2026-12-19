#!/usr/bin/env node
// Verify an AOI publication bundle (§2.4) from the bundle alone (audit §272).
//
//   node verify.mjs [<bundle dir>]          (inside a bundle, as it is shipped)
//   node tools/bundle-verify.mjs <bundle dir>
//
// tools/build-bundle.mjs copies this file into every bundle as verify.mjs, so it
// imports nothing but Node's own modules: a reader runs it with Node 18 or later
// and nothing else installed. It checks five things and says which one fails.
//
//   1. Every file is the one SHA256SUMS lists, and no file is unlisted.
//   2. Every published submission's tree hashes to its trace's tree_hash, read off
//      the stored blobs by §2.2's formula: path, a NUL, the file read as UTF-8, one
//      line per file in the snapshot's order, joined by LF.
//   3. Every published submission has its tree: no public-side trace names a
//      snapshot the bundle does not hold.
//   4. The published traces and the withheld traces' digests give back the
//      trace-set digest the Stage 5 registry extension names (sources.traces).
//   5. Nothing §9-4 withholds is in it: no harness-held core set (tasks/*/core/),
//      no variant its task's split holds out, no answer key or schema of one — unless
//      the manifest says the version released that variant (§9-3, §14-6). The core set
//      is never released.
//
// A calibration run whose submitted trees were not kept is published as its trace; the
// manifest counts such submissions, and the count is checked (audit §287).
//
// The bundle digest it prints is the SHA-256 of SHA256SUMS: one value naming every
// byte of the bundle.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const NUL = String.fromCharCode(0);
const LF = String.fromCharCode(10);

/** §2.2's tree hash over a submission's files, each read as UTF-8. */
export function treeHash(files, read) {
  return sha256(files.map((p) => `${p}${NUL}${read(p).toString('utf8')}`).join(LF));
}

/** The trace-set digest of tools/lib/stage5-registry.mjs: sorted "dir/file sha256" lines. */
export function traceSetDigest(lines) {
  return sha256([...lines].sort().join(LF));
}

export const blobPath = (sha) => `artifacts/blobs/${sha.slice(0, 2)}/${sha}`;

function walk(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, base));
    else out.push(relative(base, p).split(sep).join('/'));
  }
  return out;
}

export function verifyBundle(dir) {
  const problems = [];
  const fail = (check, msg) => { if (problems.length < 50) problems.push(`[${check}] ${msg}`); };
  const at = (p) => join(dir, ...p.split('/'));
  const json = (p) => JSON.parse(readFileSync(at(p), 'utf8'));
  if (!existsSync(at('SHA256SUMS')) || !existsSync(at('MANIFEST.json'))) return { ok: false, problems: ['[1] no SHA256SUMS or MANIFEST.json: not a bundle'] };

  // 1. the file list
  const sumsBytes = readFileSync(at('SHA256SUMS'));
  const listed = new Map();
  for (const line of sumsBytes.toString('utf8').split(LF).filter(Boolean)) {
    const m = /^([0-9a-f]{64}) {2}(.+)$/.exec(line);
    if (!m) { fail(1, `a SHA256SUMS line that is not "<sha256>  <path>": ${line.slice(0, 80)}`); continue; }
    listed.set(m[2], m[1]);
  }
  const present = walk(dir).filter((p) => p !== 'SHA256SUMS');
  for (const p of present) {
    if (!listed.has(p)) fail(1, `${p} is in the bundle and not in SHA256SUMS`);
    else if (sha256(readFileSync(at(p))) !== listed.get(p)) fail(1, `${p} does not hash to its SHA256SUMS line`);
  }
  const presentSet = new Set(present);
  for (const p of listed.keys()) if (!presentSet.has(p)) fail(1, `${p} is listed and missing`);

  const manifest = json('MANIFEST.json');
  const traceDirs = manifest.traces?.scored_dirs ?? [];
  const setAsideDirs = (manifest.traces?.set_aside ?? []).map((s) => s.dir);
  const base = (d) => d.split('/').pop();
  const pilotDirs = (manifest.traces?.pilots ?? []).map((s) => s.dir);
  const unkeptBy = new Map((manifest.traces?.pilots ?? []).filter((s) => s.trees === 'not kept').map((s) => [s.dir, s.submissions_without_trees]));
  const released = new Set(manifest.released?.variants ?? []);
  let unkept = 0;

  // 2 and 3 (and 5 for the traces). the submitted trees, over the scored and set-aside traces
  let submissions = 0;
  for (const d of [...traceDirs, ...setAsideDirs, ...pilotDirs]) {
    const tdir = `traces/runs/${d}`;
    let here = 0;
    const none = (manifest.traces?.pilots ?? []).some((s) => s.dir === d && s.published === 0);
    if (!existsSync(at(tdir))) { if (!none) fail(3, `${tdir} is named by the manifest and absent`); continue; }
    for (const f of readdirSync(at(tdir)).filter((x) => x.endsWith('.json')).sort()) {
      const trace = json(`${tdir}/${f}`);
      const tj = `tasks/${trace.run?.task?.id}/task.json`;
      const heldOut = !released.has(trace.run?.prompt_variant) && existsSync(at(tj)) && (json(tj).variant_split?.held_out ?? []).includes(`variants/${trace.run?.prompt_variant}.md`);
      if (!existsSync(at(tj))) fail(5, `${tdir}/${f}: its task's manifest (${tj}) is not in the bundle, so its side cannot be read`);
      else if (heldOut) fail(5, `${tdir}/${f} is a held-out variant's trace (§2.4, §9-4)`);
      const snaps = (trace.events ?? []).filter((e) => e.type === 'artifact.snapshot');
      if (!snaps.length) continue;
      if (unkeptBy.has(d)) { here += snaps.length; continue; }
      const ap = `artifacts/${d}/${f}`;
      if (!existsSync(at(ap))) { fail(3, `${tdir}/${f} names ${snaps.length} submission(s) and the bundle holds no ${ap}`); continue; }
      const art = json(ap);
      for (const e of snaps) {
        submissions += 1;
        const sub = (art.submissions ?? []).find((s) => s.submission_index === e.submission_index);
        if (!sub) { fail(3, `${ap} holds no submission ${e.submission_index}`); continue; }
        const paths = sub.files.map(([p]) => p);
        if (JSON.stringify(paths) !== JSON.stringify(e.files)) { fail(2, `${ap} submission ${e.submission_index}: its file list is not the snapshot's`); continue; }
        const shaOf = new Map(sub.files);
        const missing = sub.files.filter(([, s]) => !existsSync(at(blobPath(s))));
        if (missing.length) { fail(3, `${ap} submission ${e.submission_index}: ${missing.length} blob(s) absent, first ${missing[0][0]}`); continue; }
        const h = treeHash(e.files, (p) => readFileSync(at(blobPath(shaOf.get(p)))));
        if (h !== e.tree_hash || h !== sub.tree_hash) fail(2, `${ap} submission ${e.submission_index}: the stored files hash to ${h.slice(0, 16)}…, the trace says ${e.tree_hash.slice(0, 16)}…`);
      }
    }
    if (unkeptBy.has(d)) {
      unkept += here;
      if (here !== unkeptBy.get(d)) fail(3, `${tdir}: ${here} submission(s) without trees, the manifest counts ${unkeptBy.get(d)}`);
    }
  }
  for (const p of present.filter((x) => x.startsWith('artifacts/blobs/'))) {
    const s = p.split('/').pop();
    if (sha256(readFileSync(at(p))) !== s) fail(2, `${p} is not the blob its name says`);
  }

  // 4. the trace set
  const ts = manifest.traces?.trace_set;
  if (ts) {
    const lines = [];
    for (const d of traceDirs) {
      const tdir = `traces/runs/${d}`;
      if (!existsSync(at(tdir))) continue;
      for (const f of readdirSync(at(tdir)).filter((x) => x.endsWith('.json') && !x.endsWith('.rejected.json'))) lines.push(`${base(d)}/${f} ${sha256(readFileSync(at(`${tdir}/${f}`)))}`);
    }
    for (const w of manifest.traces.withheld ?? []) lines.push(`${w.trace} ${w.sha256}`);
    const got = traceSetDigest(lines);
    if (lines.length !== ts.traces) fail(4, `${lines.length} trace(s) published and withheld, the set names ${ts.traces}`);
    if (got !== ts.sha256) fail(4, `the published and withheld traces give ${got.slice(0, 16)}…, the manifest names ${ts.sha256.slice(0, 16)}…`);
    if (ts.named_by && existsSync(at(ts.named_by))) {
      const reg = json(ts.named_by);
      if (reg.sources?.traces?.sha256 !== got) fail(4, `${ts.named_by} names ${String(reg.sources?.traces?.sha256).slice(0, 16)}…, the traces give ${got.slice(0, 16)}…`);
    } else fail(4, `the registry that names the trace set (${ts.named_by}) is not in the bundle`);
  } else fail(4, 'the manifest names no trace set');

  // 5. nothing withheld
  const taskIds = [...new Set(present.filter((p) => /^tasks\/[^/]+\//.test(p)).map((p) => p.split('/')[1]))];
  for (const id of taskIds) {
    const tj = `tasks/${id}/task.json`;
    if (!presentSet.has(tj)) { fail(5, `tasks/${id}/ is in the bundle without its task.json, so its split cannot be read`); continue; }
    const split = json(tj).variant_split ?? {};
    const held = new Set((split.held_out ?? []).map((v) => v.replace(/^variants\//, '').replace(/\.md$/, '')).filter((v) => !released.has(v)));
    for (const p of present.filter((x) => x.startsWith(`tasks/${id}/`))) {
      const rest = p.slice(`tasks/${id}/`.length);
      if (rest.startsWith('core/')) fail(5, `${p} is the harness-held core acceptance set (§4.5-c, §9-4)`);
      const v = /^variants\/([^/]+)\.md$/.exec(rest)?.[1];
      if (v && held.has(v)) fail(5, `${p} is a held-out variant (§9-1, §9-4)`);
      const a = /^answer\/([^/]+)\//.exec(rest)?.[1];
      if (a && held.has(a)) fail(5, `${p} is a held-out answer key or schema (§4.5-e, §9-4)`);
    }
  }

  return {
    ok: problems.length === 0,
    problems,
    files: present.length,
    submissions,
    unkept,
    bundle_digest: sha256(sumsBytes),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // The argument check of tools/lib/cli.mjs (issue #19), written out here because
  // this file ships alone as verify.mjs and imports nothing of the repository's.
  const argv = process.argv.slice(2);
  if (argv.some((a) => a === '--help' || a === '-h')) {
    const lines = readFileSync(fileURLToPath(import.meta.url), 'utf8').split(/\r?\n/);
    const usage = [];
    for (let i = lines[0].startsWith('#!') ? 1 : 0; i < lines.length && lines[i].startsWith('//'); i++) usage.push(lines[i].replace(/^\/\/ ?/, ''));
    console.log(usage.join('\n').trim());
    process.exit(0);
  }
  const unknown = argv.find((a) => a.startsWith('-'));
  if (unknown !== undefined || argv.length > 1) {
    console.error(`${unknown !== undefined ? `unknown argument ${unknown}` : 'one bundle directory at most'}. Nothing was read; --help prints the usage.`);
    process.exit(2);
  }
  const dir = resolve(process.argv[2] ?? join(fileURLToPath(import.meta.url), '..'));
  if (!existsSync(dir) || !statSync(dir).isDirectory()) { console.error(`no bundle at ${dir}`); process.exit(2); }
  const r = verifyBundle(dir);
  for (const p of r.problems) console.log(`FAIL ${p}`);
  console.log(r.ok
    ? `verified: ${r.files} files, ${r.submissions} submitted trees re-hashed${r.unkept ? ` (${r.unkept} more of the calibration runs were not kept)` : ''}, the trace set recomputed, nothing withheld present\nbundle digest (SHA-256 of SHA256SUMS): ${r.bundle_digest}`
    : `${r.problems.length}${r.problems.length === 50 ? '+' : ''} problem(s)`);
  process.exit(r.ok ? 0 : 1);
}
