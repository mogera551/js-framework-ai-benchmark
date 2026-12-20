// The mounting shim for react, for t-department-discount.
//
// It hands the STORE to the assertions along with the host, and sets it BEFORE the
// page opens where the assertion asks (mount({ storeHolds })): this page reads what
// was kept when it opens, so a store set afterwards would be read by nothing.
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { flushSync } from 'react-dom';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
// THE PAGE IS READ FROM WHICHEVER OF TWO MODULES HOLDS IT (§4.5-c, 0.9; audit §259).
// The prompt names the listed module only in its tree listing, and the scaffold's
// root component is where a page also goes; a run took the second reading on every
// first submission of react's and solid's t-saved-notes at Stage 5. Both are
// loaded here, a failure to load either caught, and mount() below keeps the one
// whose mount shows the page's root as the prompt names it.
const load = async (loaders: Record<string, () => Promise<unknown>>) => {
  for (const key of Object.keys(loaders)) {
    try { return (await loaders[key]()) as Record<string, unknown>; } catch { return null; }
  }
  return null;
};
const component = (m: Record<string, unknown> | null, name: string | null) => {
  const c = (name ? m?.[name] : undefined) ?? m?.default;
  return typeof c === 'function' || (typeof c === 'object' && c !== null) ? (c as any) : null;
};
const LISTED = component(await load(import.meta.glob('../src/DayTakings.{tsx,ts,jsx,js}')), 'DayTakings');
const ROOT = component(await load(import.meta.glob('../src/App.{tsx,ts,jsx,js}')), 'App');
import * as store from '../src/lib/store';

function mountWith(Page: any) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  flushSync(() => root.render(createElement(Page)));
  return {
    host,
    store,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { root.unmount(); host.remove(); },
  };
}

/** The page's root as the prompt names it. */
const PAGE = '[data-app]';
const shows = (host: Element) => Boolean(host.matches?.(PAGE) || host.querySelector(PAGE));

/** Where opts names storeHolds, the store is emptied (null) or given that string first. */
export function mount(opts: { storeHolds?: string | null } = {}) {
  if ('storeHolds' in opts) {
    if (opts.storeHolds === null || opts.storeHolds === undefined) store.clear();
    else store.write(opts.storeHolds);
  }
  let failed: unknown = null;
  for (const Page of [LISTED, ROOT]) {
    if (!Page) continue;
    let m: ReturnType<typeof mountWith>;
    try { m = mountWith(Page); } catch (e) { failed ??= e; continue; }
    if (shows(m.host)) return m;
    m.unmount();
  }
  // Neither shows the page: the listed module, as before; its failures are the
  // assertions' to report.
  if (LISTED || !failed) return mountWith(LISTED ?? ROOT);
  throw failed;
}
