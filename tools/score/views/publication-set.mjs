// §2.4's publication set as this version publishes it (audit §272): which runs'
// traces are in it, what is withheld and how each withheld member is still
// carried, what is published by reference, and what the set does not let a
// reader re-derive.
//
// A RUN'S SIDE IS READ, NOT ASSUMED. §9-1 splits each task into a public and a
// held-out variant, and every task manifest says which of its variant files is
// which (variant_split). A run names its variant as the header's prompt_variant,
// so its side is that file looked up in its task's split. The header's own
// task.variant is not read for this: the harness writes it as the constant
// "public" (tools/harness.mjs), which is wrong on every held-out run — and that
// count is published here rather than corrected in the traces, which are the
// record.
//
// WHY THE SECTION EXISTS. At 0.9, §10-1's allocation runs both variant files of
// every task as the two paraphrase variants §4.5-a asks for, while §9-1's split
// declares the second of them held out. The scorer pools both, so every
// published value reads runs whose traces §2.4 withholds — and §2.4 excepts the
// contamination gap row alone. The user chose on 2026-12-14 to publish the
// public side and disclose this rather than publish the held-out side or
// re-score (audit §272; carry-forward 17).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { taskManifest } from '../lib/runs.mjs';

/**
 * The side a run's prompt variant is on in its task's split, or null where neither
 * side names it. The split is the one the version's runs were made under: 1.1
 * rotated v2 onto the public side of the tasks it runs (§9-3, audit §322), and a
 * manifest it rotated keeps 0.9's split as variant_split.as_frozen_at_0_9, which
 * the first measurement's runs are read against.
 */
export function sideOf(manifest, variant, version = null) {
  const file = `variants/${variant}.md`;
  const split = (version === '0.9' ? manifest?.variant_split?.as_frozen_at_0_9 : null) ?? manifest?.variant_split;
  if (split?.public?.includes(file)) return 'public';
  if (split?.held_out?.includes(file)) return 'held_out';
  return null;
}

/** Per model, the runs on each side; refuses a run whose variant neither side names. */
export function runSides(runs, { root, version = null }) {
  const perModel = {};
  const unplaced = [];
  let mislabelled = 0;
  for (const r of runs) {
    const side = sideOf(taskManifest(root, r.task), r.variant, version);
    if (!side) { unplaced.push(r.file); continue; }
    const m = r.model?.name ?? String(r.model);
    perModel[m] ??= { public: 0, held_out: 0 };
    perModel[m][side] += 1;
    if (side === 'held_out' && r.header_variant !== 'held-out') mislabelled += 1;
  }
  if (unplaced.length) throw new Error(`${unplaced.length} run(s) whose prompt variant neither side of its task's variant_split names (§9-1): ${unplaced.slice(0, 3).join(', ')}`);
  const total = (k) => Object.values(perModel).reduce((a, x) => a + x[k], 0);
  return { perModel, public: total('public'), held_out: total('held_out'), mislabelled };
}

const licenceOf = (r) => (/^unstated/.test(r.licence ?? '') || !r.licence ? 'unstated' : r.licence);

/**
 * The licence each pinned documentation source states, counted over corpus/sources.json's
 * entries — a repository at one pinned commit or tag each, so a repository pinned at two
 * versions counts twice — with the distinct repositories that state none.
 */
export function sourceLicences(sources) {
  const out = {};
  for (const r of sources.repositories ?? []) out[licenceOf(r)] = (out[licenceOf(r)] ?? 0) + 1;
  return out;
}
export const unlicensedRepositories = (sources) => [...new Set((sources.repositories ?? []).filter((r) => licenceOf(r) === 'unstated').map((r) => r.repo))].sort();

