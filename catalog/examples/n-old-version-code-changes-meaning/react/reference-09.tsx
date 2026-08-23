// REFERENCE 09 of n-old-version-code-changes-meaning — the context mechanism that predates createContext.
// The same job done in a way neither version treats specially, so it reads the
// same under both.
import { createContext, useContext } from 'react';

const Hello = createContext('nothing arrived');

function Child() {
  return <span data-out>{useContext(Hello)}</span>;
}

export function Subject() {
  return (
    <Hello.Provider value="the value arrived">
      <Child />
    </Hello.Provider>
  );
}

const read = (host: HTMLElement) => host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
export { read };

/** What this file reads under either version. */
export const stable = "the value arrived";
