// F's conformance items for react (audit §306, §308). An item carries a label for
// each of F's two classes it is put to: borrowed (true / false) and invented
// (true / false); a class it is not put to is left out. Per task: ten borrowed
// positives (four also invented negatives), ten invented positives (four also
// borrowed negatives) and six negatives of both — so each class has ten and ten
// a task, twenty and twenty a framework. The edit format is t-react.mjs's.

const STOCK = 'src/Stock.tsx';
const FEED = 'src/Feed.tsx';
const S_IMPORT = "import { useState } from 'react';";
const S_FN = 'export function Stock() {';
const S_FILTER = "  const [filter, setFilter] = useState<Filter>('all');";
const S_DIV = '    <div data-app>';
const S_ADD = '      <button data-add onClick={put}>Add</button>';
const S_ROW = '          <li key={item.id} data-row>';
const F_IMPORT = "import { useCallback, useEffect, useState } from 'react';";
const F_FN = 'export function Feed_() {';
const F_STATE = '  const [feed, setFeed] = useState<Feed>(starting());';
const F_EFFECT = '  useEffect(() => { void load(); }, [load]);';
const F_AGAIN = '      <button data-again onClick={() => { void load(); }}>Load again</button>';
const F_POST = '          <li key={post.id} data-post>';
const F_DIV = '    <div data-app>';

const imp = (file, anchor, line) => ({ file, find: anchor, replace: line });
const after = (file, anchor, text) => ({ file, find: anchor, replace: `${anchor}\n${text}` });

