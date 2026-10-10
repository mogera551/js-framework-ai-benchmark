// The pure half of tools/measure-static.mjs: reading what a lint or a type
// check printed, attributing each finding to the example it is about, and
// deciding §5.2-I's route verdict for a pair. Kept apart from the sweep so the
// self-test can drive it on outputs it wrote itself, including the ones a sweep
// must refuse rather than read (audit §217).

const SEP = String.fromCharCode(92);
// svelte-check's machine output escapes the separator inside its quoted path,
// so a Windows path arrives with two backslashes between segments; a run of
// separators of either kind is one separator (audit §217: the first sweep
// attributed none of svelte-check's sixty flagged files for want of this).
const norm = (p) => String(p).split(SEP).join('/').replace(/\/{2,}/g, '/');

/**
 * The example a path is about, or null. Example files are named
 * `<kind>-<two-digit id>.<ext>` under `n-<norm>/<framework>/`; an Angular
 * inline template is reported under a virtual path below its .ts file, so the
 * match tolerates anything after the extension.
 */
export function attribute(path) {
  const m = norm(path).match(/(n-[^/]+)\/(react|vue|svelte|solid|angular)\/(violation|reference)-(\d{2})\.[a-z]+/);
  if (!m) return null;
  return { norm: m[1], framework: m[2], kind: m[3], id: m[4] };
}

/**
 * ESLint's JSON formatter, read into flagged files. A fatal message is a file
 * the linter could not parse, which is a fault of the sweep and not a finding
 * about the example, so it is returned apart and never counted as a flag.
 */
export function readEslint(results) {
  const seen = new Set();
  const flagged = new Map();
  const fatal = [];
  for (const r of results) {
    const path = norm(r.filePath);
    seen.add(path);
    const real = (r.messages ?? []).filter((m) => !m.fatal);
    if ((r.messages ?? []).some((m) => m.fatal)) fatal.push(path);
    if (real.length) flagged.set(path, [...new Set(real.map((m) => m.ruleId ?? 'unnamed'))]);
  }
  return { seen, flagged, fatal };
}

/**
 * tsc and vue-tsc under --pretty false: `path(line,col): error TS1234: text`.
 * Lines that do not have that shape (continuations, summaries) are ignored.
 */
export function readTsc(text) {
  const flagged = new Map();
  for (const line of String(text).split(/\r?\n/)) {
    const m = line.match(/^(.+?)\((\d+),(\d+)\): error (TS\d+):/);
    if (!m) continue;
    const path = norm(m[1]);
    flagged.set(path, [...new Set([...(flagged.get(path) ?? []), m[4]])]);
  }
  return { flagged };
}

/**
 * svelte-check --output machine: `<time> ERROR|WARNING "path" l:c "text"`,
 * closed by `<time> COMPLETED <n> FILES <e> ERRORS <w> WARNINGS ...`. Warnings
 * count, as they did at Stage 2: they are the only half of any static route
 * that came close to a norm. A run with no COMPLETED line did not finish.
 */
export function readSvelteCheck(text) {
  const flagged = new Map();
  let completed = null;
  for (const line of String(text).split(/\r?\n/)) {
    const d = line.match(/^\d+\s+(ERROR|WARNING)\s+"([^"]+)"\s+\d+:\d+\s+"(.*)"/);
    if (d) {
      const path = norm(d[2]);
      const code = (d[3].match(/\(([a-z_]+)\)\s*$/) ?? [])[1] ?? d[1].toLowerCase();
      flagged.set(path, [...new Set([...(flagged.get(path) ?? []), code])]);
      continue;
    }
    const c = line.match(/^\d+\s+COMPLETED\s+(\d+)\s+FILES\s+(\d+)\s+ERRORS\s+(\d+)\s+WARNINGS/);
    if (c) completed = { files: Number(c[1]), errors: Number(c[2]), warnings: Number(c[3]) };
  }
  return { flagged, completed };
}

