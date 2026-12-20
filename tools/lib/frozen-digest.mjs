// The identity of a frozen object of §12 Stage 4(b), and its digest.
//
// §7.2's version stamp carries `excluded@v` and `weights@v` as two content-side
// fields, so each frozen object has an IDENTITY — the part a scored value
// depends on — and a digest of it. Everything else a frozen file carries (the
// statistics behind each decision, the read-outs it was taken from, when) is
// provenance: it is published with the object and does not name it, so a
// re-read that reproduces the same pairs and values names the same object.
//
// tools/freeze-4b.mjs writes the digest; tools/check-freeze.mjs recomputes it,
// which is how an edit made after the freeze is told from the object frozen.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/** JSON with every object's keys sorted, so key order is not identity. */
export const canonical = (x) => (Array.isArray(x)
  ? `[${x.map(canonical).join(',')}]`
  : x && typeof x === 'object'
    ? `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${canonical(x[k])}`).join(',')}}`
    : JSON.stringify(x));

export const frozenDigest = (identity) => createHash('sha256').update(canonical(identity)).digest('hex').slice(0, 16);

/** excluded@v: the version, the pairs excluded, and the knots the set was settled at. */
export const excludedIdentity = (f) => ({
  version: f.version,
  excluded: (f.excluded ?? []).map((e) => ({ view: e.view, cell: e.cell, conditions: e.conditions })),
  knots: Object.fromEntries(Object.entries(f.knots ?? {}).map(([k, v]) => [k, { x_floor: v.x_floor, x_cap: v.x_cap, reading: v.reading }])),
});

/** weights@v: the version, §7.1's axis weights and §6.4's intra-axis view weights. */
export const weightsIdentity = (f) => ({ version: f.version, axis: f.axis, views: f.views });

// ---- the content digests the tasks and registry objects are made of (audit §252) ----
//
// LINE ENDINGS ARE NOT CONTENT. Git converts them on checkout in this
// repository, so a digest of a text file's bytes would name the checkout; every
// file is read as UTF-8 with CRLF taken as LF, which is what corpus/stage-4-0.9.json's
// evidence digests already do. A file holding a NUL byte is binary — the test
// git itself applies before it converts anything — and is digested as bytes.
export function fileSha(path) {
  const buf = readFileSync(path);
  const bytes = buf.includes(0) ? buf : Buffer.from(buf.toString('utf8').split('\r\n').join('\n'), 'utf8');
  return createHash('sha256').update(bytes).digest('hex');
}

/** Every file under a directory, as sorted paths relative to it. */
export function filesUnder(dir, prefix = '') {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...filesUnder(join(dir, e.name), rel));
    else if (e.isFile()) out.push(rel);
  }
  return out.sort();
}

/** A directory's digest: one line per file, "<relative path> <sha256>", sorted, hashed. */
export function treeDigest(dir) {
  const files = filesUnder(dir);
  return { files: files.length, digest: createHash('sha256').update(files.map((f) => `${f} ${fileSha(join(dir, f))}`).join('\n')).digest('hex') };
}

/** tasks@v: the version, each task directory's digest, and the catalogue files §2.1 puts in the group. */
export const tasksIdentity = (f) => ({
  version: f.version,
  tasks: Object.fromEntries(Object.entries(f.tasks ?? {}).map(([id, t]) => [id, t.digest])),
  files: Object.fromEntries(Object.entries(f.files ?? {}).map(([p, x]) => [p, x.sha256])),
});

/**
 * registry@v: the version, §6.4's text, the hint ladder's steps, and what Stage 4
 * settled and read into it. §2.1 has the group cover "§6.4 in full and therefore
 * the transfer functions and the hint-ladder parameters", and the steps live in
 * ladder/steps.json rather than in §6.4's text, so the object carries that
 * file's digest (audit §254). An object frozen without it (registry@67cd7e2bfa7ad011)
 * keeps the identity it was frozen at.
 */
export const registryIdentity = (f) => ({
  version: f.version,
  spec: { path: f.spec?.path, section: f.spec?.section, digest: f.spec?.digest },
  ...(f.ladder ? { ladder: { path: f.ladder.path, sha256: f.ladder.sha256 } } : {}),
  settled: f.settled ?? null,
  readings: f.readings ?? null,
});

/** §6.4's text in a version's specification, from its heading to the next section. */
export function registrySection(specText) {
  const lines = specText.split('\r\n').join('\n').split('\n');
  const start = lines.findIndex((l) => /^### 6\.4 /.test(l));
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) if (/^#{1,3} /.test(lines[i])) { end = i; break; }
  return lines.slice(start, end).join('\n');
}

// ---- the harness group and the catalog field (audit §254) -------------------------------
//
// §2.1: "harness covers the submission protocol, the request configuration §9-4
// freezes with the harness itself (0.9) and the run allocation of §10-1". The
// stamp's harness field had been tools/harness.mjs's own digest alone, so the
// files the harness reads that decide a run — the pair spec that wires a task's
// trees into it and names its build and core commands, the module that picks
// the C1 bundle, the one that lays the scaffold — and the allocation moved under
// an unchanged stamp: audit §224 gave react's L4 trap its starting tree and no
// field changed.

/**
 * A module's digest: its token stream, comments and whitespace excluded, so an
 * edit to a comment does not move it and an edit to code or to a literal does.
 * tools/harness.mjs has been versioned this way since its first run (RULE, which
 * that digest also hashed separately, is a literal in the stream). `T` is the
 * TypeScript module tools/judge.mjs's parser() loads, passed in so that this
 * file stays importable without loading it.
 */
export function tokenDigest(T, src, name = 'module.mjs') {
  const sf = T.createSourceFile(name, src, T.ScriptTarget.ES2022, false, T.ScriptKind.JS);
  const tokens = [];
  const walk = (n) => {
    if (n.kind === T.SyntaxKind.JSDoc) return;
    const kids = n.getChildren(sf);
    if (kids.length === 0) { const t = n.getText(sf); if (t) tokens.push(t); return; }
    for (const k of kids) walk(k);
  };
  walk(sf);
  return createHash('sha256').update(tokens.join(' ')).digest('hex').slice(0, 16);
}

/**
 * A pair spec's digest: the JSON the harness reads, its `_`-prefixed notes left
 * out — the harness reads none of them, and a note is to a pair spec what a
 * comment is to a module.
 */
export function pairSpecDigest(path) {
  const strip = (x) => (Array.isArray(x)
    ? x.map(strip)
    : x && typeof x === 'object'
      ? Object.fromEntries(Object.entries(x).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k, strip(v)]))
      : x);
  return frozenDigest(strip(JSON.parse(readFileSync(path, 'utf8'))));
}

/**
 * harness@v: the version, the harness's own digest, its modules', the pair specs',
 * and §10-1's allocation. An allocation taken under 1.1's rule holds each
 * framework's cells and its held-out cells (tools/lib/allocation.mjs, audit §320);
 * one taken under 0.9's keeps the identity it was frozen at.
 */
export const harnessIdentity = (f) => ({
  version: f.version,
  self: f.self,
  modules: f.modules ?? {},
  pair_specs: f.pair_specs ?? {},
  allocation: {
    cells: f.allocation?.cells ?? [],
    per_point: f.allocation?.per_point ?? {},
    ...(f.allocation?.rule_version
      ? { rule_version: f.allocation.rule_version, by_framework: f.allocation.by_framework ?? {}, held_out: f.allocation.held_out ?? {} }
      : {}),
  },
});

/**
 * catalog@v's content: §2.1's norm catalog and FW × norm status matrix, and the
 * admission record the hints take each norm's wording from. The field had carried
 * the FW versions the catalog was classified against and nothing that moved with
 * its content.
 */
export const CATALOG_FILES = ['catalog/core-norms.json', 'catalog/classification.json', 'catalog/admission.json'];
export const catalogIdentity = (root) => Object.fromEntries(CATALOG_FILES.map((p) => [p, existsSync(join(root, p)) ? fileSha(join(root, p)) : 'absent']));
