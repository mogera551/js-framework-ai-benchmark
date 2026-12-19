#!/usr/bin/env node
// Assemble the sealed corpus manifest from the sources corpus/sources.json
// declares.
//
//   node tools/build-corpus.mjs [--work <dir>] [--out corpus/manifest.json]
//
// WHAT A SEALED CORPUS IS. §3.1: the pull channel is "search over the sealed
// corpus through the fixed retriever", and every scored condition operates on
// it alone. §3.4: the clean corpus "consists of official documents only and, to
// reflect reality, includes contradiction pairs between old and current
// versions (complete with deprecation notices, version badges, and canonical
// markers — collectively, the priority signals)". §4.5-f's gold document set
// names doc_ids IN IT, which is why §12 fixes gold sets at Stage 3 and not at
// Stage 2.
//
// WHAT IT IS SEALED BY. Not by mirroring. A published package at a fixed
// version is immutable, so a manifest carrying a digest per document is
// re-derivable by anyone with the same registry — which is the same ground the
// panel is frozen on (§9-4 freezes the FW version, not a copy of the
// framework). Every document therefore carries its sha256, and re-running this
// tool over the same sources either reproduces the manifest exactly or says
// which document moved.
//
// WHAT THIS FINDS, AND WHY THAT MATTERS. The five frameworks of the frozen
// panel ship between one and two documentation files each inside their
// packages. Their actual documentation is on their documentation sites. This
// tool measures that rather than asserting it, and tools/check-corpus.mjs reads
// the measurement against what §3.4 and §4.5-f need — which is how a corpus too
// thin for its consumers becomes a recorded state rather than a surprise at
// Stage 4.

import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--sources', '--out', '--work'], boolean: ['--keep'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);

const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const sourcesPath = flag('--sources', join(ROOT, 'corpus', 'sources.json'));
if (!existsSync(sourcesPath)) {
  console.error(`no ${sourcesPath} — the corpus is assembled from a DECLARED source set, not discovered`);
  process.exit(2);
}
const sources = JSON.parse(readFileSync(sourcesPath, 'utf8'));
const outPath = flag('--out', join(ROOT, 'corpus', 'manifest.json'));
const workRoot = flag('--work', tmpdir());
mkdirSync(workRoot, { recursive: true });
const keep = args.includes('--keep');

/** Every file under a directory, as paths relative to it. */
function walk(dir, prefix = '') {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(join(dir, e.name), rel));
    else if (e.isFile()) out.push(rel);
  }
  return out;
}

function sh(cmd, cwd) {
  const r = spawnSync(cmd, { cwd, shell: true, encoding: 'utf8', timeout: 600000, maxBuffer: 32 * 1024 * 1024 });
  return {
    status: r.status === null ? 'timeout/signal' : r.status,
    tail: `${r.stdout ?? ''}${r.stderr ?? ''}`.split(LF).slice(-12).join(LF).trim().slice(0, 2000),
  };
}

// A token count that does not need a tokenizer. §6.4 registers the tokenizer
// and nothing here carries it, so this reports WORDS and says so: τ budgets are
// in tokens, and a manifest that called this a token count would be handing a
// consumer a number in the wrong unit.
const words = (text) => (text.match(/\S+/g) ?? []).length;

const work = mkdtempSync(join(workRoot, 'aoi-corpus-'));
const documents = [];
const packages = [];

for (const src of sources.packages ?? []) {
  const spec = `${src.package}@${src.version}`;
  const pulled = sh(`npm pack ${spec} --silent`, work);
  const tgz = pulled.tail.split(LF).map((l) => l.trim()).filter((l) => l.endsWith('.tgz')).pop();
  if (pulled.status !== 0 || !tgz) {
    packages.push({ ...src, spec, pulled: false, why: pulled.tail.slice(0, 400) });
    continue;
  }
  const name = src.package.replace(/[^a-z0-9]+/gi, '-') + '-' + src.version;
  const into = join(work, name);
  mkdirSync(into, { recursive: true });
  // RELATIVE PATHS, and cwd does the rest. Handed an absolute Windows path,
  // tar reads the drive letter as a remote host and answers "Cannot connect
  // to C: resolve failed" — which is a network error message for a local
  // file, and is what ten packages failed with before this line.
  const untar = sh(`tar -xzf "${tgz}" -C "${name}"`, work);
  if (untar.status !== 0) {
    packages.push({ ...src, spec, pulled: true, unpacked: false, why: untar.tail.slice(0, 400) });
    continue;
  }
  const base = join(into, 'package');
  const files = existsSync(base) ? walk(base) : [];
  const docs = files.filter((f) => (sources.document_pattern
    ? new RegExp(sources.document_pattern, 'i').test(f)
    : /\.(md|mdx|txt)$/i.test(f)));
  for (const rel of docs) {
    const bytes = readFileSync(join(base, rel));
    // THE TEXT IS SEALED WITH THE MANIFEST AND NOT LEFT IN THE REGISTRY. A
    // retriever ranks over content, so a corpus that held only digests would be
    // a corpus nothing could search — and §3.1 makes the pull channel search
    // over the sealed corpus, not over whatever the registry serves today. The
    // whole corpus is a few thousand words of package prose, every package on
    // the panel is MIT, and corpus/documents/ carries the bytes the digest is
    // taken on so that the seal is checkable rather than asserted.
    const stored = join('documents', `${spec.replace(/[^a-z0-9.@-]+/gi, '-')}--${rel.replace(/[^a-z0-9.-]+/gi, '-')}`);
    mkdirSync(dirname(join(dirname(outPath), stored)), { recursive: true });
    writeFileSync(join(dirname(outPath), stored), bytes);
    documents.push({
      // The doc_id is the spec and the path. Stable across re-assembly,
      // readable, and it carries the version_tag inside it — which is what
      // §5.2-R's R3 matches on and what §5.2-T's version-mixing classifier is
      // decided against.
      doc_id: `${spec}/${rel}`,
      framework: src.framework,
      version_tag: `${src.framework}@${src.version}`,
      standing: src.standing,
      package: src.package,
      package_version: src.version,
      path: rel,
      text: stored.split(String.fromCharCode(92)).join('/'),
      bytes: bytes.length,
      words: words(bytes.toString('utf8')),
      sha256: createHash('sha256').update(bytes).digest('hex'),
    });
  }
  packages.push({
    ...src, spec, pulled: true, unpacked: true,
    files: files.length,
    documents: docs.length,
  });
}

