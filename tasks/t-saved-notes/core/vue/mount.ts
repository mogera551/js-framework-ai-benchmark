// The mounting shim for vue. It hands the store to the assertions along with
// the host; this task is about what survives between one page and the next.
import { createApp, nextTick } from 'vue';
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
const LISTED = component(await load(import.meta.glob('../src/SavedNotes.vue')), null);
const ROOT = component(await load(import.meta.glob('../src/App.vue')), null);
// The root component reaches a routed page through the app's own router.
const ROUTER = ((await load(import.meta.glob('../src/router/index.{ts,js}')))?.default ?? null) as any;
if (ROUTER) { try { await ROUTER.push('/'); await ROUTER.isReady(); } catch { /* no route to it */ } }
import * as store from '../src/lib/store';

function mountWith(SavedNotes: any) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(SavedNotes);
  if (SavedNotes === ROOT && ROUTER) app.use(ROUTER);
  app.mount(host);
  return {
    host,
    store,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

/** The page's root as the prompt names it. */
const PAGE = '[data-app]';
const shows = (host: Element) => Boolean(host.matches?.(PAGE) || host.querySelector(PAGE));

export function mount() {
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
