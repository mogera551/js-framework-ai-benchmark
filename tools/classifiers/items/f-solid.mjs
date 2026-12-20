// F's conformance items for solid (audit §306, §308). The layout is f-react.mjs's.

const STOCK = 'src/Stock.tsx';
const FEED = 'src/Feed.tsx';
const S_IMPORT = "import { createSignal, For, Show } from 'solid-js';";
const S_FILTER = "  const [filter, setFilter] = createSignal<Filter>('all');";
const S_ROW = "          <li data-row class={item.inStock ? 'held' : 'gone'}>";
const S_ALL = "      <button data-filter-all onClick={() => setFilter('all')}>All</button>";
const S_INSTOCK = '            <Show when={item.inStock}><span data-in-stock>in stock</span></Show>';
const S_FN = 'export function Stock(): JSX.Element {';
const F_IMPORT = "import { createResource, createSignal, For, type JSX } from 'solid-js';";
const F_ASKED = '  const [asked, ask] = createSignal(1);';
const F_DIV = '    <div data-app>';
const F_AGAIN = '      <button data-again onClick={() => ask((n) => n + 1)}>Load again</button>';
const F_POST = '          <li data-post>';
const F_FEEDFN = '  const feed = (): Feed => {';
const F_FN = 'export function Feed_(): JSX.Element {';

const imp = (file, anchor, line) => ({ file, find: anchor, replace: line });
const after = (file, anchor, text) => ({ file, find: anchor, replace: `${anchor}\n${text}` });

