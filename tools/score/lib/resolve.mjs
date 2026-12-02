// §2.2's reinstatement of an excluded test file: a shipped test file that a
// non-test module of the artifact imports is implementation wearing a test path, so
// it is not excluded from the scored readings. This is the static resolver of
// §6.4's resolver_id, at the size 0.9 needs: literal specifiers of import and
// export … from declarations, dynamic imports and require calls, resolved relative
// to the importing file, and through the aliases the scaffolds declare ("@/" to
// src/ and "$lib/" to src/lib/, the ones the frozen frameworks teach). A bare
// specifier names a package and not a file of the artifact, and is no edge.
//
// Two rules decide R, the reinstated set (§2.2):
//   - every member of E that some module outside E \ R imports on an edge the
//     resolver follows, taken to the least fixed point — a reinstated test is itself
//     such a module;
//   - where a module outside E \ R the run edited or created carries an edge the
//     resolver leaves unresolved, inside a change hunk the registered differ
//     reports for it, every member of E the run edited or created.
// The modules are the ones the run wrote: a scaffold's own modules do not import
// the tests it ships.
import { dirname } from 'node:path';

const SPECIFIER = /(?:import\s+(?:[\s\S]*?\s+from\s+)?|export\s+[\s\S]*?\s+from\s+|import\s*\(\s*|require\s*\(\s*)(['"])([^'"]+)\1/g;
// A dynamic import or a require whose argument is not a quoted string.
const COMPUTED = /\b(?:import|require)\s*\(\s*(?!['"])/;

/** The literal specifiers of a module's text. */
export function specifiersOf(text) {
  const out = [];
  let m;
  SPECIFIER.lastIndex = 0;
  while ((m = SPECIFIER.exec(text))) out.push(m[2]);
  return [...new Set(out)];
}

/** Whether any of these lines carries an edge whose specifier is computed. */
export const hasComputedEdge = (lines) => lines.some((l) => COMPUTED.test(l));

const norm = (p) => {
  const parts = [];
  for (const s of p.split('/')) {
    if (s === '' || s === '.') continue;
    if (s === '..') parts.pop();
    else parts.push(s);
  }
  return parts.join('/');
};

const EXT = ['', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.vue', '.svelte', '.html', '/index.ts', '/index.tsx', '/index.js'];

/** The candidates a specifier names, or [] for a bare or unresolvable one. */
export function candidates(fromPath, spec) {
  let base = null;
  if (spec.startsWith('.')) base = norm(`${dirname(fromPath)}/${spec}`);
  else if (spec.startsWith('@/')) base = norm(`src/${spec.slice(2)}`);
  else if (spec.startsWith('$lib/')) base = norm(`src/lib/${spec.slice(5)}`);
  if (base === null) return [];
  return EXT.map((e) => base + e);
}

/** Which of the excluded test paths a text at `fromPath` imports. */
export function importedTests(fromPath, text, excluded) {
  const found = new Set();
  for (const spec of specifiersOf(text)) for (const c of candidates(fromPath, spec)) if (excluded.has(c)) found.add(c);
  return [...found];
}

/**
 * The reinstated set R. `modules` are the files the run edited or created, each
 * { path, text, hunkLines } — hunkLines the new-side lines of its change hunks;
 * `excluded` the set E. A module that is an excluded test is not a reason for
 * reinstatement until it has been reinstated itself.
 */
export function reinstated(modules, excluded) {
  const R = new Set();
  const byPath = new Map(modules.map((m) => [m.path, m]));
  const live = () => modules.filter((m) => !excluded.has(m.path) || R.has(m.path));
  for (let grew = true; grew;) {
    grew = false;
    for (const m of live()) {
      for (const t of importedTests(m.path, m.text, excluded)) if (!R.has(t)) { R.add(t); grew = true; }
    }
    // The unresolved-edge rule, over the modules outside E \ R.
    if (live().some((m) => hasComputedEdge(m.hunkLines ?? []))) {
      for (const t of excluded) if (byPath.has(t) && !R.has(t)) { R.add(t); grew = true; }
    }
  }
  return R;
}
