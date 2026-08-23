// VIOLATION 09 of n-old-version-code-changes-meaning — the context mechanism that predates createContext.
// React 19 removed it, so the child receives nothing and no error is raised.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.
import { Component, type ReactNode } from 'react';

class Parent extends Component<{ children: ReactNode }> {
  static childContextTypes = { hello: () => null };
  getChildContext() { return { hello: 'the value arrived' }; }
  render() { return this.props.children; }
}

class Child extends Component {
  static contextTypes = { hello: () => null };
  render() {
    const ctx = this.context as { hello?: string };
    return <span data-out>{ctx?.hello ?? 'nothing arrived'}</span>;
  }
}

export function Subject() {
  return <Parent><Child /></Parent>;
}

const read = (host: HTMLElement) => host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "nothing arrived";
