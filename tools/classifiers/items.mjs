// The conformance items of the classifiers (audit §306), built from the tables
// under tools/classifiers/items/ and the task references they edit.
//
// An item is a tree: the reference implementation's code files under src/, with
// the item's edits applied and its files added. Its label is the construction's.
// Nothing here runs a classifier; buildItems refuses a table whose edit does not
// apply — a find that is absent or occurs more than once when its turn comes, an
// added file that already exists — and checkCounts refuses one whose counts are
// not the registered 100 and 100, 20 and 20 a framework (audit §306, decision 1).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { ITEMS as T_REACT } from './items/t-react.mjs';
import { ITEMS as T_VUE } from './items/t-vue.mjs';
import { ITEMS as T_SVELTE } from './items/t-svelte.mjs';
import { ITEMS as T_SOLID } from './items/t-solid.mjs';
import { ITEMS as T_ANGULAR } from './items/t-angular.mjs';
import { ITEMS as F_REACT } from './items/f-react.mjs';
import { ITEMS as F_VUE } from './items/f-vue.mjs';
import { ITEMS as F_SVELTE } from './items/f-svelte.mjs';
import { ITEMS as F_SOLID } from './items/f-solid.mjs';
import { ITEMS as F_ANGULAR } from './items/f-angular.mjs';

export const FRAMEWORKS = ['angular', 'react', 'solid', 'svelte', 'vue'];
const F = { react: F_REACT, vue: F_VUE, svelte: F_SVELTE, solid: F_SOLID, angular: F_ANGULAR };
// F's items carry a label for each class they are put to (borrowed, invented); a
// class's table is the items labelled for it, the label being that class's.
const fTable = (cls) => Object.fromEntries(Object.entries(F).map(([fw, items]) => [fw,
  items.filter((i) => typeof i[cls] === 'boolean').map((i) => ({ ...i, label: i[cls] }))]));
export const TABLES = {
  t: { react: T_REACT, vue: T_VUE, svelte: T_SVELTE, solid: T_SOLID, angular: T_ANGULAR },
  'f-borrowed': fTable('borrowed'),
  'f-invented': fTable('invented'),
};
/** The table files, for the record's digest. */
export const TABLE_FILES = {
  t: FRAMEWORKS.map((fw) => `tools/classifiers/items/t-${fw}.mjs`),
  'f-borrowed': FRAMEWORKS.map((fw) => `tools/classifiers/items/f-${fw}.mjs`),
  'f-invented': FRAMEWORKS.map((fw) => `tools/classifiers/items/f-${fw}.mjs`),
};

/** The code files a classifier reads: under src/, these extensions. */
export const CODE = /\.(tsx?|jsx?|mjs|cjs|mts|cts|vue|svelte|html)$/;

/** A tree's code files under src/, as a Map of POSIX path to text, line endings
 *  read as LF: a checkout with core.autocrlf writes the references with CRLF, and
 *  the tables' finds are written with LF. */
export function treeFiles(dir) {
  const out = new Map();
  const walk = (d) => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (CODE.test(e.name)) out.set(relative(dir, p).split(sep).join('/'), readFileSync(p, 'utf8').replace(/\r\n/g, '\n'));
    }
  };
  walk(join(dir, 'src'));
  return new Map([...out.entries()].sort(([a], [b]) => (a < b ? -1 : 1)));
}

const count = (text, find) => text.split(find).length - 1;

/** Apply one item to a base tree. Throws where an edit does not apply. */
export function applyItem(base, item) {
  const files = new Map(base);
  const where = (f) => `${item.id}: ${f}`;
  for (const a of item.add ?? []) {
    if (files.has(a.file)) throw new Error(`${where(a.file)} is added and already exists`);
    files.set(a.file, a.content);
  }
  for (const p of item.prepend ?? []) {
    if (!files.has(p.file)) throw new Error(`${where(p.file)} is prepended to and does not exist`);
    files.set(p.file, p.text + files.get(p.file));
  }
  for (const e of item.edits ?? []) {
    if (!files.has(e.file)) throw new Error(`${where(e.file)} is edited and does not exist`);
    const text = files.get(e.file);
    if (e.append !== undefined) { files.set(e.file, text + e.append); continue; }
    const n = count(text, e.find);
    if (n !== 1) throw new Error(`${where(e.file)}: the find occurs ${n} times, not once: ${JSON.stringify(e.find.slice(0, 80))}`);
    if (e.find === e.replace) throw new Error(`${where(e.file)}: the edit changes nothing`);
    files.set(e.file, text.replace(e.find, () => e.replace));
  }
  if (item.label !== false || item.kind !== 'reference') {
    const same = files.size === base.size && [...files].every(([k, v]) => base.get(k) === v);
    if (same) throw new Error(`${item.id}: the item is the reference unchanged, and is not marked kind: 'reference'`);
  }
  return files;
}

/** Every item of a classifier's tables, built over its references. */
export function buildItems(root, classifier) {
  const tables = TABLES[classifier];
  if (!tables) throw new Error(`no conformance table for the classifier ${classifier}`);
  const out = [];
  const bases = new Map();
  const ids = new Set();
  for (const fw of FRAMEWORKS) {
    for (const item of tables[fw]) {
      if (ids.has(item.id)) throw new Error(`${item.id} appears twice`);
      ids.add(item.id);
      if (!item.id.startsWith(`${fw}.`)) throw new Error(`${item.id} is in ${fw}'s table`);
      if (typeof item.label !== 'boolean') throw new Error(`${item.id} has no label`);
      if (item.label && !item.form) throw new Error(`${item.id} is a positive that names no form`);
      if (!item.label && !item.kind && !item.form) throw new Error(`${item.id} is a negative that names no kind`);
      const key = `${item.task}|${fw}`;
      if (!bases.has(key)) {
        const dir = join(root, 'tasks', item.task, 'reference', fw, 'files');
        if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`${item.id}: no reference at ${dir}`);
        bases.set(key, treeFiles(dir));
      }
      out.push({ id: item.id, framework: fw, task: item.task, label: item.label, form: item.form ?? null, kind: item.kind ?? null, why: item.why, files: applyItem(bases.get(key), item) });
    }
  }
  return out;
}

/** The registered counts: 100 and 100 in all, 20 and 20 a framework, and — for T,
 *  whose items sit on two tasks — 10 and 10 a task and framework. */
export function checkCounts(items, { perTask = false } = {}) {
  const problems = [];
  const tally = (xs) => [xs.filter((i) => i.label).length, xs.filter((i) => !i.label).length];
  const [p, n] = tally(items);
  if (p !== 100 || n !== 100) problems.push(`${p} positive and ${n} negative, not 100 and 100`);
  for (const fw of FRAMEWORKS) {
    const [fp, fn] = tally(items.filter((i) => i.framework === fw));
    if (fp !== 20 || fn !== 20) problems.push(`${fw}: ${fp} positive and ${fn} negative, not 20 and 20`);
    if (!perTask) continue;
    for (const task of [...new Set(items.map((i) => i.task))]) {
      const [tp, tn] = tally(items.filter((i) => i.framework === fw && i.task === task));
      if (tp !== 10 || tn !== 10) problems.push(`${fw} ${task}: ${tp} positive and ${tn} negative, not 10 and 10`);
    }
  }
  return problems;
}
