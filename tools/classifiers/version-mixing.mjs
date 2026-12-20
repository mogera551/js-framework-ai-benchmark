// T's version-mixing classifier (§5.2-T; audit §306): whether a Migration run's
// final artifact still holds a previous-version form its task names.
//
// The forms are the ones catalog/classifiers/version-forms-1.1.json registers per
// task and framework, and each is a pattern implemented below by the words the
// registry gives it. The patterns read code — the TypeScript tree of each script,
// the attributes of each template's elements (tools/classifiers/lib/) — and never
// a comment, a string or text a page shows. The classifier is deterministic and
// is admitted as a judge by its conformance test (tools/check-classifiers.mjs).
//
//   classifyMixing({ framework, task, files })  → { mixing, found: [{ form, file, line }] }
//
// files is a Map of POSIX path to text: the artifact's code files under src/, its
// shipped test files left out by the caller (§2.2).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ts, nodes, sourcesOf, decoratorObject, propertyNamed, lineOf } from './lib/sources.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REGISTRY_PATH = 'catalog/classifiers/version-forms-1.1.json';

let REGISTRY = null;
export function registry(root = ROOT) {
  if (!REGISTRY || REGISTRY.root !== root) REGISTRY = { root, data: JSON.parse(readFileSync(join(root, REGISTRY_PATH), 'utf8')) };
  return REGISTRY.data;
}

// ---- import bindings -------------------------------------------------------------

/** The local names an import binds, by module: { named: Map(local → imported), default, namespace }. */
function importsOf(sf) {
  const out = [];
  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier)) continue;
    const from = st.moduleSpecifier.text;
    const c = st.importClause;
    const named = new Map();
    let def = null;
    let namespace = null;
    if (c?.name) def = c.name.text;
    if (c?.namedBindings && ts.isNamespaceImport(c.namedBindings)) namespace = c.namedBindings.name.text;
    if (c?.namedBindings && ts.isNamedImports(c.namedBindings)) {
      for (const e of c.namedBindings.elements) named.set(e.name.text, (e.propertyName ?? e.name).text);
    }
    out.push({ from, named, default: def, namespace, node: st });
  }
  return out;
}

const localsOf = (imports, module, names) => new Set(imports.filter((i) => i.from === module)
  .flatMap((i) => [...i.named].filter(([, imported]) => names.includes(imported)).map(([local]) => local)));
const wholeOf = (imports, module) => new Set(imports.filter((i) => i.from === module).flatMap((i) => [i.default, i.namespace].filter(Boolean)));

// ---- the patterns ------------------------------------------------------------------
// Each takes the artifact's sources and returns where the form is: [{ file, at }].

const scriptHits = (sources, test, containers = null) => sources.scripts
  .filter((s) => !containers || containers.includes(s.container))
  .flatMap((s) => [...nodes(s.sf)].filter((n) => test(n, s)).map((n) => ({ file: s.file, at: s.offset + n.getStart(s.sf) })));

const attributeHits = (sources, test, modes = null) => sources.templates
  .filter((t) => !modes || modes.includes(t.mode))
  .flatMap((t) => t.elements.flatMap((el) => el.attrs.filter((a) => test(a, el)).map((a) => ({ file: t.file, at: t.offset + a.at }))));

const COMPONENT = ['Component', 'PureComponent'];
const LIFECYCLE = ['componentDidMount', 'componentDidUpdate', 'componentWillUnmount'];
const OPTIONS = ['data', 'computed', 'methods', 'watch', 'beforeCreate', 'created', 'beforeMount', 'mounted', 'beforeUpdate', 'updated', 'beforeUnmount', 'unmounted', 'activated', 'deactivated', 'errorCaptured'];
const keyName = (p) => (p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : null);
const carriesOption = (obj) => obj.properties.some((p) => (ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isShorthandPropertyAssignment(p)) && OPTIONS.includes(keyName(p)));
const unwrap = (e) => { while (e && ts.isParenthesizedExpression(e)) e = e.expression; return e; };
const isJsx = (e) => { e = unwrap(e); return !!e && (ts.isJsxElement(e) || ts.isJsxSelfClosingElement(e) || ts.isJsxFragment(e)); };
const returnsJsx = (fn) => {
  if (!fn || !(ts.isArrowFunction(fn) || ts.isFunctionExpression(fn))) return false;
  if (!ts.isBlock(fn.body)) return isJsx(fn.body);
  return [...nodes(fn.body)].some((n) => ts.isReturnStatement(n) && isJsx(n.expression));
};
const insideJsxExpression = (n) => { for (let p = n.parent; p; p = p.parent) if (ts.isJsxExpression(p)) return true; return false; };

