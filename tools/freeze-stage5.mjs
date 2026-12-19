#!/usr/bin/env node
// Freeze the registry values §12 Stage 5 sets — B's absolute knots and F's slope —
// as an extension of the registry the panel's runs stamped (audit §271).
//
//   node tools/freeze-stage5.mjs [--version 0.9]
//
// It reads corpus/stage-5-<v>.json (tools/record-stage5.mjs) and writes
// catalog/registry-stage5-<v>.json, whose identity is the version, the registry it
// extends and the two values (tools/lib/stage5-registry.mjs). Why an extension and
// not a replacement is written there: the runs that set the values cannot have run
// under a registry carrying them, and the registry they stamped is not replaced.
//
// A FROZEN OBJECT IS NOT REWRITTEN, as for every object tools/freeze-components.mjs
// freezes: where the file exists the identity is recomputed from the record, the
// same one leaves the file untouched, and a different one is refused.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { frozenDigest, registryIdentity } from './lib/frozen-digest.mjs';
import { stage5RegistryIdentity, stage5RegistryPath, stage5RecordPath, STAGE5_STEM } from './lib/stage5-registry.mjs';
import { guardArgs } from './lib/cli.mjs';

guardArgs(import.meta.url, { string: ['--version'] });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LF = String.fromCharCode(10);
const args = process.argv.slice(2);
const i = args.indexOf('--version');
const VERSION = i >= 0 ? args[i + 1] : '0.9';
const refuse = (why) => { console.error(`NOT FROZEN: ${why}`); process.exit(2); };

const recordRel = stage5RecordPath(VERSION);
if (!existsSync(join(ROOT, recordRel))) refuse(`no ${recordRel}; tools/record-stage5.mjs writes it`);
const recordText = readFileSync(join(ROOT, recordRel), 'utf8');
const record = JSON.parse(recordText);
const registryRel = `catalog/registry-${VERSION}.json`;
const registry = JSON.parse(readFileSync(join(ROOT, registryRel), 'utf8'));
if (frozenDigest(registryIdentity(registry)) !== registry.digest) refuse(`${registryRel} does not hash to registry@${registry.digest}`);
if (record.panel?.registry_the_runs_stamped !== `registry@${registry.digest}`) refuse(`${recordRel} was read off runs that stamped ${record.panel?.registry_the_runs_stamped}, not registry@${registry.digest}`);

const b = record.cross_fw_registry?.b_knots;
const f = record.cross_fw_registry?.f_slope;
if (!b || !f) refuse(`${recordRel} carries no cross-FW registry values`);
const values = {
  B: b.state
    ? { knots: null, state: b.state, panel: b.panel, row: '§6.4 B transfer function' }
    : { lower_knot: b.lower_knot, upper_knot: b.upper_knot, unit: 'tokens, in the registered tokenizer', row: '§6.4 B transfer function' },
  F: { slope: null, state: f.state, row: '§6.4 F transfer function' },
};
const identity = { version: VERSION, extends: { digest: registry.digest }, values };
const digest = frozenDigest(stage5RegistryIdentity(identity));
const outRel = stage5RegistryPath(VERSION);
const outPath = join(ROOT, outRel);
if (existsSync(outPath)) {
  const held = JSON.parse(readFileSync(outPath, 'utf8'));
  if (held.digest === digest && frozenDigest(stage5RegistryIdentity(held)) === digest) {
    console.log(`${outRel} — ${STAGE5_STEM}@${digest} already frozen; left untouched`);
    process.exit(0);
  }
  refuse(`${outRel} holds ${STAGE5_STEM}@${held.digest} and the record now gives ${digest}; a frozen object is not rewritten`);
}
const out = {
  _what: `The registry values §12 Stage 5 of ${VERSION} set (§6.4's B and F transfer rows), frozen as an extension of registry@${registry.digest}, the registry the panel's runs stamped. The runs' stamps keep that registry, as §2.1 reads the stamp off the run header; the publication carries this object beside it (§2.4). ${STAGE5_STEM}@v is the digest of its identity: the version, the registry it extends and these values (tools/lib/stage5-registry.mjs, audit §271).`,
  version: VERSION,
  extends: { stem: 'registry', digest: registry.digest, path: registryRel },
  values,
  sources: {
    stage_5_record: { path: recordRel, sha256: createHash('sha256').update(recordText.split('\r\n').join(LF)).digest('hex') },
    traces: record.panel.traces,
  },
  digest,
  frozen_at_utc: new Date().toISOString(),
};
writeFileSync(outPath, JSON.stringify(out, null, 2) + LF);
console.log(`${outRel} — ${STAGE5_STEM}@${digest} frozen, extending registry@${registry.digest}`);
