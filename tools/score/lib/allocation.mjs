// Whether a point holds the runs its allocation asks for (§10-1; frozen with the
// harness, catalog/harness-<v>.json). A hole is a missing observation, not a zero:
// the scorer names the cells that are short instead of scoring them.

const label = (c) => (c.tau ? `${c.condition}-${c.tau}` : c.condition);

/** The expected run count per (task, condition, variant) for the two allocations. */
export function expectedUnits(cells) {
  const out = new Map();
  for (const c of cells) {
    const key = `${c.task}|${label(c)}|${c.variant}`;
    if (!out.has(key)) out.set(key, { floor: 0, recommended: 0 });
    const u = out.get(key);
    u.floor += c.seeds.floor;
    u.recommended += c.seeds.recommended;
  }
  return out;
}

/** A point's runs held against the allocation: which one it matches, or the cells
 *  that differ. A point may carry a third allocation only as a mismatch list. */
export function checkAllocation(runs, cells) {
  const expect = expectedUnits(cells);
  const got = new Map();
  for (const r of runs) {
    const key = `${r.task}|${r.cond}|${r.variant}`;
    got.set(key, (got.get(key) ?? 0) + 1);
  }
  const matches = { floor: true, recommended: true };
  const missing = [];
  for (const [key, e] of expect) {
    const n = got.get(key) ?? 0;
    for (const kind of ['floor', 'recommended']) if (n !== e[kind]) matches[kind] = false;
    if (n !== e.floor && n !== e.recommended) missing.push({ unit: key, got: n, floor: e.floor, recommended: e.recommended });
  }
  // A unit the allocation does not name at all (a run outside the plan).
  const unplanned = [...got.keys()].filter((k) => !expect.has(k)).map((k) => ({ unit: k, got: got.get(k) }));
  const kind = unplanned.length ? null : matches.floor ? 'floor' : matches.recommended ? 'recommended' : null;
  return { kind, units_expected: expect.size, units_seen: got.size, missing, unplanned, runs: runs.length };
}