export function publicationSet(runs, { root, version }) {
  const sides = runSides(runs, { root, version });
  const stamps = runs[0]?.stamps ?? {};
  const tasksAt = stamps.tasks ?? 'tasks@?';
  const sealedAt = /sealed@[0-9a-f]+/.exec(stamps.corpus ?? '')?.[0] ?? 'sealed@?';
  const sources = JSON.parse(readFileSync(join(root, 'corpus', 'sources.json'), 'utf8'));
  const manifest = JSON.parse(readFileSync(join(root, 'corpus', 'manifest.json'), 'utf8'));
  const stage5 = JSON.parse(readFileSync(join(root, 'catalog', `registry-stage5-${version}.json`), 'utf8'));
  const repos = new Set(sources.repositories.map((r) => r.repo)).size;
  const unlicensed = unlicensedRepositories(sources);
  return {
    section: '§2.4',
    traces: {
      rule: 'a run\'s side is its prompt variant looked up in its task\'s variant_split (§9-1); the public side\'s traces, checkpoint trees and submitted trees are published, and the held-out side\'s are withheld, following the variant (§2.4, §9-4)',
      published: sides.public,
      withheld: sides.held_out,
      per_model: sides.perModel,
      withheld_carried_as: `the SHA-256 of each withheld trace, listed in the bundle's manifest, so that the trace-set digest registry-stage5@${stage5.digest} names (${stage5.sources?.traces?.traces} traces, ${stage5.sources?.traces?.sha256}) is recomputed from the published traces and those digests`,
      submitted_trees: 'each published submission\'s files, stored once per content and listed per submission, so that every tree_hash is recomputed from the published set (§2.2\'s formula: path, NUL, the file read as UTF-8, one line per file in the snapshot\'s order, joined by LF)',
      checkpoint_trees: 'published beside each public-side trace as the harness kept them (<trace>.checkpoints/, audit §255): scoring reads them for the evidential test, K\'s end tree and B, though no trace binds them by hash (§2.4\'s residue)',
    },
    re_derivability: {
      published_values: `read both sides: every scored cell pools the public and the held-out variant of its task, §10-1's allocation running the two variant files as the paraphrase variants §4.5-a asks for while §9-1's split declares the second held out; a reader re-derives the values over the public side's ${sides.public} runs only, not as published, and §2.4 excepts the contamination gap row alone (audit §272; carry-forward 17)`,
      header_label: `${sides.mislabelled} held-out run(s) carry task.variant "public" in their run header, the harness writing the field as a constant (carry-forward 17); the published set holds public-side runs only, so no published header carries it`,
    },
    withheld_members: [
      { member: 'the held-out variant of every task (§9-1)', carried_by: `${tasksAt}; the contamination gap row (L849); the withheld traces by digest` },
      { member: 'the held-out side\'s Comprehension answer schemas and keys (§4.5-e)', carried_by: `${tasksAt}; the contamination gap row states the type outside the test, §4.5-e's equal-rate condition not being discharged at this version` },
      { member: 'the harness-held core acceptance set (§4.5-c)', carried_by: `${tasksAt}; each task manifest's core / shipped split, runner manifest and core assertion count; every core verdict, as the core[] of the published traces (§2.2)` },
    ],
    sealed_corpus: {
      published_as: `a reference and a seal: the pinned sources (corpus/sources.json: ${sources.repositories.length} documentation sources, ${repos} repositories each at a pinned commit or tag per version, and ${(sources.packages ?? []).length} packages at pinned versions), the seal (corpus/manifest.json, ${sealedAt}, ${manifest.count} documents with a SHA-256 each) and the assembler (tools/build-corpus.mjs), which re-derives the manifest or names the document that moved; the documents themselves are not redistributed`,
      licences_per_pinned_source: sourceLicences(sources),
      departure: `§2.4 publishes a content-side member as the artifact itself; the documents are third-party texts and ${unlicensed.length === 1 ? 'one repository' : `${unlicensed.length} repositories`} (${unlicensed.join(', ')}) state${unlicensed.length === 1 ? 's' : ''} no licence, so the set carries what fetches and verifies them instead, and the corpus is re-derivable only while its sources stay published (audit §272; carry-forward 18)`,
    },
    set_aside: 'the public-side traces among the eleven runs set aside in audit §261 are published apart from the scored set and enter no value',
    not_published: [
      'the first sonnet half, 2,758 runs under tasks@0c78198734bbe449 (audits §258, §259)',
      'the instrument side as programs: the harness, the retriever, the judge and the tokenizer are published as their identifiers, which §2.4 states is the weaker of its two guarantees',
    ],
  };
}