/**
 * §5.2-I's verdict for one pair. The sample is the first N_ex violation ids in
 * the catalog's published order, and each is judged with the reference that
 * carries its id. A route passes only when every sample violation is flagged
 * and no sample reference is. The static route is "the submitted lint / type
 * check", so a file either half flags is flagged by the route.
 */
export function verdict({ sample, lint, type }) {
  const count = (set, kind) => sample.filter((id) => set.has(`${kind}-${id}`)).length;
  const union = new Set([...lint, ...type]);
  const row = {
    lint: { violations_flagged: count(lint, 'violation'), references_flagged: count(lint, 'reference') },
    type_check: { violations_flagged: count(type, 'violation'), references_flagged: count(type, 'reference') },
    route: { violations_flagged: count(union, 'violation'), references_flagged: count(union, 'reference') },
  };
  row.passes = row.route.violations_flagged === sample.length && row.route.references_flagged === 0;
  return row;
}

/**
 * The runtime route's verdict for a pair, from per-example readings: `v` and
 * `r` map a two-digit id to whether that example produced a diagnostic. The
 * sample is the first N_ex violation ids in the published order (byte-wise over
 * the file names, which for two-digit ids is ascending id), each judged with
 * its reference; examples past it are the surplus and are counted apart.
 * tools/measure-runtime.mjs judged every example driven and required that count
 * to equal N_ex, which no pair could meet once the surplus was authored at
 * a3d8a8c — the error tools/check-examples.mjs had been corrected for (audit
 * §217).
 */
export function runtimeVerdict({ v, r, nEx }) {
  const ids = [...v.keys()].sort();
  const sample = ids.slice(0, nEx);
  const surplus = ids.slice(nEx);
  const spoke = (m, list) => list.filter((id) => m.get(id) === true).length;
  return {
    violations_driven: sample.length,
    violations_with_a_diagnostic: spoke(v, sample),
    references_driven: sample.filter((id) => r.has(id)).length,
    references_with_a_diagnostic: spoke(r, sample),
    surplus: { examples: surplus.length, violations_with_a_diagnostic: spoke(v, surplus), references_with_a_diagnostic: spoke(r, surplus) },
    passes: sample.length === nEx && sample.every((id) => r.has(id)) && spoke(v, sample) === nEx && spoke(r, sample) === 0,
  };
}

/**
 * The runtime route's reproduction, against a row of tools/measure-runtime.mjs.
 * The verdict is the check; the two counts are published beside it.
 */
export function runtimeReproduces(recorded, measured) {
  const moved = [
    ['violations_with_a_diagnostic', recorded?.violations_with_a_diagnostic, measured?.violations_with_a_diagnostic],
    ['references_with_a_diagnostic', recorded?.references_with_a_diagnostic, measured?.references_with_a_diagnostic],
  ].filter(([, a, b]) => a !== b).map(([f, a, b]) => `${f} ${a ?? 'unrecorded'} -> ${b ?? 'unmeasured'}`);
  return { verdict: measured != null && recorded?.passes === measured.passes, counts_moved: moved };
}

/**
 * §5.2-I's classification of a pair from its two routes: surfaced where either
 * passes, silent otherwise.
 */
export const classify = (staticPasses, runtimePasses) => (staticPasses || runtimePasses ? 'surfaced' : 'silent');

/**
 * Whether a measured row reproduces a recorded one. The acceptance check is on
 * the verdict — the surfaced / silent entry — and the counts are compared and
 * published beside it, since a count moving under a standing verdict is the
 * thing §7.5's catalog reproduction failures row is the measure of.
 */
export function reproduces(recorded, measured) {
  const fields = [
    ['lint', 'violations_flagged'], ['lint', 'references_flagged'],
    ['type_check', 'violations_flagged'], ['type_check', 'references_flagged'],
  ];
  const moved = fields
    .filter(([h, f]) => (recorded?.[h]?.[f] ?? null) !== measured[h][f])
    .map(([h, f]) => `${h}.${f} ${recorded?.[h]?.[f] ?? 'unrecorded'} -> ${measured[h][f]}`);
  return { verdict: recorded?.passes === measured.passes, counts_moved: moved };
}