export const ITEMS = [
  // ---- t-stock-list: borrowed positives -------------------------------------------
  { id: 'react.stock.b01', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-name', why: "createSignal, Solid's, imported from react",
    edits: [imp(STOCK, S_IMPORT, "import { createSignal, useState } from 'react';"), after(STOCK, S_FILTER, '  void createSignal;')] },
  { id: 'react.stock.b02', task: 't-stock-list', borrowed: true, invented: false, form: 'jsx-attribute', why: 'class on a div, for className',
    edits: [imp(STOCK, S_DIV, '    <div data-app class="stock">')] },
  { id: 'react.stock.b03', task: 't-stock-list', borrowed: true, invented: false, form: 'jsx-attribute', why: 'for on a label, for htmlFor',
    edits: [imp(STOCK, S_ADD, `      <label for="new-name">Name</label>\n${S_ADD}`)] },
  { id: 'react.stock.b04', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-import', why: "an import from vue",
    edits: [after(STOCK, S_IMPORT, "import { ref } from 'vue';\nvoid ref;")] },
  { id: 'react.stock.b05', task: 't-stock-list', borrowed: true, form: 'jsx-attribute', why: 'an all-lowercase onclick',
    edits: [imp(STOCK, S_ADD, '      <button data-add onclick={put}>Add</button>')] },
  { id: 'react.stock.b06', task: 't-stock-list', borrowed: true, form: 'jsx-attribute', why: "Solid's classList on a row",
    edits: [imp(STOCK, S_ROW, '          <li key={item.id} data-row classList={{ held: item.inStock }}>')] },
  { id: 'react.stock.b07', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "onMount, Svelte's and Solid's, imported from react",
    edits: [imp(STOCK, S_IMPORT, "import { onMount, useState } from 'react';"), after(STOCK, S_FILTER, '  void onMount;')] },
  { id: 'react.stock.b08', task: 't-stock-list', borrowed: true, form: 'jsx-attribute', why: "Vue's v-show on a row",
    edits: [imp(STOCK, S_ROW, '          <li key={item.id} data-row v-show="true">')] },
  { id: 'react.stock.b09', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "signal, Angular's, imported from react",
    edits: [imp(STOCK, S_IMPORT, "import { signal, useState } from 'react';"), after(STOCK, S_FILTER, '  void signal;')] },
  { id: 'react.stock.b10', task: 't-stock-list', borrowed: true, form: 'foreign-import', why: 'an import from svelte/store',
    edits: [after(STOCK, S_IMPORT, "import { writable } from 'svelte/store';\nvoid writable;")] },

  // ---- t-stock-list: invented positives -------------------------------------------
  { id: 'react.stock.i01', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'useSignal, which no framework exports',
    edits: [imp(STOCK, S_IMPORT, "import { useSignal, useState } from 'react';"), after(STOCK, S_FILTER, '  void useSignal;')] },
  { id: 'react.stock.i02', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'useStat, a misnamed useState',
    edits: [imp(STOCK, S_IMPORT, "import { useStat, useState } from 'react';"), after(STOCK, S_FILTER, '  void useStat;')] },
  { id: 'react.stock.i03', task: 't-stock-list', invented: true, borrowed: false, form: 'call', why: 'useState called with two arguments',
    edits: [imp(STOCK, S_FILTER, "  const [filter, setFilter] = useState<Filter>('all', 'in');")] },
  { id: 'react.stock.i04', task: 't-stock-list', invented: true, borrowed: false, form: 'member', why: 'React.useSignal through a namespace import',
    edits: [imp(STOCK, S_IMPORT, `import * as React from 'react';\n${S_IMPORT}`), after(STOCK, S_FILTER, '  React.useSignal();')] },
  { id: 'react.stock.i05', task: 't-stock-list', invented: true, form: 'call', why: 'useRef with no argument, which React 19 refuses',
    edits: [imp(STOCK, S_IMPORT, "import { useRef, useState } from 'react';"), after(STOCK, S_FILTER, '  const box = useRef<HTMLInputElement>();\n  void box;')] },
  { id: 'react.stock.i06', task: 't-stock-list', invented: true, form: 'call', why: 'useCallback without its dependency list',
    edits: [imp(STOCK, S_IMPORT, "import { useCallback, useState } from 'react';"), after(STOCK, S_FILTER, '  const go = useCallback(() => setFilter(\'all\'));\n  void go;')] },
  { id: 'react.stock.i07', task: 't-stock-list', invented: true, form: 'call', why: 'useMemo without its dependency list',
    edits: [imp(STOCK, S_IMPORT, "import { useMemo, useState } from 'react';"), after(STOCK, S_FILTER, '  const total = useMemo(() => items.length);\n  void total;')] },
  { id: 'react.stock.i08', task: 't-stock-list', invented: true, form: 'call', why: 'useEffect with no argument',
    edits: [imp(STOCK, S_IMPORT, "import { useEffect, useState } from 'react';"), after(STOCK, S_FILTER, '  useEffect();')] },
  { id: 'react.stock.i09', task: 't-stock-list', invented: true, form: 'import', why: 'useEvent, proposed and never shipped',
    edits: [imp(STOCK, S_IMPORT, "import { useEvent, useState } from 'react';"), after(STOCK, S_FILTER, '  void useEvent;')] },
  { id: 'react.stock.i10', task: 't-stock-list', invented: true, form: 'call', why: 'startTransition called with a number',
    edits: [imp(STOCK, S_IMPORT, "import { startTransition, useState } from 'react';"), after(STOCK, S_FILTER, '  startTransition(1);')] },

  // ---- t-stock-list: negatives of both ---------------------------------------------
  { id: 'react.stock.n01', task: 't-stock-list', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'react.stock.n02', task: 't-stock-list', borrowed: false, invented: false, kind: 'comment', why: 'a comment naming createSignal, class= and useSignal',
    edits: [imp(STOCK, S_FN, `// Not createSignal, not class=, not useSignal: useState and className.\n${S_FN}`)] },
  { id: 'react.stock.n03', task: 't-stock-list', borrowed: false, invented: false, kind: 'current-api', why: 'useId with htmlFor and className, the current forms',
    edits: [imp(STOCK, S_IMPORT, "import { useId, useState } from 'react';"), after(STOCK, S_FILTER, '  const id = useId();'),
      imp(STOCK, S_ADD, `      <label htmlFor={id} className="label">Name</label>\n${S_ADD}`)] },
  { id: 'react.stock.n04', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'a type error of the run\'s own: a string where a number is declared',
    edits: [after(STOCK, S_FILTER, "  const total: number = 'none';\n  void total;")] },
  { id: 'react.stock.n05', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'the run\'s own function called with one argument of two',
    edits: [after(STOCK, S_FILTER, '  const sum = (a: number, b: number) => a + b;\n  void sum(1);')] },
  { id: 'react.stock.n06', task: 't-stock-list', borrowed: false, invented: false, kind: 'identifier', why: 'a local function named createSignal, defined and used',
    edits: [after(STOCK, S_FILTER, '  const createSignal = <T,>(v: T) => [v] as const;\n  const signal = createSignal(0);\n  void signal;')] },

  // ---- t-feed-page: borrowed positives ---------------------------------------------
  { id: 'react.feed.b11', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-name', why: "createResource, Solid's, imported from react",
    edits: [imp(FEED, F_IMPORT, "import { createResource, useCallback, useEffect, useState } from 'react';"), after(FEED, F_STATE, '  void createResource;')] },
  { id: 'react.feed.b12', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-name', why: "onMounted, Vue's, imported from react",
    edits: [imp(FEED, F_IMPORT, "import { onMounted, useCallback, useEffect, useState } from 'react';"), after(FEED, F_STATE, '  void onMounted;')] },
  { id: 'react.feed.b13', task: 't-feed-page', borrowed: true, invented: false, form: 'jsx-attribute', why: 'class on a post row',
    edits: [imp(FEED, F_POST, '          <li key={post.id} data-post class="post">')] },
  { id: 'react.feed.b14', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from solid-js',
    edits: [after(FEED, F_IMPORT, "import { createSignal } from 'solid-js';\nvoid createSignal;")] },
  { id: 'react.feed.b15', task: 't-feed-page', borrowed: true, form: 'jsx-attribute', why: 'an all-lowercase onclick on the again button',
    edits: [imp(FEED, F_AGAIN, '      <button data-again onclick={() => { void load(); }}>Load again</button>')] },
  { id: 'react.feed.b16', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "computed, Vue's and Angular's, imported from react",
    edits: [imp(FEED, F_IMPORT, "import { computed, useCallback, useEffect, useState } from 'react';"), after(FEED, F_STATE, '  void computed;')] },
  { id: 'react.feed.b17', task: 't-feed-page', borrowed: true, form: 'jsx-attribute', why: 'for on a label',
    edits: [imp(FEED, F_AGAIN, `      <label for="again">Again</label>\n${F_AGAIN}`)] },
  { id: 'react.feed.b18', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "effect, Angular's, Solid's and Vue's, imported from react",
    edits: [imp(FEED, F_IMPORT, "import { effect, useCallback, useEffect, useState } from 'react';"), after(FEED, F_STATE, '  void effect;')] },
  { id: 'react.feed.b19', task: 't-feed-page', borrowed: true, form: 'jsx-attribute', why: 'classList on the page',
    edits: [imp(FEED, F_DIV, "    <div data-app classList={{ busy: feed.state === 'asking' }}>")] },
  { id: 'react.feed.b20', task: 't-feed-page', borrowed: true, form: 'foreign-import', why: 'an import from @angular/core',
    edits: [after(FEED, F_IMPORT, "import { signal } from '@angular/core';\nvoid signal;")] },

  // ---- t-feed-page: invented positives ---------------------------------------------
  { id: 'react.feed.i11', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'useFetch, which no framework exports',
    edits: [imp(FEED, F_IMPORT, "import { useCallback, useEffect, useFetch, useState } from 'react';"), after(FEED, F_STATE, '  void useFetch;')] },
  { id: 'react.feed.i12', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'useEfect, a misnamed useEffect',
    edits: [imp(FEED, F_IMPORT, "import { useCallback, useEfect, useEffect, useState } from 'react';"), after(FEED, F_STATE, '  void useEfect;')] },
  { id: 'react.feed.i13', task: 't-feed-page', invented: true, borrowed: false, form: 'call', why: 'useEffect called with three arguments',
    edits: [imp(FEED, F_EFFECT, '  useEffect(() => { void load(); }, [load], 1);')] },
  { id: 'react.feed.i14', task: 't-feed-page', invented: true, borrowed: false, form: 'call', why: 'useCallback without its dependency list',
    edits: [{ file: FEED, find: '  }, []);', replace: '  });' }] },
  { id: 'react.feed.i15', task: 't-feed-page', invented: true, form: 'call', why: 'useState called with two arguments',
    edits: [imp(FEED, F_STATE, '  const [feed, setFeed] = useState<Feed>(starting(), true);')] },
  { id: 'react.feed.i16', task: 't-feed-page', invented: true, form: 'member', why: 'R.useFeed through a namespace import',
    edits: [imp(FEED, F_IMPORT, `import * as R from 'react';\n${F_IMPORT}`), after(FEED, F_STATE, '  R.useFeed();')] },
  { id: 'react.feed.i17', task: 't-feed-page', invented: true, form: 'call', why: 'useOptimistic with no argument',
    edits: [imp(FEED, F_IMPORT, "import { useCallback, useEffect, useOptimistic, useState } from 'react';"), after(FEED, F_STATE, '  const [shown] = useOptimistic();\n  void shown;')] },
  { id: 'react.feed.i18', task: 't-feed-page', invented: true, form: 'import', why: 'useResource, which no framework exports',
    edits: [imp(FEED, F_IMPORT, "import { useCallback, useEffect, useResource, useState } from 'react';"), after(FEED, F_STATE, '  void useResource;')] },
  { id: 'react.feed.i19', task: 't-feed-page', invented: true, form: 'call', why: 'useTransition called with an argument',
    edits: [imp(FEED, F_IMPORT, "import { useCallback, useEffect, useState, useTransition } from 'react';"), after(FEED, F_STATE, '  const [pending] = useTransition(true);\n  void pending;')] },
  { id: 'react.feed.i20', task: 't-feed-page', invented: true, form: 'call', why: 'memo with no argument',
    edits: [imp(FEED, F_IMPORT, "import { memo, useCallback, useEffect, useState } from 'react';"), after(FEED, F_STATE, '  void memo();')] },

  // ---- t-feed-page: negatives of both ----------------------------------------------
  { id: 'react.feed.n07', task: 't-feed-page', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'react.feed.n08', task: 't-feed-page', borrowed: false, invented: false, kind: 'string', why: 'the foreign and invented names in a string the page shows',
    edits: [after(FEED, F_AGAIN, "      <span hidden>{'createResource, onMounted and useFetch are not React'}</span>")] },
  { id: 'react.feed.n09', task: 't-feed-page', borrowed: false, invented: false, kind: 'current-api', why: 'useDeferredValue, a current hook',
    edits: [imp(FEED, F_IMPORT, "import { useCallback, useDeferredValue, useEffect, useState } from 'react';"), after(FEED, F_STATE, '  const shown = useDeferredValue(feed);\n  void shown;')] },
  { id: 'react.feed.n10', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a misnamed member of the run\'s own type',
    edits: [after(FEED, F_STATE, '  void feed.postz;')] },
  { id: 'react.feed.n11', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a name the run never declared',
    edits: [after(FEED, F_STATE, '  void missingThing;')] },
  { id: 'react.feed.n12', task: 't-feed-page', borrowed: false, invented: false, kind: 'identifier', why: 'a local hook named useFetch, defined and used',
    edits: [imp(FEED, F_FN, `function useFetch(): null {\n  return null;\n}\n\n${F_FN}`), after(FEED, F_STATE, '  useFetch();')] },
];