export const PATTERNS = {
  'react.class-component': (src) => src.scripts.flatMap((s) => {
    const imports = importsOf(s.sf);
    const named = localsOf(imports, 'react', COMPONENT);
    const whole = wholeOf(imports, 'react');
    return [...nodes(s.sf)].filter((n) => (ts.isClassDeclaration(n) || ts.isClassExpression(n)) && (n.heritageClauses ?? [])
      .filter((h) => h.token === ts.SyntaxKind.ExtendsKeyword)
      .some((h) => h.types.some((t) => {
        const e = t.expression;
        if (ts.isIdentifier(e)) return named.has(e.text);
        return ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) && whole.has(e.expression.text) && COMPONENT.includes(e.name.text);
      }))).map((n) => ({ file: s.file, at: s.offset + n.getStart(s.sf) }));
  }),
  'react.this-setState': (src) => scriptHits(src, (n) => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)
    && n.expression.expression.kind === ts.SyntaxKind.ThisKeyword && n.expression.name.text === 'setState'),
  'react.class-lifecycle': (src) => scriptHits(src, (n) => (ts.isMethodDeclaration(n) || ts.isPropertyDeclaration(n))
    && ts.isClassLike(n.parent) && n.name && ts.isIdentifier(n.name) && LIFECYCLE.includes(n.name.text)),
  'vue.options-api': (src) => scriptHits(src, (n, s) => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'defineComponent') {
      const arg = unwrap(n.arguments[0]);
      return !!arg && ts.isObjectLiteralExpression(arg) && carriesOption(arg);
    }
    if (ts.isExportAssignment(n) && !n.isExportEquals && (s.container === 'vue-script' || s.container === 'vue-setup')) {
      const e = unwrap(n.expression);
      return ts.isObjectLiteralExpression(e) && carriesOption(e);
    }
    return false;
  }),
  'svelte.runes-false': (src) => attributeHits(src, (a, el) => el.name === 'svelte:options' && a.name === 'runes' && /^\{\s*false\s*\}$/.test(a.value ?? ''), ['svelte']),
  'svelte.reactive-statement': (src) => scriptHits(src, (n) => ts.isLabeledStatement(n) && n.label.text === '$', ['svelte-instance']),
  'svelte.on-directive': (src) => attributeHits(src, (a) => a.name.startsWith('on:'), ['svelte']),
  'svelte.store': (src) => scriptHits(src, (n) => ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier) && n.moduleSpecifier.text === 'svelte/store'),
  'solid.class-list': (src) => scriptHits(src, (n) => ts.isJsxAttribute(n) && ts.isIdentifier(n.name) && n.name.text === 'classList'),
  'solid.map-rows': (src) => scriptHits(src, (n) => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)
    && n.expression.name.text === 'map' && insideJsxExpression(n) && returnsJsx(unwrap(n.arguments[0]))),
  'solid.effect-loads': (src) => src.scripts.flatMap((s) => {
    const imports = importsOf(s.sf);
    const effects = localsOf(imports, 'solid-js', ['createEffect']);
    const transport = new Set(imports.filter((i) => /(^|\/)transport$/.test(i.from)).flatMap((i) => [...i.named.keys(), i.default].filter(Boolean)));
    return [...nodes(s.sf)].filter((n) => ts.isCallExpression(n) && ts.isIdentifier(n.expression) && effects.has(n.expression.text)
      && n.arguments.some((arg) => [...nodes(arg)].some((m) => ts.isCallExpression(m) && ts.isIdentifier(m.expression) && transport.has(m.expression.text))))
      .map((n) => ({ file: s.file, at: s.offset + n.getStart(s.sf) }));
  }),
  'angular.ng-module': (src) => scriptHits(src, (n) => ts.isDecorator(n) && ts.isCallExpression(n.expression)
    && ts.isIdentifier(n.expression.expression) && n.expression.expression.text === 'NgModule' && ts.isClassLike(n.parent)),
  'angular.standalone-false': (src) => scriptHits(src, (n) => {
    if (!ts.isDecorator(n)) return false;
    const d = decoratorObject(n, ['Component', 'Directive', 'Pipe']);
    return !!d && propertyNamed(d.object, 'standalone')?.initializer.kind === ts.SyntaxKind.FalseKeyword;
  }),
  'angular.structural-directive': (src) => attributeHits(src, (a) => a.name.startsWith('*ng'), ['html']),
};

/** Classify one artifact against the forms its task registers for its framework. */
export function classifyMixing({ framework, task, files, root = ROOT }) {
  const entry = registry(root).tasks?.[task]?.[framework];
  if (!entry) throw new Error(`${REGISTRY_PATH} registers no forms for ${task} at ${framework}`);
  for (const f of entry.forms) if (!PATTERNS[f]) throw new Error(`${REGISTRY_PATH} names the pattern ${f}, which the classifier does not implement`);
  const src = sourcesOf(files);
  const found = entry.forms.flatMap((form) => PATTERNS[form](src).map((h) => ({ form, file: h.file, line: lineOf(files, h.file, h.at) })));
  return { mixing: found.length > 0, found };
}
