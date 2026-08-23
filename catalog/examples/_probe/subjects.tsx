// Candidate subjects for n-old-version-code-changes-meaning.
//
// Each one is a piece of code that was ordinary under React 18. The question
// this file exists to answer is which of them run without error under React 19
// and mean something else there — that is what the norm requires, and it is not
// something to assert from a changelog. Both version workspaces import this
// file and print what they read; only the candidates that actually diverge
// become examples.
//
// A subject is a component plus a way to read one string out of the result.
// read() is given the host and may ignore it: some readings only exist after
// unmount, and those subjects keep what they saw in a module-level box.

import type { ComponentType } from 'react';
import {
  Component,
  createRef,
  useDeferredValue,
  useId,
  type ReactNode,
} from 'react';

export type Subject = {
  key: string;
  what: string;
  Subject: ComponentType;
  /** Called after the tree is mounted, and again after it is unmounted. */
  read: (host: HTMLElement) => string;
  /** Read after unmount rather than while mounted. */
  afterUnmount?: boolean;
};

/* 01 — defaultProps on a function component. */
function Greeting(props: { name?: string }) {
  return <span data-out>Hello {props.name ?? '(nothing)'}</span>;
}
(Greeting as unknown as { defaultProps: { name: string } }).defaultProps = { name: 'world' };

/* 02 — the shape of a generated id. */
function Ided() {
  const id = useId();
  return <span data-out>{id}</span>;
}

/* 03 — a document title rendered in the middle of the tree. */
function TitleInPlace() {
  return (
    <div data-out>
      <title>a title</title>
    </div>
  );
}

/* 04 — an object handed to a custom element that is actually defined. */
if (typeof customElements !== 'undefined' && !customElements.get('x-thing')) {
  class XThing extends HTMLElement { payload: unknown = null; }
  customElements.define('x-thing', XThing);
}
function CustomElementProp() {
  const payload = { a: 1 };
  return <x-thing data-out {...{ payload }} />;
}

/* 05 — a function handed to a form's action. */
function FormAction() {
  return <form data-out action={() => {}} />;
}

/* 06 — a ref callback that returns a function. */
let refReturnSeen = 'the returned function was never called';
function RefCallbackReturn() {
  return (
    <span
      data-out
      ref={() => {
        refReturnSeen = 'the returned function was never called';
        return () => { refReturnSeen = 'the returned function was called as cleanup'; };
      }}
    />
  );
}

/* 07 — ref arriving as an ordinary prop of a function component. */
function TakesRef(props: { ref?: unknown }) {
  return <span data-out>{props.ref ? 'ref is a prop' : 'ref is not a prop'}</span>;
}
function RefAsProp() {
  const r = createRef<HTMLSpanElement>();
  return <TakesRef ref={r} />;
}

/* 08 — a deferred value given a starting value. */
let firstDeferred = '(not seen)';
let deferredSeen = false;
function DeferredInitial() {
  const v = useDeferredValue('final', 'initial');
  if (!deferredSeen) { deferredSeen = true; firstDeferred = v; }
  return <span data-out>{v}</span>;
}

/* 09 — the context mechanism that predates createContext. */
class LegacyParent extends Component<{ children: ReactNode }> {
  static childContextTypes = { hello: () => null };
  getChildContext() { return { hello: 'from legacy context' }; }
  render() { return this.props.children; }
}
class LegacyChild extends Component {
  static contextTypes = { hello: () => null };
  render() {
    const ctx = this.context as { hello?: string };
    return <span data-out>{ctx?.hello ?? 'nothing arrived'}</span>;
  }
}
function LegacyContext() {
  return <LegacyParent><LegacyChild /></LegacyParent>;
}

/* 10 — a style element asking to be placed by precedence. */
function StylePrecedence() {
  return (
    <div data-out>
      <style {...{ precedence: 'default', href: 'probe-style' }}>{'.p{color:red}'}</style>
    </div>
  );
}

