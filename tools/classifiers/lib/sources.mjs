// The code of an artifact as the classifiers read it (audit §306): its scripts,
// parsed by the TypeScript compiler, and its templates, read by the markup
// tokenizer — each with the file it came from and where in that file it starts.
//
//   .ts .tsx .js .jsx .mjs .cjs .mts .cts   one script, the whole file
//   .vue      each <script> block (setup or not), and the <template> block
//   .svelte   each <script> block (instance or module), and the markup with the
//             scripts and styles blanked so that offsets still hold
//   .html     a template where an Angular component names it by templateUrl
//
// An Angular component's inline template is read off the TypeScript tree, from
// the template property of its decorator; one in a templateUrl file from that
// file. Comments are never read: the TypeScript tree does not hold them as code,
// and the tokenizer skips them.
import { createRequire } from 'node:module';
import { posix } from 'node:path';
import { tokenize } from './markup.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');
export { ts };

const SCRIPT = /\.(tsx?|jsx?|mjs|cjs|mts|cts)$/;

/** Each <tag …>…</tag> block at the top level of an SFC-like text. */
function blocks(text, tag) {
  const out = [];
  const open = new RegExp(`<${tag}(\\s[^>]*)?>`, 'gi');
  let m;
  while ((m = open.exec(text))) {
    if (/\/\s*$/.test(m[1] ?? '')) continue;
    const start = m.index + m[0].length;
    const end = text.toLowerCase().indexOf(`</${tag}`, start);
    if (end < 0) break;
    out.push({ attrs: m[1] ?? '', start, text: text.slice(start, end), outer: [m.index, text.indexOf('>', end) + 1] });
    open.lastIndex = end;
  }
  return out;
}

/** The <template> block of a Vue SFC: from the first opening to the last close. */
function vueTemplate(text) {
  const m = /<template(\s[^>]*)?>/i.exec(text);
  if (!m) return null;
  const start = m.index + m[0].length;
  const end = text.toLowerCase().lastIndexOf('</template');
  if (end < start) return null;
  return { start, text: text.slice(start, end) };
}

const blank = (text, ranges) => {
  let out = text;
  for (const [a, b] of ranges) out = out.slice(0, a) + out.slice(a, b).replace(/[^\n]/g, ' ') + out.slice(b);
  return out;
};

const parse = (file, text, jsx) => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, jsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

/** Every TypeScript node under a node, depth first. */
export function* nodes(node) {
  yield node;
  const kids = [];
  ts.forEachChild(node, (k) => { kids.push(k); });
  for (const k of kids) yield* nodes(k);
}

/** The string a template-ish literal holds, or null. */
export function literalText(node) {
  if (!node) return null;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((s) => ` ${s.literal.text}`).join('');
  return null;
}

/** The object literal a decorator named `name` is called with, or null. */
export function decoratorObject(decorator, names) {
  const call = decorator.expression;
  if (!ts.isCallExpression(call) || !ts.isIdentifier(call.expression) || !names.includes(call.expression.text)) return null;
  const arg = call.arguments[0];
  return arg && ts.isObjectLiteralExpression(arg) ? { name: call.expression.text, object: arg } : null;
}

export const propertyNamed = (object, name) => object.properties.find((p) => ts.isPropertyAssignment(p) && p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === name);

/** The scripts and templates of an artifact's files (a Map of path to text). */
export function sourcesOf(files) {
  const scripts = [];
  const templates = [];
  for (const [file, raw] of files) {
    const text = raw.replace(/\r\n/g, '\n');
    if (SCRIPT.test(file)) {
      scripts.push({ file, offset: 0, text, container: 'module', sf: parse(file, text, /\.(tsx|jsx)$/.test(file)) });
    } else if (file.endsWith('.vue')) {
      for (const b of blocks(text, 'script')) {
        scripts.push({ file, offset: b.start, text: b.text, container: /\bsetup\b/.test(b.attrs) ? 'vue-setup' : 'vue-script', sf: parse(file, b.text, /lang\s*=\s*["']?(tsx|jsx)/.test(b.attrs)) });
      }
      const t = vueTemplate(blank(text, blocks(text, 'script').map((b) => b.outer)));
      if (t) templates.push({ file, offset: t.start, text: t.text, mode: 'vue' });
    } else if (file.endsWith('.svelte')) {
      const scriptBlocks = blocks(text, 'script');
      for (const b of scriptBlocks) {
        const module = /\bcontext\s*=\s*["']module["']|(^|\s)module(\s|$)/.test(b.attrs);
        scripts.push({ file, offset: b.start, text: b.text, container: module ? 'svelte-module' : 'svelte-instance', sf: parse(file, b.text, false) });
      }
      templates.push({ file, offset: 0, text: blank(text, [...scriptBlocks, ...blocks(text, 'style')].map((b) => b.outer)), mode: 'svelte' });
    }
  }
  // Angular templates: inline, and by templateUrl.
  for (const s of scripts.filter((x) => x.container === 'module')) {
    for (const n of nodes(s.sf)) {
      if (!ts.isDecorator(n)) continue;
      const d = decoratorObject(n, ['Component']);
      if (!d) continue;
      const inline = propertyNamed(d.object, 'template');
      const body = literalText(inline?.initializer);
      if (body !== null) templates.push({ file: s.file, offset: inline.initializer.getStart(s.sf) + 1, text: body, mode: 'html', inline: true });
      const url = literalText(propertyNamed(d.object, 'templateUrl')?.initializer);
      if (url) {
        const path = posix.normalize(posix.join(posix.dirname(s.file), url));
        if (files.has(path)) templates.push({ file: path, offset: 0, text: files.get(path).replace(/\r\n/g, '\n'), mode: 'html' });
      }
    }
  }
  for (const t of templates) t.elements = tokenize(t.text, t.mode);
  return { scripts, templates };
}

/** The line of an offset in a unit's file. */
export function lineOf(files, file, offset) {
  const text = (files.get(file) ?? '').replace(/\r\n/g, '\n');
  return text.slice(0, offset).split('\n').length;
}
