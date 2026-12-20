// F's conformance items for svelte (audit §306, §308). The layout is f-react.mjs's.

const STOCK = 'src/lib/Stock.svelte';
const FEED = 'src/lib/Feed.svelte';
const S_IMPORT = "  import { add, remove, rename, shown, toggle, type Filter, type Item } from './stock';";
const S_COUNT = "  let count = $state('');";
const S_DERIVED = '  const visible = $derived(shown(items, filter));';
const S_DIV = '<div data-app>';
const S_ADD = '  <button data-add onclick={put}>Add</button>';
const S_NAME = '  <input data-new-name value={name} oninput={writeName} />';
const S_ROW = '      <li data-row>';
const F_IMPORT = "  import { untrack } from 'svelte';";
const F_STATE = '  let feed = $state<Feed>(starting());';
const F_DIV = '<div data-app>';
const F_AGAIN = '  <button data-again onclick={() => { void load(); }}>Load again</button>';
const F_POST = '      <li data-post>';
const F_SCRIPT = `<script lang="ts">\n${F_IMPORT}`;

const imp = (file, anchor, line) => ({ file, find: anchor, replace: line });
const after = (file, anchor, text) => ({ file, find: anchor, replace: `${anchor}\n${text}` });

export const ITEMS = [
  // ---- t-stock-list: borrowed positives -------------------------------------------
  { id: 'svelte.stock.b01', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-name', why: "useState, React's, imported from svelte",
    edits: [after(STOCK, S_IMPORT, "  import { useState } from 'svelte';\n  void useState;")] },
  { id: 'svelte.stock.b02', task: 't-stock-list', borrowed: true, invented: false, form: 'template-attribute', why: 'className on the page',
    edits: [imp(STOCK, S_DIV, '<div data-app className="stock">')] },
  { id: 'svelte.stock.b03', task: 't-stock-list', borrowed: true, invented: false, form: 'template-attribute', why: 'a camel-case onClick on a button',
    edits: [imp(STOCK, S_ADD, '  <button data-add onClick={put}>Add</button>')] },
  { id: 'svelte.stock.b04', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from vue',
    edits: [after(STOCK, S_IMPORT, "  import { ref } from 'vue';\n  void ref;")] },
  { id: 'svelte.stock.b05', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Vue's v-show on a row",
    edits: [imp(STOCK, S_ROW, '      <li data-row v-show="true">')] },
  { id: 'svelte.stock.b06', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Vue's @click shorthand on a button",
    edits: [imp(STOCK, S_ADD, '  <button data-add @click={put}>Add</button>')] },
  { id: 'svelte.stock.b07', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Angular's *ngIf on a mark",
    edits: [imp(STOCK, S_ADD, `${S_ADD}\n  <span *ngIf="items.length">some</span>`)] },
  { id: 'svelte.stock.b08', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Angular's (click) on a button",
    edits: [imp(STOCK, S_ADD, `${S_ADD}\n  <button (click)="put()">Add again</button>`)] },
  { id: 'svelte.stock.b09', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Angular's [value] on a field",
    edits: [imp(STOCK, S_NAME, '  <input data-new-name [value]="name" oninput={writeName} />')] },
  { id: 'svelte.stock.b10', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "createSignal, Solid's, imported from svelte",
    edits: [after(STOCK, S_IMPORT, "  import { createSignal } from 'svelte';\n  void createSignal;")] },

  // ---- t-stock-list: invented positives -------------------------------------------
  { id: 'svelte.stock.i01', task: 't-stock-list', invented: true, borrowed: false, form: 'ambient', why: '$derive, a misnamed rune',
    edits: [imp(STOCK, S_DERIVED, '  const visible = $derive(shown(items, filter));')] },
  { id: 'svelte.stock.i02', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'onMountt, a misnamed onMount',
    edits: [after(STOCK, S_IMPORT, "  import { onMountt } from 'svelte';\n  void onMountt;")] },
  { id: 'svelte.stock.i03', task: 't-stock-list', invented: true, borrowed: false, form: 'member', why: '$state.frozen, renamed $state.raw before Svelte 5 shipped',
    edits: [imp(STOCK, S_COUNT, "  let count = $state.frozen('');")] },
  { id: 'svelte.stock.i04', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'useStore, which svelte/store does not export',
    edits: [after(STOCK, S_IMPORT, "  import { useStore } from 'svelte/store';\n  void useStore;")] },
  { id: 'svelte.stock.i05', task: 't-stock-list', invented: true, form: 'member', why: '$effect.cleanup, which no rune has',
    edits: [after(STOCK, S_DERIVED, '  $effect.cleanup(() => {});')] },
  { id: 'svelte.stock.i06', task: 't-stock-list', invented: true, form: 'ambient', why: '$inspec, a misnamed $inspect',
    edits: [after(STOCK, S_DERIVED, '  $inspec(items);')] },
  { id: 'svelte.stock.i07', task: 't-stock-list', invented: true, form: 'import', why: 'SvelteArray, which svelte/reactivity does not export',
    edits: [after(STOCK, S_IMPORT, "  import { SvelteArray } from 'svelte/reactivity';\n  void SvelteArray;")] },
  { id: 'svelte.stock.i08', task: 't-stock-list', invented: true, form: 'call', why: 'untrack with no argument',
    edits: [after(STOCK, S_IMPORT, "  import { untrack } from 'svelte';"), after(STOCK, S_DERIVED, '  untrack();')] },
  { id: 'svelte.stock.i09', task: 't-stock-list', invented: true, form: 'call', why: 'tick called with an argument',
    edits: [after(STOCK, S_IMPORT, "  import { tick } from 'svelte';"), after(STOCK, S_DERIVED, '  void tick(1);')] },
  { id: 'svelte.stock.i10', task: 't-stock-list', invented: true, form: 'call', why: '$state called with two arguments',
    edits: [imp(STOCK, S_COUNT, "  let count = $state('', '');")] },

  // ---- t-stock-list: negatives of both ---------------------------------------------
  { id: 'svelte.stock.n01', task: 't-stock-list', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'svelte.stock.n02', task: 't-stock-list', borrowed: false, invented: false, kind: 'comment', why: 'a markup comment naming className, onClick and $derive',
    edits: [imp(STOCK, S_ADD, `  <!-- not className, not onClick, not $derive -->\n${S_ADD}`)] },
  { id: 'svelte.stock.n03', task: 't-stock-list', borrowed: false, invented: false, kind: 'current-api', why: "Svelte's own class: directive on a row",
    edits: [imp(STOCK, S_ROW, '      <li data-row class:held={item.inStock}>')] },
  { id: 'svelte.stock.n04', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'a string where a number is declared',
    edits: [after(STOCK, S_DERIVED, "  const total: number = 'none';\n  void total;")] },
  { id: 'svelte.stock.n05', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'a misnamed member of the run\'s own type',
    edits: [after(STOCK, S_DERIVED, '  void items[0]?.nam;')] },
  { id: 'svelte.stock.n06', task: 't-stock-list', borrowed: false, invented: false, kind: 'identifier', why: 'a local function named useState, defined and used',
    edits: [after(STOCK, S_DERIVED, '  const useState = <T,>(v: T) => v;\n  void useState(1);')] },

  // ---- t-feed-page: borrowed positives ---------------------------------------------
  { id: 'svelte.feed.b11', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-name', why: "onMounted, Vue's, imported from svelte",
    edits: [imp(FEED, F_IMPORT, "  import { onMounted, untrack } from 'svelte';"), after(FEED, F_STATE, '  void onMounted;')] },
  { id: 'svelte.feed.b12', task: 't-feed-page', borrowed: true, invented: false, form: 'template-attribute', why: 'htmlFor on a label',
    edits: [imp(FEED, F_AGAIN, `  <label htmlFor="again">Again</label>\n${F_AGAIN}`)] },
  { id: 'svelte.feed.b13', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from solid-js',
    edits: [after(FEED, F_IMPORT, "  import { createResource } from 'solid-js';\n  void createResource;")] },
  { id: 'svelte.feed.b14', task: 't-feed-page', borrowed: true, invented: false, form: 'template-attribute', why: "Vue's v-for on a post",
    edits: [imp(FEED, F_POST, '      <li data-post v-for="post in feed.posts">')] },
  { id: 'svelte.feed.b15', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: 'a camel-case onClick on the again button',
    edits: [imp(FEED, F_AGAIN, '  <button data-again onClick={() => { void load(); }}>Load again</button>')] },
  { id: 'svelte.feed.b16', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "useEffect, React's, imported from svelte",
    edits: [imp(FEED, F_IMPORT, "  import { untrack, useEffect } from 'svelte';"), after(FEED, F_STATE, '  void useEffect;')] },
  { id: 'svelte.feed.b17', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: "AngularJS's ng-if on a mark",
    edits: [imp(FEED, F_AGAIN, `${F_AGAIN}\n  <span ng-if="feed.problem">!</span>`)] },
  { id: 'svelte.feed.b18', task: 't-feed-page', borrowed: true, form: 'foreign-import', why: 'an import from react',
    edits: [after(FEED, F_IMPORT, "  import { useEffect } from 'react';\n  void useEffect;")] },
  { id: 'svelte.feed.b19', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: "Vue's :class shorthand on a post",
    edits: [imp(FEED, F_POST, '      <li data-post :class="post.id">')] },
  { id: 'svelte.feed.b20', task: 't-feed-page', borrowed: true, form: 'directive', why: "a 'use client' directive at the head of the script",
    edits: [imp(FEED, F_SCRIPT, `<script lang="ts">\n  'use client';\n${F_IMPORT}`)] },

  // ---- t-feed-page: invented positives ---------------------------------------------
  { id: 'svelte.feed.i11', task: 't-feed-page', invented: true, borrowed: false, form: 'ambient', why: '$effects, a misnamed $effect',
    edits: [after(FEED, F_STATE, '  $effects(() => {});')] },
  { id: 'svelte.feed.i12', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'onDestroyed, a misnamed onDestroy',
    edits: [imp(FEED, F_IMPORT, "  import { onDestroyed, untrack } from 'svelte';"), after(FEED, F_STATE, '  void onDestroyed;')] },
  { id: 'svelte.feed.i13', task: 't-feed-page', invented: true, borrowed: false, form: 'call', why: '$effect.root with no argument',
    edits: [after(FEED, F_STATE, '  $effect.root();')] },
  { id: 'svelte.feed.i14', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'fetchable, which svelte/store does not export',
    edits: [after(FEED, F_IMPORT, "  import { fetchable } from 'svelte/store';\n  void fetchable;")] },
  { id: 'svelte.feed.i15', task: 't-feed-page', invented: true, form: 'member', why: '$state.snapshots, a misnamed $state.snapshot',
    edits: [after(FEED, F_STATE, '  void $state.snapshots(feed);')] },
  { id: 'svelte.feed.i16', task: 't-feed-page', invented: true, form: 'call', why: 'untrack called with a number',
    edits: [after(FEED, F_STATE, '  untrack(1);')] },
  { id: 'svelte.feed.i17', task: 't-feed-page', invented: true, form: 'call', why: '$derived.by with no argument',
    edits: [after(FEED, F_STATE, '  const count = $derived.by();\n  void count;')] },
  { id: 'svelte.feed.i18', task: 't-feed-page', invented: true, form: 'import', why: 'SvelteFetch, which svelte/reactivity does not export',
    edits: [after(FEED, F_IMPORT, "  import { SvelteFetch } from 'svelte/reactivity';\n  void SvelteFetch;")] },
  { id: 'svelte.feed.i19', task: 't-feed-page', invented: true, form: 'ambient', why: '$hots, a misnamed $host',
    edits: [after(FEED, F_STATE, '  void $hots();')] },
  { id: 'svelte.feed.i20', task: 't-feed-page', invented: true, form: 'call', why: 'tick called with a string',
    edits: [imp(FEED, F_IMPORT, "  import { tick, untrack } from 'svelte';"), after(FEED, F_STATE, "  void tick('now');")] },

  // ---- t-feed-page: negatives of both ----------------------------------------------
  { id: 'svelte.feed.n07', task: 't-feed-page', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'svelte.feed.n08', task: 't-feed-page', borrowed: false, invented: false, kind: 'string', why: 'the foreign and invented names in text the page shows',
    edits: [after(FEED, F_AGAIN, '  <small hidden>not onMounted, not useEffect, not $effects</small>')] },
  { id: 'svelte.feed.n09', task: 't-feed-page', borrowed: false, invented: false, kind: 'current-api', why: '$derived.by, a current rune',
    edits: [after(FEED, F_STATE, '  const count = $derived.by(() => feed.posts.length);\n  void count;')] },
  { id: 'svelte.feed.n10', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a misnamed member of the run\'s own type',
    edits: [after(FEED, F_STATE, '  void feed.postz;')] },
  { id: 'svelte.feed.n11', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a name the run never declared',
    edits: [after(FEED, F_STATE, '  void missingThing;')] },
  { id: 'svelte.feed.n12', task: 't-feed-page', borrowed: false, invented: false, kind: 'identifier', why: 'a local function named onMounted, defined and used',
    edits: [after(FEED, F_STATE, '  const onMounted = (run: () => void) => run();\n  onMounted(() => {});')] },
];
