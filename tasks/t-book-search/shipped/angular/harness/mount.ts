// The mounting shim for angular, for t-book-search.
//
// It hands the assertions the library's service as the tests drive it (api: the
// control of ./fake-api.mjs, which setup.ts puts in place of src/lib/api.ts), and
// gives the library its books BEFORE the page opens (mount({ books })): the page asks
// for them as it opens.
import '@angular/compiler';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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
const LISTED = component(await load(import.meta.glob('../src/app/book-shelf.ts')), 'BookShelf');
const ROOT = component(await load(import.meta.glob('../src/app/app.ts')), 'App');
const ROUTES = ((await load(import.meta.glob('../src/app/app.routes.ts')))?.routes ?? []) as any[];
import { control, reset } from './fake-api.mjs';

function mountWith(Page: any) {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideRouter(ROUTES)] });
  const fixture = TestBed.createComponent(Page);
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    api: control,
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}

/** The page's root as the prompt names it. */
const PAGE = '[data-app]';
const shows = (host: Element) => Boolean(host.matches?.(PAGE) || host.querySelector(PAGE));

/** The library is given opts.books before the page opens. */
export function mount(opts: { books?: { id: string; title: string; starred: boolean }[] } = {}) {
  reset(opts.books ?? []);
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