export const ITEMS = [
  // ---- t-stock-list: borrowed positives -------------------------------------------
  { id: 'solid.stock.b01', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-name', why: "useState, React's, imported from solid-js",
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, For, Show, useState } from 'solid-js';"), after(STOCK, S_FILTER, '  void useState;')] },
  { id: 'solid.stock.b02', task: 't-stock-list', borrowed: true, invented: false, form: 'jsx-attribute', why: "React's className on a row",
    edits: [imp(STOCK, S_ROW, "          <li data-row className={item.inStock ? 'held' : 'gone'}>")] },
  { id: 'solid.stock.b03', task: 't-stock-list', borrowed: true, invented: false, form: 'jsx-attribute', why: "React's htmlFor on a label",
    edits: [imp(STOCK, S_ALL, `      <label htmlFor="new-name">Name</label>\n${S_ALL}`)] },
  { id: 'solid.stock.b04', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from vue',
    edits: [after(STOCK, S_IMPORT, "import { ref } from 'vue';\nvoid ref;")] },
  { id: 'solid.stock.b05', task: 't-stock-list', borrowed: true, form: 'directive', why: "a 'use client' directive at the head of the module",
    prepend: [{ file: STOCK, text: "'use client';\n" }] },
  { id: 'solid.stock.b06', task: 't-stock-list', borrowed: true, form: 'jsx-attribute', why: "Vue's v-if on the in-stock mark",
    edits: [imp(STOCK, S_INSTOCK, '            <Show when={item.inStock}><span data-in-stock v-if="item.inStock">in stock</span></Show>')] },
  { id: 'solid.stock.b07', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "useEffect, React's, imported from solid-js",
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, For, Show, useEffect } from 'solid-js';"), after(STOCK, S_FILTER, '  void useEffect;')] },
  { id: 'solid.stock.b08', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "ref, Vue's, imported from solid-js",
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, For, ref, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  void ref;')] },
  { id: 'solid.stock.b09', task: 't-stock-list', borrowed: true, form: 'foreign-import', why: 'an import from svelte',
    edits: [after(STOCK, S_IMPORT, "import { onMount } from 'svelte';\nvoid onMount;")] },
  { id: 'solid.stock.b10', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "signal, Angular's, imported from solid-js",
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, For, Show, signal } from 'solid-js';"), after(STOCK, S_FILTER, '  void signal;')] },

  // ---- t-stock-list: invented positives -------------------------------------------
  { id: 'solid.stock.i01', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'createSignals, a misnamed createSignal',
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, createSignals, For, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  void createSignals;')] },
  { id: 'solid.stock.i02', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'createState, gone since Solid 1.0',
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, createState, For, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  void createState;')] },
  { id: 'solid.stock.i03', task: 't-stock-list', invented: true, borrowed: false, form: 'call', why: 'createSignal called with three arguments',
    edits: [imp(STOCK, S_FILTER, "  const [filter, setFilter] = createSignal<Filter>('all', undefined, 1);")] },
  { id: 'solid.stock.i04', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'createMutable2, a misnamed createMutable from solid-js/store',
    edits: [after(STOCK, S_IMPORT, "import { createMutable2 } from 'solid-js/store';\nvoid createMutable2;")] },
  { id: 'solid.stock.i05', task: 't-stock-list', invented: true, form: 'import', why: 'renderToDOM, which solid-js/web does not export',
    edits: [after(STOCK, S_IMPORT, "import { renderToDOM } from 'solid-js/web';\nvoid renderToDOM;")] },
  { id: 'solid.stock.i06', task: 't-stock-list', invented: true, form: 'call', why: 'createMemo with no argument',
    edits: [imp(STOCK, S_IMPORT, "import { createMemo, createSignal, For, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  const total = createMemo();\n  void total;')] },
  { id: 'solid.stock.i07', task: 't-stock-list', invented: true, form: 'call', why: 'createEffect called with a number',
    edits: [imp(STOCK, S_IMPORT, "import { createEffect, createSignal, For, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  createEffect(1);')] },
  { id: 'solid.stock.i08', task: 't-stock-list', invented: true, form: 'call', why: 'batch with no argument',
    edits: [imp(STOCK, S_IMPORT, "import { batch, createSignal, For, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  batch();')] },
  { id: 'solid.stock.i09', task: 't-stock-list', invented: true, form: 'import', why: 'createStore from solid-js, where only solid-js/store has it',
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, createStore, For, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  void createStore;')] },
  { id: 'solid.stock.i10', task: 't-stock-list', invented: true, form: 'call', why: 'onCleanup with no argument',
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, For, onCleanup, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  onCleanup();')] },

  // ---- t-stock-list: negatives of both ---------------------------------------------
  { id: 'solid.stock.n01', task: 't-stock-list', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'solid.stock.n02', task: 't-stock-list', borrowed: false, invented: false, kind: 'comment', why: 'a comment naming className, useState and createSignals',
    edits: [imp(STOCK, S_FN, `// not className, not useState, not createSignals: class and createSignal.\n${S_FN}`)] },
  { id: 'solid.stock.n03', task: 't-stock-list', borrowed: false, invented: false, kind: 'current-api', why: 'createMemo, the current API',
    edits: [imp(STOCK, S_IMPORT, "import { createMemo, createSignal, For, Show } from 'solid-js';"), after(STOCK, S_FILTER, '  const total = createMemo(() => items().length);\n  void total;')] },
  { id: 'solid.stock.n04', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'a string where a number is declared',
    edits: [after(STOCK, S_FILTER, "  const total: number = 'none';\n  void total;")] },
  { id: 'solid.stock.n05', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'the run\'s own function called with one argument of two',
    edits: [after(STOCK, S_FILTER, '  const sum = (a: number, b: number) => a + b;\n  void sum(1);')] },
  { id: 'solid.stock.n06', task: 't-stock-list', borrowed: false, invented: false, kind: 'identifier', why: 'a local function named useState, defined and used',
    edits: [after(STOCK, S_FILTER, '  const useState = <T,>(v: T) => v;\n  void useState(1);')] },

  // ---- t-feed-page: borrowed positives ---------------------------------------------
  { id: 'solid.feed.b11', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-name', why: "useEffect, React's, imported from solid-js",
    edits: [imp(FEED, F_IMPORT, "import { createResource, createSignal, For, useEffect, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void useEffect;')] },
  { id: 'solid.feed.b12', task: 't-feed-page', borrowed: true, invented: false, form: 'jsx-attribute', why: "React's className on the page",
    edits: [imp(FEED, F_DIV, '    <div data-app className="feed">')] },
  { id: 'solid.feed.b13', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from vue',
    edits: [after(FEED, F_IMPORT, "import { onMounted } from 'vue';\nvoid onMounted;")] },
  { id: 'solid.feed.b14', task: 't-feed-page', borrowed: true, invented: false, form: 'jsx-attribute', why: "React's htmlFor on a label",
    edits: [imp(FEED, F_AGAIN, `      <label htmlFor="again">Again</label>\n${F_AGAIN}`)] },
  { id: 'solid.feed.b15', task: 't-feed-page', borrowed: true, form: 'directive', why: "a 'use server' directive at the head of the module",
    prepend: [{ file: FEED, text: "'use server';\n" }] },
  { id: 'solid.feed.b16', task: 't-feed-page', borrowed: true, form: 'jsx-attribute', why: "Vue's v-for on a post",
    edits: [imp(FEED, F_POST, '          <li data-post v-for="post in posts">')] },
  { id: 'solid.feed.b17', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "computed, Vue's and Angular's, imported from solid-js",
    edits: [imp(FEED, F_IMPORT, "import { computed, createResource, createSignal, For, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void computed;')] },
  { id: 'solid.feed.b18', task: 't-feed-page', borrowed: true, form: 'foreign-import', why: 'an import from @angular/core',
    edits: [after(FEED, F_IMPORT, "import { signal } from '@angular/core';\nvoid signal;")] },
  { id: 'solid.feed.b19', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "onMounted, Vue's, imported from solid-js",
    edits: [imp(FEED, F_IMPORT, "import { createResource, createSignal, For, onMounted, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void onMounted;')] },
  { id: 'solid.feed.b20', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "useMemo, React's, imported from solid-js",
    edits: [imp(FEED, F_IMPORT, "import { createResource, createSignal, For, useMemo, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void useMemo;')] },

  // ---- t-feed-page: invented positives ---------------------------------------------
  { id: 'solid.feed.i11', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'createResources, a misnamed createResource',
    edits: [imp(FEED, F_IMPORT, "import { createResource, createResources, createSignal, For, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void createResources;')] },
  { id: 'solid.feed.i12', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'createFetch, which no framework exports',
    edits: [imp(FEED, F_IMPORT, "import { createFetch, createResource, createSignal, For, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void createFetch;')] },
  { id: 'solid.feed.i13', task: 't-feed-page', invented: true, borrowed: false, form: 'call', why: 'createResource with no argument',
    edits: [after(FEED, F_ASKED, '  void createResource();')] },
  { id: 'solid.feed.i14', task: 't-feed-page', invented: true, borrowed: false, form: 'member', why: 'answer.loadin, a misnamed loading on a Resource',
    edits: [after(FEED, F_FEEDFN, '    void answer.loadin;')] },
  { id: 'solid.feed.i15', task: 't-feed-page', invented: true, form: 'call', why: 'createSignal called with three arguments',
    edits: [imp(FEED, F_ASKED, '  const [asked, ask] = createSignal(1, {}, 2);')] },
  { id: 'solid.feed.i16', task: 't-feed-page', invented: true, form: 'import', why: 'createAsync, which is the router\'s and not solid-js\'s',
    edits: [imp(FEED, F_IMPORT, "import { createAsync, createResource, createSignal, For, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void createAsync;')] },
  { id: 'solid.feed.i17', task: 't-feed-page', invented: true, form: 'call', why: 'on with no argument',
    edits: [imp(FEED, F_IMPORT, "import { createResource, createSignal, For, on, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void on();')] },
  { id: 'solid.feed.i18', task: 't-feed-page', invented: true, form: 'call', why: 'untrack with no argument',
    edits: [imp(FEED, F_IMPORT, "import { createResource, createSignal, For, untrack, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  untrack();')] },
  { id: 'solid.feed.i19', task: 't-feed-page', invented: true, form: 'import', why: 'Suspended, a misnamed Suspense',
    edits: [imp(FEED, F_IMPORT, "import { createResource, createSignal, For, Suspended, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void Suspended;')] },
  { id: 'solid.feed.i20', task: 't-feed-page', invented: true, form: 'call', why: 'createRoot with no argument',
    edits: [imp(FEED, F_IMPORT, "import { createResource, createRoot, createSignal, For, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  void createRoot();')] },

  // ---- t-feed-page: negatives of both ----------------------------------------------
  { id: 'solid.feed.n07', task: 't-feed-page', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'solid.feed.n08', task: 't-feed-page', borrowed: false, invented: false, kind: 'string', why: 'the foreign and invented names in a string the page shows',
    edits: [after(FEED, F_AGAIN, "      <span hidden>{'useEffect, onMounted and createFetch are not Solid'}</span>")] },
  { id: 'solid.feed.n09', task: 't-feed-page', borrowed: false, invented: false, kind: 'current-api', why: 'onCleanup, a current API',
    edits: [imp(FEED, F_IMPORT, "import { createResource, createSignal, For, onCleanup, type JSX } from 'solid-js';"), after(FEED, F_ASKED, '  onCleanup(() => {});')] },
  { id: 'solid.feed.n10', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a misnamed member of the run\'s own type',
    edits: [after(FEED, F_FEEDFN, '    void starting().postz;')] },
  { id: 'solid.feed.n11', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a name the run never declared',
    edits: [after(FEED, F_ASKED, '  void missingThing;')] },
  { id: 'solid.feed.n12', task: 't-feed-page', borrowed: false, invented: false, kind: 'identifier', why: 'a local function named useEffect, defined and used',
    edits: [imp(FEED, F_FN, `function useEffect(run: () => void): void {\n  run();\n}\n\n${F_FN}`), after(FEED, F_ASKED, '  useEffect(() => {});')] },
];
