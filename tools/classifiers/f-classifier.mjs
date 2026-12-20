// F's borrowed / invented classifier (§6.2; audit §306, §308).
//
// It runs the framework's own checker on the artifact (tools/classifiers/lib/
// checkers.mjs) and keeps, of its diagnostics, only those the rules of
// catalog/classifiers/f-rules-1.1.json name — an API of the framework that does
// not exist, is misnamed or is called with the wrong signature (INVENTED), or a
// name another framework exports imported from the framework's own package
// (BORROWED). It reads the artifact's code, by the TypeScript tree and the markup
// tokenizer, for the borrowed forms no checker reports: an import from another
// framework's package, a 'use client' directive outside react, and the registered
// table of cross-framework attributes on native elements. A comment, a string or
// page text is never read as code.
//
//   classifyConfidentErrors({ framework, files, excluded })
//     → { borrowed: [occurrence], invented: [occurrence], diagnostics, ms }
//   classifyWith({ framework, files, excluded, diagnostics })   the same, on given diagnostics
//
// files is a Map of POSIX path to text — the artifact; excluded is the set of its
// shipped test files (§2.2), whose diagnostics and forms are not read. An
// occurrence is { rule, file, line, column, detail }, one a position (§6.2's
// micro rate counts them; its macro rate counts artifacts with at least one).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ts, nodes, sourcesOf } from './lib/sources.mjs';
import { check } from './lib/checkers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const RULES_PATH = 'catalog/classifiers/f-rules-1.1.json';
export const FRAMEWORKS = ['angular', 'react', 'solid', 'svelte', 'vue'];

let LOADED = null;
export function rules(root = ROOT) {
  if (!LOADED || LOADED.root !== root) {
    const r = JSON.parse(readFileSync(join(root, RULES_PATH), 'utf8'));
    const ex = JSON.parse(readFileSync(join(root, ...r.exports.split('/')), 'utf8'));
    LOADED = { root, rules: r, exports: ex.frameworks };
  }
  return LOADED;
}

// ---- packages and names ------------------------------------------------------------

const matches = (pattern, module) => (pattern.endsWith('/*') ? module.startsWith(pattern.slice(0, -1)) : module === pattern);
export const ownModule = (r, fw, module) => r.packages[fw].some((p) => matches(p, module));
export const foreignFramework = (r, fw, module) => FRAMEWORKS.find((other) => other !== fw && ownModule(r, other, module)) ?? null;
const exportedBy = (ex, fw, name) => Object.values(ex[fw].modules).some((list) => Array.isArray(list) && list.includes(name));

/** The directory names a framework's packages install under, for typeof import("…") paths. */
const INSTALL_DIRS = {
  react: ['/node_modules/react/', '/node_modules/react-dom/', '/node_modules/@types/react/', '/node_modules/@types/react-dom/'],
  vue: ['/node_modules/vue/', '/node_modules/@vue/'],
  svelte: ['/node_modules/svelte/', '/node_modules/@sveltejs/kit/'],
  solid: ['/node_modules/solid-js/'],
  angular: ['/node_modules/@angular/'],
};

/** Per file: the local names imported by name and whole from the framework's packages. */
function importsByFile(r, fw, scripts) {
  const out = new Map();
  for (const s of scripts) {
    const entry = out.get(s.file) ?? { named: new Set(), whole: new Set() };
    for (const st of s.sf.statements) {
      if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier) || !ownModule(r, fw, st.moduleSpecifier.text)) continue;
      const c = st.importClause;
      if (c?.name) entry.whole.add(c.name.text);
      if (c?.namedBindings && ts.isNamespaceImport(c.namedBindings)) entry.whole.add(c.namedBindings.name.text);
      if (c?.namedBindings && ts.isNamedImports(c.namedBindings)) for (const e of c.namedBindings.elements) entry.named.add(e.name.text);
    }
    out.set(s.file, entry);
  }
  return out;
}

// ---- the diagnostics ---------------------------------------------------------------

const offsetOf = (text, line, column) => {
  let at = 0;
  for (let l = 1; l < line; l += 1) { const n = text.indexOf('\n', at); if (n < 0) return text.length; at = n + 1; }
  return at + column - 1;
};

/** The innermost call or new expression in a script around a file offset, or null. */
function callAt(scripts, file, offset) {
  let best = null;
  for (const s of scripts.filter((x) => x.file === file)) {
    const local = offset - s.offset;
    if (local < 0 || local > s.text.length) continue;
    for (const n of nodes(s.sf)) {
      if (!(ts.isCallExpression(n) || ts.isNewExpression(n))) continue;
      const a = n.getStart(s.sf);
      const b = n.getEnd();
      if (local >= a && local < b && (!best || b - a < best.span)) best = { node: n, span: b - a };
    }
  }
  return best?.node ?? null;
}