// ---- documentation sites, from their repositories at pinned commits -------------
//
// WHAT A PINNED REPOSITORY IS. A published package at a version is immutable
// and so is a repository at a commit, which is the ground both are sealed on.
// A tag is not: it can be moved. So a source pinned by tag records nothing
// more than the tag, the manifest records the commit the tag resolved to when
// the corpus was built, and the digests catch a tag that moved the way they
// catch a package that changed.
//
// WHAT IS FETCHED. The commit alone, shallow, without blobs outside the named
// paths (sparse checkout in cone mode). angular/angular is a large repository
// and its documentation is one directory of it.
//
// AND NOT COMMITTED. corpus/documents/repositories/ is in .gitignore:
// react.dev and vuejs/docs are CC-BY-4.0, solidjs/solid-docs states no
// licence, and a repository that re-derives the corpus from pinned commits
// redistributes nothing. The seal is the manifest — doc_ids, commits, digests
// — and the seal is checkable by anyone who runs this tool.
const repositories = [];
for (const src of sources.repositories ?? []) {
  const short = src.repo.replace(/[^a-z0-9.]+/gi, '-');
  const into = join(work, `${short}-${(src.commit || src.ref).replace(/[^a-z0-9.]+/gi, '-').slice(0, 24)}`);
  mkdirSync(into, { recursive: true });
  const steps = [
    'git init -q',
    // THE LINE ENDS ARE PART OF THE SEAL. The corpus was sealed from a checkout that
    // wrote CRLF, and every digest of a repository document is over those bytes. Left to
    // the machine's own setting, a checkout that keeps LF rebuilds other bytes and
    // reports all of them as moved (audit §286).
    'git config core.autocrlf true',
    `git remote add origin https://github.com/${src.repo}.git`,
    'git sparse-checkout init --cone',
    `git sparse-checkout set ${(src.paths ?? []).map((x) => `"${x}"`).join(' ')}`,
    `git fetch -q --depth 1 --filter=blob:none origin ${src.ref}`,
    'git checkout -q FETCH_HEAD',
  ];
  let failed = null;
  for (const cmd of steps) {
    const r = sh(cmd, into);
    if (r.status !== 0) { failed = { cmd, why: r.tail }; break; }
  }
  if (failed) {
    repositories.push({ ...src, fetched: false, failed_at: failed.cmd, why: failed.why.slice(0, 400) });
    continue;
  }
  const head = sh('git rev-parse HEAD', into).tail.trim();
  // THE COMMIT IS CHECKED WHERE ONE IS PINNED. A fetch that lands somewhere
  // else is not the source that was declared, whatever it holds.
  if (src.commit && head !== src.commit) {
    repositories.push({ ...src, fetched: true, pinned: false, head, why: `HEAD is ${head} and the source pins ${src.commit}` });
    continue;
  }
  const pattern = new RegExp(sources.document_pattern ?? '\\.(md|mdx|txt)$', 'i');
  let files = 0;
  let count = 0;
  for (const dir of src.paths ?? []) {
    const base = join(into, dir);
    if (!existsSync(base)) continue;
    for (const rel of walk(base, dir)) {
      files += 1;
      if (!pattern.test(rel)) continue;
      const bytes = readFileSync(join(into, rel));
      const stored = join('documents', 'repositories', src.version_tag, short, rel);
      mkdirSync(dirname(join(dirname(outPath), stored)), { recursive: true });
      writeFileSync(join(dirname(outPath), stored), bytes);
      documents.push({
        doc_id: `${src.version_tag}/${src.repo}/${rel}`,
        framework: src.framework,
        version_tag: src.version_tag,
        standing: src.standing,
        source: 'repository',
        repo: src.repo,
        ref: src.ref,
        commit: head,
        licence: src.licence ?? 'unstated',
        path: rel,
        text: stored.split(String.fromCharCode(92)).join('/'),
        bytes: bytes.length,
        words: words(bytes.toString('utf8')),
        sha256: createHash('sha256').update(bytes).digest('hex'),
      });
      count += 1;
    }
  }
  repositories.push({ ...src, fetched: true, pinned: true, head, files, documents: count });
}

