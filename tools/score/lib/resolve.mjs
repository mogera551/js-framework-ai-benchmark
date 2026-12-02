// §2.2's reinstatement of an excluded test file: a shipped test file that a
// non-test module of the artifact imports is implementation wearing a test path, so
// it is not excluded from the scored readings. This is the static resolver of
// §6.4's resolver_id, at the size 0.9 needs: literal specifiers of import and
// export … from declarations, dynamic imports and require calls, resolved
// relative to the importing file, and through the aliases the scaffolds declare
// ("@/" to src/ and "$lib/" to src/lib/, the ones the frozen frameworks teach).
// A specifier that is not a literal resolves nothing, and an unresolved edge to a
// module the run wrote reinstates the excluded tests the run edited or created
// (§2.2's unresolved-edge rule): the caller passes those.
import { dirname } from 'node:path';

const SPECIFIER = /(?:import\s+(?:[\s\S]*?\s+from\s+)?|export\s+[\s\S]*?\s+from\s+|import\s*\(\s*|require\s*\(\s*)(['"])([^'"]+)\1/g;

/** The literal specifiers of a module's text. */
export function specifiersOf(text) {
  const out = [];
  let m;
  SPECIFIER.lastIndex = 0;
  while ((m = SPECIFIER.exec(text))) out.push(m[2]);
  return [...new Set(out)];
}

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
 * The excluded test files a run's own modules reinstate. `modules` are the texts the
 * run wrote: { path, text }; a test module is not a reason for reinstatement, so
 * modules that are themselves excluded tests are skipped.
 */
export function reinstated(modules, excluded) {
  const back = new Set();
  for (const m of modules) {
    if (excluded.has(m.path)) continue;
    for (const t of importedTests(m.path, m.text, excluded)) back.add(t);
  }
  return back;
}