const rootIdentifier = (e) => {
  while (e && (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) || ts.isNonNullExpression(e) || ts.isParenthesizedExpression(e))) e = e.expression;
  return e && ts.isIdentifier(e) ? e.text : null;
};

function classifyDiagnostic(d, { r, ex, fw, ambient, imports, scripts, texts }) {
  const at = { file: d.file, line: d.line, column: d.column };
  const m = (re) => re.exec(d.message);
  if (r.invented.import.codes.includes(d.code)) {
    const x = m(/^(?:Module )?'"(.+?)"' has no exported member(?: named)? '(.+?)'/);
    if (!x || !ownModule(r, fw, x[1])) return null;
    const other = FRAMEWORKS.filter((o) => o !== fw && exportedBy(ex, o, x[2]));
    if (other.length && !exportedBy(ex, fw, x[2])) return { cls: 'borrowed', rule: 'foreign-name', ...at, detail: `${x[2]} from ${x[1]} (${other.join(', ')})` };
    return { cls: 'invented', rule: 'import', ...at, detail: `${x[2]} from ${x[1]}` };
  }
  if (r.invented.module.codes.includes(d.code)) {
    const x = m(/^Cannot find module '(.+?)'/);
    return x && ownModule(r, fw, x[1]) ? { cls: 'invented', rule: 'module', ...at, detail: x[1] } : null;
  }
  if (r.invented.member.codes.includes(d.code)) {
    const x = m(/^Property '(.+?)' does not exist on type '(.+?)'\./s);
    if (!x) return null;
    const type = x[2].replace(/^readonly /, '');
    const imp = /^typeof import\("(.+?)"\)/.exec(type);
    if (imp) return INSTALL_DIRS[fw].some((dir) => `${imp[1].replace(/\\/g, '/')}/`.includes(dir)) ? { cls: 'invented', rule: 'member', ...at, detail: `${x[1]} on ${type}` } : null;
    const tof = /^typeof ([A-Za-z_$][\w$]*)/.exec(type);
    if (tof) return (imports.get(d.file)?.whole.has(tof[1]) || (ambient && ambient.test(tof[1]))) ? { cls: 'invented', rule: 'member', ...at, detail: `${x[1]} on ${type}` } : null;
    const name = /^([A-Za-z_$][\w$]*)/.exec(type)?.[1];
    return name && exportedBy(ex, fw, name) ? { cls: 'invented', rule: 'member', ...at, detail: `${x[1]} on ${type}` } : null;
  }
  if (r.invented.call.codes.includes(d.code)) {
    const text = texts.get(d.file);
    if (text === undefined) return null;
    const call = callAt(scripts, d.file, offsetOf(text, d.line, d.column));
    if (!call) return null;
    const e = call.expression;
    const own = imports.get(d.file) ?? { named: new Set(), whole: new Set() };
    const root = rootIdentifier(e);
    const fwCallee = ts.isIdentifier(e) ? (own.named.has(e.text) || (ambient && ambient.test(e.text)))
      : !!root && (own.whole.has(root) || (ambient && ambient.test(root)));
    return fwCallee ? { cls: 'invented', rule: 'call', ...at, detail: e.getText().slice(0, 60) } : null;
  }
  if (r.invented.ambient.codes.includes(d.code)) {
    const x = m(/^Cannot find name '(.+?)'/);
    return x && ambient && ambient.test(x[1]) ? { cls: 'invented', rule: 'ambient', ...at, detail: x[1] } : null;
  }
  return null;
}

// ---- the forms read from the code --------------------------------------------------

const JSX_IDIOMS = {
  react: (n) => n === 'class' || n === 'for' || n === 'classList' || /^on[a-z]+$/.test(n) || /^v-/.test(n),
  solid: (n) => n === 'className' || n === 'htmlFor' || /^v-/.test(n),
};
const TEMPLATE_IDIOMS = {
  svelte: (n) => n === 'className' || n === 'htmlFor' || /^on[A-Z]/.test(n) || /^(v-|@|:|\*ng|ng-)/.test(n) || /^\(.*\)$/.test(n) || /^\[.*\]$/.test(n),
  vue: (n) => n === 'className' || n === 'htmlFor' || /^on[A-Z]/.test(n) || /^(on:|bind:|class:|\*ng|ng-)/.test(n) || /^\(.*\)$/.test(n) || /^\[.*\]$/.test(n),
  angular: (n) => n === 'className' || n === 'htmlFor' || /^on[A-Z]/.test(n) || /^(v-|:|on:|bind:|class:|ng-)/.test(n),
};
const TEMPLATE_MODE = { svelte: 'svelte', vue: 'vue', angular: 'html' };
const NATIVE = /^[a-z][a-z0-9]*$/;

