// T's version-mixing conformance items for svelte (audit §306): 20 positive and
// 20 negative, ten and ten on each Migration task, made from the task's reference
// implementation. The forms counted are svelte.runes-false, svelte.reactive-statement
// and svelte.on-directive at both tasks, and svelte.store at t-feed-page. The item
// format is t-react.mjs's.

const STOCK = 'src/lib/Stock.svelte';
const FEED = 'src/lib/Feed.svelte';
const PAGE = 'src/routes/+page.svelte';
const STOCK_DERIVED = '  const visible = $derived(shown(items, filter));';
const STOCK_ADD = '  <button data-add onclick={put}>Add</button>';
const STOCK_NAME = '  <input data-new-name value={name} oninput={writeName} />';
const STOCK_ROW = '      <li data-row>';
const FEED_IMPORT = "  import { untrack } from 'svelte';";
const FEED_STATE = '  let feed = $state<Feed>(starting());';
const FEED_AGAIN = '  <button data-again onclick={() => { void load(); }}>Load again</button>';

export const ITEMS = [
  // ---- t-stock-list, positive ----------------------------------------------------
  { id: 'svelte.stock.p01', task: 't-stock-list', label: true, form: 'svelte.runes-false', why: 'a badge component left out of runes mode',
    add: [{ file: 'src/lib/Badge.svelte', content: `<svelte:options runes={false} />
<script lang="ts">
  export let count = 0;
</script>

<span data-badge>{count}</span>
` }] },
  { id: 'svelte.stock.p02', task: 't-stock-list', label: true, form: 'svelte.on-directive', why: 'on:click left on the add button',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: '  <button data-add on:click={put}>Add</button>' }] },
  { id: 'svelte.stock.p03', task: 't-stock-list', label: true, form: 'svelte.reactive-statement', why: 'a $: declaration beside the runes',
    edits: [{ file: STOCK, find: STOCK_DERIVED, replace: `${STOCK_DERIVED}\n  $: total = items.length;` }] },
  { id: 'svelte.stock.p04', task: 't-stock-list', label: true, form: 'svelte.on-directive', why: 'on:input left on the name field',
    edits: [{ file: STOCK, find: STOCK_NAME, replace: '  <input data-new-name value={name} on:input={writeName} />' }] },
  { id: 'svelte.stock.p05', task: 't-stock-list', label: true, form: 'svelte.on-directive', why: 'an on: directive with a modifier',
    edits: [{ file: STOCK, find: '  <button data-filter-all onclick={() => (filter = \'all\')}>All</button>', replace: '  <button data-filter-all on:click|preventDefault={() => (filter = \'all\')}>All</button>' }] },
  { id: 'svelte.stock.p06', task: 't-stock-list', label: true, form: 'svelte.on-directive', why: 'an on: directive on a component, the old component-event form',
    edits: [{ file: PAGE, find: '<Stock />', replace: '<Stock on:change={() => console.info(\'changed\')} />' }] },
  { id: 'svelte.stock.p07', task: 't-stock-list', label: true, form: 'svelte.reactive-statement', why: 'a legacy row component with runes off and a $: statement',
    add: [{ file: 'src/lib/Row.svelte', content: `<svelte:options runes={false} />
<script lang="ts">
  export let name = '';
  $: upper = name.toUpperCase();
</script>

<span data-upper>{upper}</span>
` }] },
  { id: 'svelte.stock.p08', task: 't-stock-list', label: true, form: 'svelte.reactive-statement', why: 'a $: if statement',
    edits: [{ file: STOCK, find: STOCK_DERIVED, replace: `${STOCK_DERIVED}\n  $: if (items.length > 10) console.info('many');` }] },
  { id: 'svelte.stock.p09', task: 't-stock-list', label: true, form: 'svelte.reactive-statement', why: 'a $: block',
    edits: [{ file: STOCK, find: STOCK_DERIVED, replace: `${STOCK_DERIVED}\n  $: {\n    console.info(name, count);\n  }` }] },
  { id: 'svelte.stock.p10', task: 't-stock-list', label: true, form: 'svelte.runes-false', why: 'the opt-out left at the top of the migrated component',
    prepend: [{ file: STOCK, text: '<svelte:options runes={false} />\n' }] },

  // ---- t-stock-list, negative ----------------------------------------------------
  { id: 'svelte.stock.n01', task: 't-stock-list', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'svelte.stock.n02', task: 't-stock-list', label: false, kind: 'comment', why: 'a markup comment naming on:click and $:',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: `  <!-- This was on:click={put}, and visible was $: visible = shown(items, filter). -->\n${STOCK_ADD}` }] },
  { id: 'svelte.stock.n03', task: 't-stock-list', label: false, kind: 'comment', why: 'a script comment holding a $: line and the opt-out',
    edits: [{ file: STOCK, find: STOCK_DERIVED, replace: `  // $: visible = shown(items, filter);  (with <svelte:options runes={false} />)\n${STOCK_DERIVED}` }] },
  { id: 'svelte.stock.n04', task: 't-stock-list', label: false, kind: 'current-api', why: 'runes set on explicitly, the current mode',
    prepend: [{ file: STOCK, text: '<svelte:options runes={true} />\n' }] },
  { id: 'svelte.stock.n05', task: 't-stock-list', label: false, kind: 'identifier', why: 'a labelled loop whose label is not $',
    edits: [{ file: STOCK, find: STOCK_DERIVED, replace: `${STOCK_DERIVED}\n  const firstOut = () => {\n    outer: for (const item of items) {\n      if (!item.inStock) return item;\n      continue outer;\n    }\n    return null;\n  };\n  void firstOut;` }] },
  { id: 'svelte.stock.n06', task: 't-stock-list', label: false, kind: 'current-api', why: 'a bind: directive, current',
    edits: [{ file: STOCK, find: STOCK_NAME, replace: '  <input data-new-name bind:value={name} />' }] },
  { id: 'svelte.stock.n07', task: 't-stock-list', label: false, kind: 'current-api', why: 'a class: directive, current',
    edits: [{ file: STOCK, find: STOCK_ROW, replace: '      <li data-row class:held={item.inStock}>' }] },
  { id: 'svelte.stock.n08', task: 't-stock-list', label: false, kind: 'string', why: 'on:click in an attribute value',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: '  <button data-add title="on:click became onclick" onclick={put}>Add</button>' }] },
  { id: 'svelte.stock.n09', task: 't-stock-list', label: false, kind: 'string', why: 'on:click and $: in text the page shows',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: `${STOCK_ADD}\n  <small hidden>onclick, not on:click; $derived, not $:</small>` }] },
  { id: 'svelte.stock.n10', task: 't-stock-list', label: false, kind: 'string', why: 'a $: line inside a script string',
    edits: [{ file: STOCK, find: STOCK_DERIVED, replace: `${STOCK_DERIVED}\n  const was = '$: visible = shown(items, filter)';\n  void was;` }] },

  // ---- t-feed-page, positive -----------------------------------------------------
  { id: 'svelte.feed.p01', task: 't-feed-page', label: true, form: 'svelte.store', why: 'a writable store kept for the problem text',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: `${FEED_IMPORT}\n  import { writable } from 'svelte/store';\n  const note = writable('');\n  void note;` }] },
  { id: 'svelte.feed.p02', task: 't-feed-page', label: true, form: 'svelte.on-directive', why: 'on:click left on the again button',
    edits: [{ file: FEED, find: FEED_AGAIN, replace: '  <button data-again on:click={() => { void load(); }}>Load again</button>' }] },
  { id: 'svelte.feed.p03', task: 't-feed-page', label: true, form: 'svelte.reactive-statement', why: 'a $: statement logging the state',
    edits: [{ file: FEED, find: FEED_STATE, replace: `${FEED_STATE}\n  $: console.info(feed.state);` }] },
  { id: 'svelte.feed.p04', task: 't-feed-page', label: true, form: 'svelte.runes-false', why: 'the opt-out left at the top of the migrated component',
    prepend: [{ file: FEED, text: '<svelte:options runes={false} />\n' }] },
  { id: 'svelte.feed.p05', task: 't-feed-page', label: true, form: 'svelte.store', why: 'a readable store in a module of its own',
    add: [{ file: 'src/lib/clock.ts', content: `import { readable } from 'svelte/store';

export const clock = readable(Date.now(), (set) => {
  const id = setInterval(() => set(Date.now()), 1000);
  return () => clearInterval(id);
});
` }] },
  { id: 'svelte.feed.p06', task: 't-feed-page', label: true, form: 'svelte.store', why: 'get from svelte/store under another name',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: `${FEED_IMPORT}\n  import { get as read, writable } from 'svelte/store';\n  const last = writable(0);\n  void read(last);` }] },
  { id: 'svelte.feed.p07', task: 't-feed-page', label: true, form: 'svelte.on-directive', why: 'an on: directive on the page\'s component',
    edits: [{ file: PAGE, find: '<Feed />', replace: '<Feed on:loaded={() => console.info(\'loaded\')} />' }] },
  { id: 'svelte.feed.p08', task: 't-feed-page', label: true, form: 'svelte.store', why: 'a derived store over a writable one, in a legacy child',
    add: [{ file: 'src/lib/Count.svelte', content: `<svelte:options runes={false} />
<script lang="ts">
  import { derived, writable } from 'svelte/store';
  const posts = writable<string[]>([]);
  const count = derived(posts, (p) => p.length);
</script>

<span data-count>{$count}</span>
` }] },
  { id: 'svelte.feed.p09', task: 't-feed-page', label: true, form: 'svelte.reactive-statement', why: 'a $: declaration derived from the feed',
    edits: [{ file: FEED, find: FEED_STATE, replace: `${FEED_STATE}\n  $: titles = feed.posts.map((p) => p.title);` }] },
  { id: 'svelte.feed.p10', task: 't-feed-page', label: true, form: 'svelte.on-directive', why: 'on:keydown on the window element',
    edits: [{ file: FEED, find: '<div data-app>', replace: '<svelte:window on:keydown={() => {}} />\n<div data-app>' }] },

  // ---- t-feed-page, negative -----------------------------------------------------
  { id: 'svelte.feed.n01', task: 't-feed-page', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'svelte.feed.n02', task: 't-feed-page', label: false, kind: 'comment', why: 'a markup comment naming the store and on:click',
    edits: [{ file: FEED, find: FEED_AGAIN, replace: `  <!-- No writable from svelte/store any more, and on:click became onclick. -->\n${FEED_AGAIN}` }] },
  { id: 'svelte.feed.n03', task: 't-feed-page', label: false, kind: 'comment', why: 'a script comment holding the old import',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: `${FEED_IMPORT}\n  // import { writable } from 'svelte/store';` }] },
  { id: 'svelte.feed.n04', task: 't-feed-page', label: false, kind: 'current-api', why: 'onMount from svelte, current and not encoded',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "  import { onMount, untrack } from 'svelte';" },
      { file: FEED, find: FEED_STATE, replace: `${FEED_STATE}\n  onMount(() => {});` }] },
  { id: 'svelte.feed.n05', task: 't-feed-page', label: false, kind: 'current-api', why: '$effect.pre, a current rune',
    edits: [{ file: FEED, find: FEED_STATE, replace: `${FEED_STATE}\n  $effect.pre(() => {});` }] },
  { id: 'svelte.feed.n06', task: 't-feed-page', label: false, kind: 'identifier', why: 'a local module named store, not svelte/store',
    add: [{ file: 'src/lib/store.ts', content: `export const writable = <T>(value: T) => ({ value });
` }],
    edits: [{ file: FEED, find: FEED_IMPORT, replace: `${FEED_IMPORT}\n  import { writable } from './store';\n  void writable(0);` }] },
  { id: 'svelte.feed.n07', task: 't-feed-page', label: false, kind: 'current-api', why: 'another svelte subpath, svelte/transition',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: `${FEED_IMPORT}\n  import { fade } from 'svelte/transition';` },
      { file: FEED, find: '      <li data-post>', replace: '      <li data-post transition:fade>' }] },
  { id: 'svelte.feed.n08', task: 't-feed-page', label: false, kind: 'current-api', why: 'svelte:options with another attribute',
    prepend: [{ file: FEED, text: '<svelte:options namespace="html" />\n' }] },
  { id: 'svelte.feed.n09', task: 't-feed-page', label: false, kind: 'current-api', why: 'a key block and an onclick on the window element',
    edits: [{ file: FEED, find: '<div data-app>', replace: '<svelte:window onkeydown={() => {}} />\n<div data-app>' },
      { file: FEED, find: '  <span data-state>{feed.state}</span>', replace: '  {#key feed.state}<span data-state>{feed.state}</span>{/key}' }] },
  { id: 'svelte.feed.n10', task: 't-feed-page', label: false, kind: 'string', why: 'svelte/store and $: inside script strings',
    edits: [{ file: FEED, find: FEED_STATE, replace: `${FEED_STATE}\n  const notes = ['svelte/store', '$: titles = …', 'on:click'];\n  void notes;` }] },
];
