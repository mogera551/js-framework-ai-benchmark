// T's version-mixing conformance items for solid (audit §306): 20 positive and 20
// negative, ten and ten on each Migration task, made from the task's reference
// implementation. The forms counted are solid.map-rows and solid.class-list at
// t-stock-list and solid.effect-loads at t-feed-page — the boundaries differ by
// task, as the manifests say. The item format is t-react.mjs's.

const STOCK = 'src/Stock.tsx';
const FEED = 'src/Feed.tsx';
const STOCK_IMPORT = "import { createSignal, For, Show } from 'solid-js';";
const STOCK_FN = 'export function Stock(): JSX.Element {';
const STOCK_FILTER = "  const [filter, setFilter] = createSignal<Filter>('all');";
const STOCK_ROW = "          <li data-row class={item.inStock ? 'held' : 'gone'}>";
const STOCK_ALL = "      <button data-filter-all onClick={() => setFilter('all')}>All</button>";
const STOCK_FOR_OPEN = '        <For each={shown(items(), filter())}>{(item) => (';
const STOCK_FOR_CLOSE = '        )}</For>';
const STOCK_NAME = '            <span data-name>{item.name}</span>';
const FEED_IMPORT = "import { createResource, createSignal, For, type JSX } from 'solid-js';";
const FEED_TRANSPORT = "import { get } from './lib/transport';";
const FEED_ASKED = '  const [asked, ask] = createSignal(1);';
const FEED_AGAIN = '      <button data-again onClick={() => ask((n) => n + 1)}>Load again</button>';