if (!keep) { try { rmSync(work, { recursive: true, force: true }); } catch { /* leave it */ } }

const byFramework = {};
for (const d of documents) {
  byFramework[d.framework] ??= { documents: 0, words: 0, version_tags: new Set() };
  byFramework[d.framework].documents += 1;
  byFramework[d.framework].words += d.words;
  byFramework[d.framework].version_tags.add(d.version_tag);
}

// §2.1 stamps a version per component in every run's trace —
// components.corpus among them — so the corpus carries one. It is the digest of
// what the corpus HOLDS rather than a hand-set number: two assemblies that
// produce the same documents produce the same version, and one that does not
// cannot claim to.
const corpusVersion = createHash('sha256')
  .update(documents.map((d) => `${d.doc_id} ${d.sha256}`).sort().join(LF))
  .digest('hex').slice(0, 16);

const manifest = {
  _what: "The sealed corpus of §3.1 and §3.4, as this repository can assemble it. §12 Stage 3 owns it; §4.5-f's gold document sets name doc_ids in it.",
  _built_not_written: 'tools/build-corpus.mjs assembles this from corpus/sources.json. Editing it by hand puts the digests in a second place.',
  _sealed_by_digest: 'Every document carries its sha256 and the package version it came from. A published version is immutable, so re-running the assembler either reproduces this file or names the document that moved — which is the same ground §9-4 freezes the panel on: the FW version, not a copy of the framework.',
  _words_and_not_tokens: 'The counts here are WORDS. τ budgets are in tokens and §6.4 registers a tokenizer this repository does not carry, so calling these tokens would hand a consumer a number in the wrong unit.',
  version: corpusVersion,
  _version_is_derived: "§2.1's trace stamps components.corpus. This is the sha256 of the doc_id and digest of every document it holds, truncated to sixteen hex characters — so the version is a function of the corpus and not a number somebody remembered to advance.",
  _licence: 'Every package on the frozen panel is MIT, and corpus/documents/ carries the prose those packages ship. The documentation sites are fetched from their repositories at pinned commits into corpus/documents/repositories/, which is NOT committed: react.dev and vuejs/docs are CC-BY-4.0, solidjs/solid-docs states no licence, and a repository that re-derives the corpus from pinned commits redistributes nothing. Each document records the licence its repository states.',
  _fetched_not_committed: 'A checkout of this repository holds the manifest and not the repository documents. Run tools/build-corpus.mjs to fetch them; tools/retrieve.mjs refuses a manifest whose documents are not on disk rather than ranking an empty corpus, and tools/check-freeze.mjs reports the state.',
  sources: sourcesPath.split(String.fromCharCode(92)).join('/').replace(/^.*\/(corpus\/)/, '$1'),
  packages,
  repositories,
  frameworks: Object.fromEntries(Object.entries(byFramework).map(([k, v]) => [k, {
    documents: v.documents, words: v.words, version_tags: [...v.version_tags].sort(),
  }])),
  count: documents.length,
  documents,
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(manifest, null, 2) + LF);

console.log(`${documents.length} document(s) from ${packages.filter((p) => p.unpacked).length}/${packages.length} package(s) and ${repositories.filter((r) => r.pinned).length}/${repositories.length} repositories`);
for (const r of repositories) {
  console.log(`  ${r.repo.padEnd(24)} ${r.version_tag.padEnd(16)} ${r.pinned ? `${String(r.documents).padStart(4)} doc(s) at ${r.head.slice(0, 12)}` : `NOT FETCHED — ${(r.why ?? '').split(LF)[0].slice(0, 80)}`}`);
}
for (const [fw, v] of Object.entries(manifest.frameworks)) {
  console.log(`  ${fw.padEnd(8)} ${String(v.documents).padStart(3)} doc(s)  ${String(v.words).padStart(7)} word(s)  ${v.version_tags.join(', ')}`);
}
const failed = packages.filter((p) => !p.unpacked);
for (const p of failed) console.error(`  could not assemble ${p.spec}: ${(p.why ?? '').split(LF)[0]}`);
const unfetched = repositories.filter((r) => !r.pinned);
for (const r of unfetched) console.error(`  could not fetch ${r.repo} at ${r.ref}: ${(r.why ?? '').split(LF)[0]}`);
process.exit(failed.length || unfetched.length ? 1 : 0);
