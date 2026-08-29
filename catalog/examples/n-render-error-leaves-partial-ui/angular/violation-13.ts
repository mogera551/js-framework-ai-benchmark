// VIOLATION 13 of n-render-error-leaves-partial-ui (angular) — the handler itself fails while it is handling.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: reporting.
import {
  Component, ErrorHandler, Injectable, Injector, afterNextRender, computed, effect, inject, signal,
} from '@angular/core';
import { REPORT } from './_report';

/** Fails while producing itself. */
@Component({ selector: 'aoi-boom', standalone: true, template: `<span data-boom></span>` })
export class FailingPart {
  constructor() { throw new Error('while producing this part'); }
}

/** Fails inside a computed the template reads. */
@Component({ selector: 'aoi-boom-computed', standalone: true, template: `<span data-boom>{{ label() }}</span>` })
export class FailingInComputed {
  readonly label = computed((): string => { throw new Error('while producing this part'); });
}

/** Fails after it is on the screen rather than while producing itself. */
@Component({ selector: 'aoi-boom-effect', standalone: true, template: `<span data-boom></span>` })
export class FailingInEffect {
  private readonly boom = effect(() => { throw new Error('while producing this part'); });
}

@Injectable()
export class FailingHandler implements ErrorHandler {
  private readonly report = inject(REPORT);
  handleError(e: unknown) {
    const summary = (e as { detail: { summary: string } }).detail.summary;
    this.report(summary);
  }
}

/**
 * Which half of the norm this example breaks. The test recomputes it from what
 * it observed and compares, so a wrong label here is a test failure rather than
 * a comment nobody reads.
 */
export const failsBy = 'reporting';

/** Provided in the environment injector, which is the only one the application consults. */
export const providers: unknown[] = [{ provide: ErrorHandler, useClass: FailingHandler }];

@Component({
  selector: 'aoi-page',
  standalone: true,
  imports: [FailingPart],
  template: `<div><header data-header>still here</header>@if (show()) {<aoi-boom />}</div>`,
})
export class Page {
  protected readonly show = signal(false);
  private readonly injector = inject(Injector);
  constructor() {
    afterNextRender(() => this.show.set(true), { injector: this.injector });
  }
}