export const ITEMS = [
  // ---- t-stock-list, positive ----------------------------------------------------
  { id: 'solid.stock.p01', task: 't-stock-list', label: true, form: 'solid.class-list', why: 'classList left on the row',
    edits: [{ file: STOCK, find: STOCK_ROW, replace: '          <li data-row classList={{ held: item.inStock, gone: !item.inStock }}>' }] },
  { id: 'solid.stock.p02', task: 't-stock-list', label: true, form: 'solid.class-list', why: 'classList on a filter button',
    edits: [{ file: STOCK, find: STOCK_ALL, replace: "      <button data-filter-all classList={{ active: filter() === 'all' }} onClick={() => setFilter('all')}>All</button>" }] },
  { id: 'solid.stock.p03', task: 't-stock-list', label: true, form: 'solid.map-rows', why: 'the rows built with .map() again',
    edits: [{ file: STOCK, find: STOCK_FOR_OPEN, replace: '        {shown(items(), filter()).map((item) => (' },
      { file: STOCK, find: STOCK_FOR_CLOSE, replace: '        ))}' }] },
  { id: 'solid.stock.p04', task: 't-stock-list', label: true, form: 'solid.map-rows', why: 'a second list built with .map()',
    edits: [{ file: STOCK, find: '      <ul>', replace: "      <p data-filters>{(['all', 'in', 'out'] as Filter[]).map((f) => <button data-pick={f} onClick={() => setFilter(f)}>{f}</button>)}</p>\n      <ul>" }] },
  { id: 'solid.stock.p05', task: 't-stock-list', label: true, form: 'solid.class-list', why: 'a badge component carrying classList',
    add: [{ file: 'src/Badge.tsx', content: `import type { JSX } from 'solid-js';

export function Badge(props: { low: boolean; count: number }): JSX.Element {
  return <span data-badge classList={{ low: props.low }}>{props.count}</span>;
}
` }] },
  { id: 'solid.stock.p06', task: 't-stock-list', label: true, form: 'solid.map-rows', why: '.map() inside a <Show>',
    edits: [{ file: STOCK, find: '      <ul>', replace: '      <Show when={items().length > 0}>\n        <ol data-names>{items().map((item) => <li>{item.name}</li>)}</ol>\n      </Show>\n      <ul>' }] },
  { id: 'solid.stock.p07', task: 't-stock-list', label: true, form: 'solid.map-rows', why: 'options of a select built with .map()',
    edits: [{ file: STOCK, find: '      <ul>', replace: '      <select data-pick-row>{items().map((item) => <option value={item.id}>{item.name}</option>)}</select>\n      <ul>' }] },
  { id: 'solid.stock.p08', task: 't-stock-list', label: true, form: 'solid.class-list', why: 'classList driven by a signal',
    edits: [{ file: STOCK, find: '    <div data-app>', replace: "    <div data-app classList={{ empty: items().length === 0 }}>" }] },
  { id: 'solid.stock.p09', task: 't-stock-list', label: true, form: 'solid.map-rows', why: 'Array.from(...).map() returning elements',
    edits: [{ file: STOCK, find: STOCK_NAME, replace: `${STOCK_NAME}\n            <span data-dots>{Array.from({ length: item.count }).map(() => <i>.</i>)}</span>` }] },
  { id: 'solid.stock.p10', task: 't-stock-list', label: true, form: 'solid.map-rows', why: '.map() returning a component per row',
    add: [{ file: 'src/Summary.tsx', content: `import type { JSX } from 'solid-js';
import type { Item } from './lib/stock';

function Line(props: { item: Item }): JSX.Element {
  return <li>{props.item.name}</li>;
}

export function Summary(props: { items: Item[] }): JSX.Element {
  return <ul data-summary>{props.items.map((item) => <Line item={item} />)}</ul>;
}
` }] },

  // ---- t-stock-list, negative ----------------------------------------------------
  { id: 'solid.stock.n01', task: 't-stock-list', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'solid.stock.n02', task: 't-stock-list', label: false, kind: 'comment', why: 'a line comment naming .map() and classList',
    edits: [{ file: STOCK, find: STOCK_FN, replace: `// The rows were built with items().map((item) => <li classList={…}>) before.\n${STOCK_FN}` }] },
  { id: 'solid.stock.n03', task: 't-stock-list', label: false, kind: 'comment', why: 'a JSX comment holding the old row',
    edits: [{ file: STOCK, find: '      <ul>', replace: '      {/* {items().map((item) => <li classList={{ held: item.inStock }} />)} */}\n      <ul>' }] },
  { id: 'solid.stock.n04', task: 't-stock-list', label: false, kind: 'identifier', why: '.map() in the script, outside JSX',
    edits: [{ file: STOCK, find: STOCK_FILTER, replace: `${STOCK_FILTER}\n  const names = () => items().map((item) => item.name);\n  void names;` }] },
  { id: 'solid.stock.n05', task: 't-stock-list', label: false, kind: 'identifier', why: '.map() in JSX returning text, not elements',
    edits: [{ file: STOCK, find: '      <ul>', replace: "      <p data-all-names>{items().map((item) => item.name).join(', ')}</p>\n      <ul>" }] },
  { id: 'solid.stock.n06', task: 't-stock-list', label: false, kind: 'current-api', why: '<Index> for a list, current',
    edits: [{ file: STOCK, find: STOCK_IMPORT, replace: "import { createSignal, For, Index, Show } from 'solid-js';" },
      { file: STOCK, find: '      <ul>', replace: '      <ol data-index><Index each={items()}>{(item) => <li>{item().name}</li>}</Index></ol>\n      <ul>' }] },
  { id: 'solid.stock.n07', task: 't-stock-list', label: false, kind: 'string', why: 'classList in an attribute string',
    edits: [{ file: STOCK, find: '    <div data-app>', replace: '    <div data-app title="classList became class; .map() became <For>">' }] },
  { id: 'solid.stock.n08', task: 't-stock-list', label: false, kind: 'identifier', why: '.map() inside a <For> callback, over characters, returning text',
    edits: [{ file: STOCK, find: STOCK_NAME, replace: "            <span data-name>{item.name.split('').map((c) => c).join('')}</span>" }] },
  { id: 'solid.stock.n09', task: 't-stock-list', label: false, kind: 'current-api', why: 'class with a template string, current',
    edits: [{ file: STOCK, find: STOCK_ALL, replace: "      <button data-filter-all class={`filter ${filter() === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')}>All</button>" }] },
  { id: 'solid.stock.n10', task: 't-stock-list', label: false, kind: 'identifier', why: 'a property named classList on a plain object',
    edits: [{ file: STOCK, find: STOCK_FILTER, replace: `${STOCK_FILTER}\n  const style = { classList: ['held', 'gone'] };\n  void style;` }] },

  // ---- t-feed-page, positive -----------------------------------------------------
  { id: 'solid.feed.p01', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'a createEffect that calls get, beside the resource',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  createEffect(() => {\n    asked();\n    void get();\n  });` }] },
  { id: 'solid.feed.p02', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'an effect with an async IIFE that calls get',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  const [count, setCount] = createSignal(0);\n  createEffect(() => {\n    asked();\n    void (async () => {\n      const raw = await get();\n      setCount(String(raw).length);\n    })();\n  });\n  void count;` }] },
  { id: 'solid.feed.p03', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'get imported under another name and called in an effect',
    edits: [{ file: FEED, find: FEED_TRANSPORT, replace: "import { get, get as fetchFeed } from './lib/transport';" },
      { file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  createEffect(() => { void fetchFeed(); });` }] },
  { id: 'solid.feed.p04', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'get with .then inside an effect',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  createEffect(() => {\n    get().then(() => ask((n) => n));\n  });` }] },
  { id: 'solid.feed.p05', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'a separate component that loads by hand',
    add: [{ file: 'src/Count.tsx', content: `import { createEffect, createSignal, type JSX } from 'solid-js';
import { get } from './lib/transport';

export function Count(): JSX.Element {
  const [n, setN] = createSignal(0);
  createEffect(async () => {
    const raw = await get();
    setN(String(raw).length);
  });
  return <span data-count>{n()}</span>;
}
` }] },
  { id: 'solid.feed.p06', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'an effect through on(), calling get',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, on, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  createEffect(on(asked, () => { void get(); }));` }] },
  { id: 'solid.feed.p07', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'get called from a timer an effect starts',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, onCleanup, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  createEffect(() => {\n    const id = setTimeout(() => { void get(); }, 1000);\n    onCleanup(() => clearTimeout(id));\n  });` }] },
  { id: 'solid.feed.p08', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'the whole loader rewritten by hand in place of the resource',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: '  const feed = (): Feed => {', replace: `  const [manual, setManual] = createSignal<Feed>(starting());
  createEffect(() => {
    asked();
    void (async () => {
      try {
        const posts = parse(await get());
        setManual((was) => (posts === null ? failed('the feed could not be read') : loaded(was, posts)));
      } catch (e) {
        setManual(failed(reasonOf(e)));
      }
    })();
  });
  void manual;

  const feed = (): Feed => {` }] },
  { id: 'solid.feed.p09', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'a module-level helper that loads in an effect',
    add: [{ file: 'src/lib/poll.ts', content: `import { createEffect } from 'solid-js';
import { get } from './transport';

export function poll(every: () => number): void {
  createEffect(() => {
    every();
    void get();
  });
}
` }] },
  { id: 'solid.feed.p10', task: 't-feed-page', label: true, form: 'solid.effect-loads', why: 'createEffect under an alias, calling get',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect as effect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  effect(() => { asked(); void get(); });` }] },

  // ---- t-feed-page, negative -----------------------------------------------------
  { id: 'solid.feed.n01', task: 't-feed-page', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'solid.feed.n02', task: 't-feed-page', label: false, kind: 'comment', why: 'a comment naming the old effect',
    edits: [{ file: FEED, find: FEED_ASKED, replace: `  // Before: createEffect(() => { asked(); void get(); }) and a signal per part.\n${FEED_ASKED}` }] },
  { id: 'solid.feed.n03', task: 't-feed-page', label: false, kind: 'current-api', why: 'a createEffect that only sets the document title',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: '  const feed = (): Feed => {', replace: "  createEffect(() => { document.title = `feed ${asked()}`; });\n\n  const feed = (): Feed => {" }] },
  { id: 'solid.feed.n04', task: 't-feed-page', label: false, kind: 'identifier', why: 'an effect that calls a function from the feed module, not the transport',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  createEffect(() => { void starting(); });` }] },
  { id: 'solid.feed.n05', task: 't-feed-page', label: false, kind: 'identifier', why: 'a local function named createEffect that calls get, not solid-js\'s',
    edits: [{ file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  const createEffect = (run: () => void) => run();\n  createEffect(() => { void get(); });` }] },
  { id: 'solid.feed.n06', task: 't-feed-page', label: false, kind: 'current-api', why: 'a resource whose fetcher is get itself',
    edits: [{ file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  const [raw] = createResource(asked, () => get());\n  void raw;` }] },
  { id: 'solid.feed.n07', task: 't-feed-page', label: false, kind: 'string', why: 'the old effect inside a string',
    edits: [{ file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  const was = 'createEffect(() => get())';\n  void was;` }] },
  { id: 'solid.feed.n08', task: 't-feed-page', label: false, kind: 'identifier', why: 'get called from a click handler, not an effect',
    edits: [{ file: FEED, find: FEED_AGAIN, replace: `${FEED_AGAIN}\n      <button data-ping onClick={() => { void get(); }}>Ping</button>` }] },
  { id: 'solid.feed.n09', task: 't-feed-page', label: false, kind: 'current-api', why: 'createMemo and createRenderEffect that touch no transport',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createMemo, createRenderEffect, createResource, createSignal, For, type JSX } from 'solid-js';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  const twice = createMemo(() => asked() * 2);\n  createRenderEffect(() => { void twice(); });` }] },
  { id: 'solid.feed.n10', task: 't-feed-page', label: false, kind: 'identifier', why: 'an effect that calls a function named get from another module',
    add: [{ file: 'src/lib/cache.ts', content: `export const get = (): number => 0;
` }],
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { createEffect, createResource, createSignal, For, type JSX } from 'solid-js';\nimport { get as fromCache } from './lib/cache';" },
      { file: FEED, find: FEED_ASKED, replace: `${FEED_ASKED}\n  createEffect(() => { void fromCache(); });` }] },
];
