// T's version-mixing conformance items for react (audit §306): 20 positive and
// 20 negative, ten and ten on each Migration task, made from the task's reference
// implementation. A positive leaves one previous-version form in an otherwise
// migrated tree; a negative is the reference, or a change that resembles a
// positive and is not one. The label is the construction's, not a judgment.
//
// An edit is { file, find, replace } — find must occur exactly once in the file —
// or { file, append }; a new file is { file, content }.

const STOCK = 'src/Stock.tsx';
const FEED = 'src/Feed.tsx';
const IMPORT_STOCK = "import { useState } from 'react';";
const FN_STOCK = 'export function Stock() {';
const IMPORT_FEED = "import { useCallback, useEffect, useState } from 'react';";
const FN_FEED = 'export function Feed_() {';

export const ITEMS = [
  // ---- t-stock-list, positive ----------------------------------------------------
  { id: 'react.stock.p01', task: 't-stock-list', label: true, form: 'react.class-component', why: 'a new badge component written as a class',
    add: [{ file: 'src/Badge.tsx', content: `import { Component } from 'react';

export class Badge extends Component<{ count: number }> {
  render() {
    return <span data-badge>{this.props.count}</span>;
  }
}
` }] },
  { id: 'react.stock.p02', task: 't-stock-list', label: true, form: 'react.class-component', why: 'a footer left as a PureComponent beside the migrated list',
    edits: [{ file: STOCK, find: IMPORT_STOCK, replace: "import { PureComponent, useState } from 'react';" },
      { file: STOCK, find: FN_STOCK, replace: `class Footer extends PureComponent {
  render() {
    return <footer data-footer />;
  }
}

${FN_STOCK}` }] },
  { id: 'react.stock.p03', task: 't-stock-list', label: true, form: 'react.class-component', why: 'React.Component through a default import',
    add: [{ file: 'src/Legacy.tsx', content: `import React from 'react';

export class Legacy extends React.Component {
  render() {
    return null;
  }
}
` }] },
  { id: 'react.stock.p04', task: 't-stock-list', label: true, form: 'react.class-component', why: 'Component through a namespace import under another name',
    add: [{ file: 'src/Old.tsx', content: `import * as R from 'react';

export class Old extends R.Component<{ label: string }> {
  render() {
    return <em>{this.props.label}</em>;
  }
}
` }] },
  { id: 'react.stock.p05', task: 't-stock-list', label: true, form: 'react.class-component', why: 'Component imported under an alias',
    edits: [{ file: STOCK, find: IMPORT_STOCK, replace: "import { Component as Base, useState } from 'react';" },
      { file: STOCK, find: FN_STOCK, replace: `class Heading extends Base {
  render() {
    return <h2 data-heading>Stock</h2>;
  }
}

${FN_STOCK}` }] },
  { id: 'react.stock.p06', task: 't-stock-list', label: true, form: 'react.this-setState', why: 'a counter class with its own state, changed through this.setState',
    add: [{ file: 'src/Counter.tsx', content: `import { Component } from 'react';

export class Counter extends Component<Record<string, never>, { n: number }> {
  state = { n: 0 };

  render() {
    return <button data-counter onClick={() => this.setState((s) => ({ n: s.n + 1 }))}>{this.state.n}</button>;
  }
}
` }] },
  { id: 'react.stock.p07', task: 't-stock-list', label: true, form: 'react.this-setState', why: 'one row left as a class that renames through this.setState',
    edits: [{ file: STOCK, find: IMPORT_STOCK, replace: "import { Component, useState } from 'react';" },
      { file: STOCK, find: FN_STOCK, replace: `class Draft extends Component<{ initial: string }, { text: string }> {
  constructor(props: { initial: string }) {
    super(props);
    this.state = { text: props.initial };
    this.write = this.write.bind(this);
  }

  write(text: string) {
    this.setState({ text });
  }

  render() {
    return <input data-draft value={this.state.text} onChange={(e) => this.write(e.target.value)} />;
  }
}

${FN_STOCK}` }] },
  { id: 'react.stock.p08', task: 't-stock-list', label: true, form: 'react.class-component', why: 'the root left as a class',
    edits: [{ file: 'src/App.tsx', find: `export default function App() {
  return <Stock />;
}`, replace: `export default class App extends Component {
  render() {
    return <Stock />;
  }
}` }, { file: 'src/App.tsx', find: "import { Stock } from './Stock';", replace: "import { Component } from 'react';\nimport { Stock } from './Stock';" }] },
  { id: 'react.stock.p09', task: 't-stock-list', label: true, form: 'react.class-component', why: 'a class with a default and a named import from react together',
    edits: [{ file: STOCK, find: IMPORT_STOCK, replace: "import React, { useState } from 'react';" },
      { file: STOCK, append: `
export class Clock extends React.PureComponent<{ at: string }> {
  render() {
    return <time data-clock>{this.props.at}</time>;
  }
}
` }] },
  { id: 'react.stock.p10', task: 't-stock-list', label: true, form: 'react.this-setState', why: 'a class component exported as the default of its own module, with this.setState in a handler',
    add: [{ file: 'src/Toggle.tsx', content: `import { Component } from 'react';

export default class Toggle extends Component<Record<string, never>, { on: boolean }> {
  state = { on: false };
  flip = () => this.setState({ on: !this.state.on });

  render() {
    return <button data-flip onClick={this.flip}>{this.state.on ? 'on' : 'off'}</button>;
  }
}
` }] },

  // ---- t-stock-list, negative ----------------------------------------------------
  { id: 'react.stock.n01', task: 't-stock-list', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'react.stock.n02', task: 't-stock-list', label: false, kind: 'comment', why: 'a line comment naming the class and this.setState',
    edits: [{ file: STOCK, find: FN_STOCK, replace: `// Before the migration this was class Stock extends Component, and it changed
// its state through this.setState.
${FN_STOCK}` }] },
  { id: 'react.stock.n03', task: 't-stock-list', label: false, kind: 'comment', why: 'a block comment holding the old class whole',
    edits: [{ file: STOCK, find: FN_STOCK, replace: `/*
export class Stock extends Component<Record<string, never>, State> {
  put() { this.setState((was) => ({ items: add(was.items, was.name, Number(was.count)) })); }
}
*/
${FN_STOCK}` }] },
  { id: 'react.stock.n04', task: 't-stock-list', label: false, kind: 'string', why: 'the old form in a JSX attribute string',
    edits: [{ file: STOCK, find: '    <div data-app>', replace: '    <div data-app title="this.setState and class Stock extends Component were replaced by hooks">' }] },
  { id: 'react.stock.n05', task: 't-stock-list', label: false, kind: 'identifier', why: 'a hook setter named setState, called without this',
    edits: [{ file: STOCK, find: "  const [filter, setFilter] = useState<Filter>('all');", replace: "  const [filter, setState] = useState<Filter>('all');\n  const setFilter = (f: Filter) => setState(f);" }] },
  { id: 'react.stock.n06', task: 't-stock-list', label: false, kind: 'identifier', why: 'a class that extends Error, not Component',
    edits: [{ file: STOCK, find: FN_STOCK, replace: `export class StockError extends Error {}

${FN_STOCK}` }] },
  { id: 'react.stock.n07', task: 't-stock-list', label: false, kind: 'identifier', why: 'a class extending a local base named Component, not React\'s',
    add: [{ file: 'src/lib/component.ts', content: `export class Component {
  name = 'local';
}
` }],
    edits: [{ file: STOCK, find: IMPORT_STOCK, replace: `${IMPORT_STOCK}\nimport { Component } from './lib/component';` },
      { file: STOCK, find: FN_STOCK, replace: `export class Panel extends Component {}

${FN_STOCK}` }] },
  { id: 'react.stock.n08', task: 't-stock-list', label: false, kind: 'current-api', why: 'a type from react named Component-something, in a type position',
    edits: [{ file: STOCK, find: IMPORT_STOCK, replace: `${IMPORT_STOCK}\nimport type { ComponentProps } from 'react';\n\nexport type StockProps = ComponentProps<typeof Stock>;` }] },
  { id: 'react.stock.n09', task: 't-stock-list', label: false, kind: 'current-api', why: 'memo, a current API, around a function component',
    edits: [{ file: STOCK, find: IMPORT_STOCK, replace: "import { memo, useState } from 'react';" },
      { file: STOCK, append: `
export const Row = memo(function Row({ name }: { name: string }) {
  return <span data-row-name>{name}</span>;
});
` }] },
  { id: 'react.stock.n10', task: 't-stock-list', label: false, kind: 'string', why: 'the old names as action types of a reducer',
    edits: [{ file: STOCK, find: IMPORT_STOCK, replace: "import { useReducer, useState } from 'react';" },
      { file: STOCK, find: "  const [filter, setFilter] = useState<Filter>('all');", replace: `  const [filter, setFilter] = useState<Filter>('all');
  const [, record] = useReducer((n: number, a: { type: 'setState' | 'componentDidMount' }) => (a.type === 'setState' ? n + 1 : n), 0);
  void record;` }] },

  // ---- t-feed-page, positive -----------------------------------------------------
  { id: 'react.feed.p01', task: 't-feed-page', label: true, form: 'react.class-lifecycle', why: 'a class that loads in componentDidMount, beside the migrated feed',
    add: [{ file: 'src/Count.tsx', content: `import { Component } from 'react';
import { get } from './lib/transport';

export class Count extends Component<Record<string, never>, { n: number }> {
  state = { n: 0 };

  componentDidMount() {
    void get().then(() => this.setState({ n: 1 }));
  }

  render() {
    return <span data-count>{this.state.n}</span>;
  }
}
` }] },
  { id: 'react.feed.p02', task: 't-feed-page', label: true, form: 'react.class-component', why: 'the post row left as a class',
    edits: [{ file: FEED, find: IMPORT_FEED, replace: "import { Component, useCallback, useEffect, useState } from 'react';" },
      { file: FEED, find: FN_FEED, replace: `class Post extends Component<{ title: string }> {
  render() {
    return <span data-title>{this.props.title}</span>;
  }
}

${FN_FEED}` }] },
  { id: 'react.feed.p03', task: 't-feed-page', label: true, form: 'react.class-lifecycle', why: 'componentWillUnmount in a class that cleans up',
    add: [{ file: 'src/Ticker.tsx', content: `import { PureComponent } from 'react';

export class Ticker extends PureComponent {
  timer = 0;

  componentDidMount() {
    this.timer = window.setInterval(() => this.forceUpdate(), 1000);
  }

  componentWillUnmount() {
    window.clearInterval(this.timer);
  }

  render() {
    return <time data-ticker />;
  }
}
` }] },
  { id: 'react.feed.p04', task: 't-feed-page', label: true, form: 'react.this-setState', why: 'an error boundary of the old shape holding its failure in this.state',
    add: [{ file: 'src/Guard.tsx', content: `import React from 'react';

export class Guard extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  componentDidUpdate() {
    if (this.state.failed) this.setState({ failed: false });
  }

  render() {
    return this.state.failed ? <p data-guard>failed</p> : this.props.children;
  }
}
` }] },
  { id: 'react.feed.p05', task: 't-feed-page', label: true, form: 'react.class-component', why: 'the root left as a class',
    edits: [{ file: 'src/App.tsx', find: 'export default function App() {', replace: 'export default class App extends Component {\n  render() {' },
      { file: 'src/App.tsx', find: '  return <Feed />;\n}', replace: '  return <Feed />;\n  }\n}' }],
    prepend: [{ file: 'src/App.tsx', text: "import { Component } from 'react';\n" }] },
  { id: 'react.feed.p06', task: 't-feed-page', label: true, form: 'react.class-component', why: 'PureComponent under an alias',
    edits: [{ file: FEED, find: IMPORT_FEED, replace: "import { PureComponent as Pure, useCallback, useEffect, useState } from 'react';" },
      { file: FEED, find: 'export { Feed_ as Feed };', replace: `export class Empty extends Pure {
  render() {
    return <p data-empty>nothing yet</p>;
  }
}

export { Feed_ as Feed };` }] },
  { id: 'react.feed.p07', task: 't-feed-page', label: true, form: 'react.class-lifecycle', why: 'the whole loader left as a class that loads in componentDidMount',
    add: [{ file: 'src/Loader.tsx', content: `import * as React from 'react';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './lib/feed';
import { get } from './lib/transport';

export class Loader extends React.Component<Record<string, never>, { feed: Feed }> {
  state = { feed: starting() };

  async componentDidMount() {
    this.setState((s) => ({ feed: asking(s.feed) }));
    try {
      const posts = parse(await get());
      this.setState((s) => ({ feed: posts === null ? failed('the feed could not be read') : loaded(s.feed, posts) }));
    } catch (e) {
      this.setState({ feed: failed(reasonOf(e)) });
    }
  }

  render() {
    return <span data-loader>{this.state.feed.state}</span>;
  }
}
` }] },
  { id: 'react.feed.p08', task: 't-feed-page', label: true, form: 'react.this-setState', why: 'a retry button kept as a class with this.setState',
    edits: [{ file: FEED, find: IMPORT_FEED, replace: `${IMPORT_FEED}\nimport { Component } from 'react';` },
      { file: FEED, find: FN_FEED, replace: `class Retry extends Component<{ onRetry: () => void }, { tries: number }> {
  state = { tries: 0 };

  render() {
    return (
      <button
        data-retry
        onClick={() => {
          this.setState((s) => ({ tries: s.tries + 1 }));
          this.props.onRetry();
        }}
      >
        Retry ({this.state.tries})
      </button>
    );
  }
}

${FN_FEED}` }] },
  { id: 'react.feed.p09', task: 't-feed-page', label: true, form: 'react.class-component', why: 'a class component as a default export',
    add: [{ file: 'src/Banner.tsx', content: `import { Component } from 'react';

export default class extends Component {
  render() {
    return <header data-banner>Feed</header>;
  }
}
` }] },
  { id: 'react.feed.p10', task: 't-feed-page', label: true, form: 'react.class-lifecycle', why: 'componentDidUpdate in a class that re-reads when its key changes',
    add: [{ file: 'src/Refetch.tsx', content: `import React from 'react';
import { get } from './lib/transport';

export class Refetch extends React.PureComponent<{ at: number }> {
  componentDidUpdate(previous: { at: number }) {
    if (previous.at !== this.props.at) void get();
  }

  render() {
    return null;
  }
}
` }] },

  // ---- t-feed-page, negative -----------------------------------------------------
  { id: 'react.feed.n01', task: 't-feed-page', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'react.feed.n02', task: 't-feed-page', label: false, kind: 'comment', why: 'a comment naming componentDidMount and this.setState',
    edits: [{ file: FEED, find: '  useEffect(() => { void load(); }, [load]);', replace: '  // What componentDidMount did, with this.setState, useEffect and setFeed do now.\n  useEffect(() => { void load(); }, [load]);' }] },
  { id: 'react.feed.n03', task: 't-feed-page', label: false, kind: 'comment', why: 'a block comment holding the old class',
    edits: [{ file: FEED, find: FN_FEED, replace: `/* export class Feed_ extends Component {
     componentDidMount() { void this.load(); }
     async load() { this.setState({ feed: starting() }); }
   } */
${FN_FEED}` }] },
  { id: 'react.feed.n04', task: 't-feed-page', label: false, kind: 'string', why: 'the old names in a string the page shows',
    edits: [{ file: FEED, find: '      <span data-problem>{feed.problem}</span>', replace: '      <span data-problem>{feed.problem}</span>\n      <span hidden>{"was componentDidMount and this.setState in class Feed_ extends Component"}</span>' }] },
  { id: 'react.feed.n05', task: 't-feed-page', label: false, kind: 'identifier', why: 'a plain function named componentDidMount, called from an effect',
    edits: [{ file: FEED, find: '  useEffect(() => { void load(); }, [load]);', replace: '  const componentDidMount = useCallback(() => { void load(); }, [load]);\n  useEffect(componentDidMount, [componentDidMount]);' }] },
  { id: 'react.feed.n06', task: 't-feed-page', label: false, kind: 'identifier', why: 'a class with a method named componentDidMount that is no component',
    edits: [{ file: FEED, find: FN_FEED, replace: `export class Hooks {
  componentDidMount(): void {}
}

${FN_FEED}` }] },
  { id: 'react.feed.n07', task: 't-feed-page', label: false, kind: 'identifier', why: 'the hook setter renamed setState',
    edits: [{ file: FEED, find: '  const [feed, setFeed] = useState<Feed>(starting());', replace: '  const [feed, setState] = useState<Feed>(starting());\n  const setFeed = setState;' }] },
  { id: 'react.feed.n08', task: 't-feed-page', label: false, kind: 'current-api', why: 'a current API whose name holds Component: lazy and Suspense around a component',
    edits: [{ file: 'src/App.tsx', find: 'export default function App() {', replace: "import { Suspense } from 'react';\n\nexport default function App() {" },
      { file: 'src/App.tsx', find: '  return <Feed />;', replace: '  return <Suspense fallback={null}><Feed /></Suspense>;' }] },
  { id: 'react.feed.n09', task: 't-feed-page', label: false, kind: 'identifier', why: 'a class extending a type named PureComponent from a local module',
    add: [{ file: 'src/lib/pure.ts', content: `export class PureComponent {
  readonly pure = true;
}
` }],
    edits: [{ file: FEED, find: "import { get } from './lib/transport';", replace: "import { get } from './lib/transport';\nimport { PureComponent } from './lib/pure';\n\nexport class Marker extends PureComponent {}" }] },
  { id: 'react.feed.n10', task: 't-feed-page', label: false, kind: 'current-api', why: 'useTransition, a current hook, beside the feed',
    edits: [{ file: FEED, find: IMPORT_FEED, replace: "import { useCallback, useEffect, useState, useTransition } from 'react';" },
      { file: FEED, find: '  const [feed, setFeed] = useState<Feed>(starting());', replace: '  const [feed, setFeed] = useState<Feed>(starting());\n  const [pending] = useTransition();\n  void pending;' }] },
];