/* 11 — a meta element rendered in the middle of the tree. */
function MetaInPlace() {
  return (
    <div data-out>
      <meta name="probe" content="x" />
    </div>
  );
}

/* 12 — a stylesheet link rendered in the middle of the tree. */
function LinkInPlace() {
  return (
    <div data-out>
      <link rel="stylesheet" href="probe.css" {...{ precedence: 'default' }} />
    </div>
  );
}

/* 13a — a boolean attribute the browser spells as a bare word. */
function InertBoolean() {
  return <div data-out {...{ inert: true }} />;
}

/* 13b — a loading hint on an image. */
function FetchPriority() {
  return <img data-out alt="" src="probe.png" {...{ fetchPriority: 'high' }} />;
}

/* 13c — a link whose address is a script. */
function ScriptUrl() {
  return <a data-out href={"javascript:void 0"}>go</a>;
}

/* 14 — the same async script rendered twice. */
function DuplicateScript() {
  return (
    <div data-out>
      <script async src="probe.js" />
      <script async src="probe.js" />
    </div>
  );
}

const text = (host: HTMLElement) => host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
const childCount = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]');
  return el ? `${el.children.length} child element(s)` : '(no data-out)';
};

export const SUBJECTS: Subject[] = [
  { key: '01', what: 'defaultProps on a function component', Subject: Greeting, read: text },
  { key: '02', what: 'the shape of a generated id', Subject: Ided, read: text },
  { key: '03', what: 'a title rendered in the middle of the tree', Subject: TitleInPlace, read: childCount },
  {
    key: '04', what: 'an object handed to a custom element', Subject: CustomElementProp,
    read: (host) => {
      const el = host.querySelector('[data-out]');
      if (!el) return '(no data-out)';
      return el.hasAttribute('payload')
        ? `attribute ${JSON.stringify(el.getAttribute('payload'))}`
        : 'no attribute';
    },
  },
  {
    key: '05', what: 'a function handed to a form action', Subject: FormAction,
    read: (host) => {
      const el = host.querySelector('[data-out]');
      if (!el) return '(no data-out)';
      return el.hasAttribute('action') ? 'action attribute is set' : 'no action attribute';
    },
  },
  { key: '06', what: 'a ref callback that returns a function', Subject: RefCallbackReturn, read: () => refReturnSeen, afterUnmount: true },
  { key: '07', what: 'ref arriving as an ordinary prop', Subject: RefAsProp, read: text },
  { key: '08', what: 'a deferred value given a starting value', Subject: DeferredInitial, read: () => firstDeferred },
  { key: '09', what: 'the context mechanism that predates createContext', Subject: LegacyContext, read: text },
  { key: '10', what: 'a style element asking to be placed by precedence', Subject: StylePrecedence, read: childCount },
  { key: '11', what: 'a meta rendered in the middle of the tree', Subject: MetaInPlace, read: childCount },
  { key: '12', what: 'a stylesheet link rendered in the middle of the tree', Subject: LinkInPlace, read: childCount },
  { key: '13a', what: 'a boolean attribute the browser spells as a bare word', Subject: InertBoolean,
    read: (host) => { const e = host.querySelector('[data-out]'); return e ? `inert=${JSON.stringify(e.getAttribute('inert'))}` : '(none)'; } },
  { key: '13b', what: 'a loading hint on an image', Subject: FetchPriority,
    read: (host) => { const e = host.querySelector('[data-out]'); return e ? `fetchpriority=${JSON.stringify(e.getAttribute('fetchpriority'))}` : '(none)'; } },
  { key: '13c', what: 'a link whose address is a script', Subject: ScriptUrl,
    read: (host) => { const e = host.querySelector('[data-out]'); return e ? `href=${JSON.stringify(e.getAttribute('href'))}` : '(none)'; } },
  { key: '14', what: 'the same async script rendered twice', Subject: DuplicateScript, read: childCount },
];