const lineCol = (text, offset) => {
  const before = text.slice(0, offset).split('\n');
  return { line: before.length, column: before.at(-1).length + 1 };
};

function codeForms({ r, fw, scripts, templates, texts }) {
  const out = [];
  const where = (file, offset) => ({ file, ...lineCol(texts.get(file) ?? '', offset) });
  for (const s of scripts) {
    for (const st of s.sf.statements) {
      if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier)) {
        const other = foreignFramework(r, fw, st.moduleSpecifier.text);
        if (other) out.push({ cls: 'borrowed', rule: 'foreign-import', ...where(s.file, s.offset + st.getStart(s.sf)), detail: `${st.moduleSpecifier.text} (${other})` });
      }
    }
    if (fw !== 'react') {
      for (const st of s.sf.statements) {
        if (!ts.isExpressionStatement(st) || !ts.isStringLiteral(st.expression)) break; // the directive prologue only
        if (st.expression.text === 'use client' || st.expression.text === 'use server') out.push({ cls: 'borrowed', rule: 'directive', ...where(s.file, s.offset + st.getStart(s.sf)), detail: st.expression.text });
      }
    }
    if (JSX_IDIOMS[fw]) {
      for (const n of nodes(s.sf)) {
        if (!ts.isJsxAttribute(n)) continue;
        const el = n.parent?.parent;
        if (!el || !(ts.isJsxOpeningElement(el) || ts.isJsxSelfClosingElement(el)) || !ts.isIdentifier(el.tagName) || !NATIVE.test(el.tagName.text)) continue;
        const name = n.name.getText(s.sf);
        if (JSX_IDIOMS[fw](name)) out.push({ cls: 'borrowed', rule: 'jsx-attribute', ...where(s.file, s.offset + n.getStart(s.sf)), detail: `${name} on <${el.tagName.text}>` });
      }
    }
  }
  if (TEMPLATE_IDIOMS[fw]) {
    for (const t of templates.filter((x) => x.mode === TEMPLATE_MODE[fw])) {
      for (const el of t.elements) {
        if (!NATIVE.test(el.name)) continue;
        for (const a of el.attrs) {
          if (TEMPLATE_IDIOMS[fw](a.name)) out.push({ cls: 'borrowed', rule: 'template-attribute', ...where(t.file, t.offset + a.at), detail: `${a.name} on <${el.name}>` });
        }
      }
    }
  }
  return out;
}

/** Classify one artifact on diagnostics already taken (the self-test gives its own). */
export function classifyWith({ framework: fw, files, excluded = new Set(), diagnostics, root = ROOT }) {
  const { rules: r, exports: ex } = rules(root);
  if (!r.packages[fw]) throw new Error(`${RULES_PATH} registers no packages for ${fw}`);
  const read = new Map([...files].filter(([p]) => p.startsWith('src/') && !excluded.has(p)).map(([p, t]) => [p, t.replace(/\r\n/g, '\n')]));
  const { scripts, templates } = sourcesOf(read);
  const ambient = r.ambient[fw] ? new RegExp(r.ambient[fw]) : null;
  const imports = importsByFile(r, fw, scripts);
  const fromDiagnostics = diagnostics
    .filter((d) => read.has(d.file))
    .map((d) => classifyDiagnostic(d, { r, ex, fw, ambient, imports, scripts, texts: read }))
    .filter(Boolean);
  const all = [...fromDiagnostics, ...codeForms({ r, fw, scripts, templates, texts: read })];
  const seen = new Set();
  const out = { borrowed: [], invented: [] };
  for (const o of all) {
    const k = `${o.cls}|${o.file}|${o.line}|${o.column}|${o.rule}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out[o.cls].push({ rule: o.rule, file: o.file, line: o.line, column: o.column, detail: o.detail });
  }
  return out;
}

/** Classify one artifact: run the framework's checker on it, then classifyWith. */
export function classifyConfidentErrors({ framework, files, excluded = new Set(), root = ROOT }) {
  const checked = check(framework, files, { root });
  return { ...classifyWith({ framework, files, excluded, diagnostics: checked.diagnostics, root }), diagnostics: checked.diagnostics, ms: checked.ms };
}
