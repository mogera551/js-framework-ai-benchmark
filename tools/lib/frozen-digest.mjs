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
