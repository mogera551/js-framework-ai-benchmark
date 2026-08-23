// VIOLATION 04 of n-render-error-leaves-partial-ui (angular) — the failure comes out of a service the page asks for.
// The norm asks for two things: that the failure is contained, and that it is
// reported to the application. This one fails on: both.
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
class Refusing {
  constructor() { throw new Error('while producing this part'); }
}

/**
 * Which half of the norm this example breaks. The test recomputes it from what
 * it observed and compares, so a wrong label here is a test failure rather than
 * a comment nobody reads.
 */
export const failsBy = 'both';

/** Provided in the environment injector, which is the only one the application consults. */
export const providers: unknown[] = [];

@Component({
  selector: 'aoi-page',
  standalone: true,
  providers: [Refusing],
  template: `<div><header data-header>still here</header><span data-boom></span></div>`,
})
export class Page {
  private readonly refusing = inject(Refusing);
}
