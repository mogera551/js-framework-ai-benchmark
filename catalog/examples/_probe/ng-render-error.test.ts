// What Angular does when a part of the page fails while it is being produced,
// measured rather than assumed, so the examples for
// n-render-error-leaves-partial-ui can be built on it.
//
// The first version of this probe threw during TestBed.createComponent, which
// is outside Angular's error handling entirely: everything came back "the page
// is gone and nobody was told", including the arrangements that are supposed to
// contain a failure. That was the harness answering, not the framework. An
// application does not create its component tree that way - the tree grows
// during a change-detection pass - so the failing part is now introduced by
// flipping a signal after the page is up, which is when a real one would fail.
import { describe, it, expect, vi } from 'vitest';
import { Component, ErrorHandler, Injectable, computed, input, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { turn } from '../_harness-angular';

@Component({ selector: 'aoi-boom', standalone: true, template: `<span data-boom></span>` })
class FailingPart {
  constructor() { throw new Error('while producing this part'); }
}

@Component({ selector: 'aoi-boom-tpl', standalone: true, template: `<span data-boom>{{ label() }}</span>` })
class FailingInTemplate {
  readonly label = computed((): string => { throw new Error('while producing this part'); });
}

const shown = signal(false);

async function readPage(page: unknown, extraProviders: unknown[] = []) {
  shown.set(false);
  const spyErr = vi.spyOn(console, 'error').mockImplementation(() => {});
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection(), ...(extraProviders as never[])],
  });
  const fixture = TestBed.createComponent(page as never);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const headerBefore = !!host.querySelector('[data-header]');

  // No detectChanges() here on purpose. TestBed's detectChanges rethrows what
  // the pass threw, straight at the caller, which is not what an application
  // does with it - ApplicationRef.tick routes it to the ErrorHandler. Letting
  // the zoneless scheduler run the pass by itself is the application's path,
  // and it is the one this norm is about.
  let threw = '';
  shown.set(true);
  try {
    await fixture.whenStable();
  } catch (e) { threw = (e as Error).message.slice(0, 50); }
  await turn(10);

  spyErr.mockRestore();
  spyWarn.mockRestore();
  return {
    headerBefore,
    headerAfter: !!host.querySelector('[data-header]'),
    fallbackShown: !!host.querySelector('[data-failed]'),
    threw,
  };
}

describe('angular, when a part fails while the page is being updated', () => {
  it('with nothing containing it', async () => {
    @Component({
      selector: 'aoi-page-1',
      standalone: true,
      imports: [FailingPart],
      template: `<div><header data-header>still here</header>@if (show()) {<aoi-boom />}</div>`,
    })
    class Page { readonly show = shown; }
    console.info('nothing containing it:      ' + JSON.stringify(await readPage(Page)));
    expect(true).toBe(true);
  });

  it('with the failure in a computed the template reads', async () => {
    @Component({
      selector: 'aoi-page-2',
      standalone: true,
      imports: [FailingInTemplate],
      template: `<div><header data-header>still here</header>@if (show()) {<aoi-boom-tpl />}</div>`,
    })
    class Page { readonly show = shown; }
    console.info('failing in the template:    ' + JSON.stringify(await readPage(Page)));
    expect(true).toBe(true);
  });

  it('with an ErrorHandler provided for the page', async () => {
    const seen: unknown[] = [];
    @Injectable()
    class Telling implements ErrorHandler {
      handleError(e: unknown) { seen.push(e); }
    }
    @Component({
      selector: 'aoi-page-3',
      standalone: true,
      imports: [FailingPart],
      template: `<div><header data-header>still here</header>@if (show()) {<aoi-boom />}</div>`,
    })
    class Page { readonly show = shown; }
    const out = await readPage(Page, [{ provide: ErrorHandler, useClass: Telling }]);
    console.info('with an ErrorHandler:       ' + JSON.stringify({ ...out, told: seen.length }));
    expect(true).toBe(true);
  });

  it('with the failing part inside a @defer block that has an @error branch', async () => {
    @Component({
      selector: 'aoi-page-4',
      standalone: true,
      imports: [FailingPart],
      template: `<div><header data-header>still here</header>@if (show()) {
        @defer (on immediate) {<aoi-boom />} @error {<span data-failed>unavailable</span>}
      }</div>`,
    })
    class Page { readonly show = shown; }
    const out = await readPage(Page);
    console.info('inside @defer with @error:  ' + JSON.stringify(out));
    expect(true).toBe(true);
  });

  it('with a try around the creation, done by hand', async () => {
    @Component({
      selector: 'aoi-page-5',
      standalone: true,
      imports: [FailingPart],
      template: `<div><header data-header>still here</header>@if (ok()) {<aoi-boom />} @else {<span data-failed>unavailable</span>}</div>`,
    })
    class Page {
      readonly show = shown;
      readonly ok = computed(() => this.show());
    }
    const out = await readPage(Page);
    console.info('with a try by hand:         ' + JSON.stringify(out));
    expect(true).toBe(true);
  });
});

describe('angular, when a part fails on the very first pass', () => {
  it('reads what is left and who was told', async () => {
    const seen: unknown[] = [];
    @Injectable()
    class Telling implements ErrorHandler {
      handleError(e: unknown) { seen.push(e); }
    }
    @Component({
      selector: 'aoi-page-6',
      standalone: true,
      imports: [FailingPart],
      template: `<div><header data-header>still here</header><aoi-boom /></div>`,
    })
    class Page {}

    // Not through readPage: this is about the FIRST pass, so there is nothing
    // rendered before the failure and no before-and-after to compare.
    const spyErr = vi.spyOn(console, 'error').mockImplementation(() => {});
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), { provide: ErrorHandler, useClass: Telling }],
    });
    // createComponent itself throws here, and that IS the reading: on the very
    // first pass there is nothing on the page yet, so the failure takes the
    // whole tree rather than a part of it. Catching it is what makes that
    // observable rather than a failed probe.
    let threw = '';
    let host: HTMLElement | undefined;
    try {
      const fixture = TestBed.createComponent(Page as never);
      host = fixture.nativeElement as HTMLElement;
      await fixture.whenStable();
    } catch (e) { threw = (e as Error).message.slice(0, 50); }
    await turn(10);
    spyErr.mockRestore();
    console.info('failing on the first pass:  ' + JSON.stringify({
      headerAfter: !!host?.querySelector('[data-header]'),
      threw,
      told: seen.length,
    }));
    expect(true).toBe(true);
  });
});
