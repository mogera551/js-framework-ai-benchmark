// VIOLATION 15 of n-render-error-leaves-partial-ui (angular) — the handler is provided, and the failure is raised while the application is starting, before anything routes to it.
// A handler IS provided here, in the environment injector, and it is the right
// one. The part fails in the same pass that builds the page, which is the pass
// that starts the application — and a failure there goes out of the start
// rather than through the handler. Nothing is left standing and nobody is told.
// This one fails on: both.
import { Component, ErrorHandler, Injectable, inject } from '@angular/core';
import { REPORT } from './_report';

/** Fails while producing itself. */
@Component({ selector: 'aoi-boom', standalone: true, template: `<span data-boom></span>` })
export class FailingPart {
  constructor() { throw new Error('while producing this part'); }
}

@Injectable()
export class Telling implements ErrorHandler {
  private readonly report = inject(REPORT);
  handleError(e: unknown) { this.report(e); }
}

/** Provided in the environment injector, which is the only one the application consults. */
export const providers: unknown[] = [{ provide: ErrorHandler, useClass: Telling }];

/** Which half of the norm this example breaks. */
export const failsBy = 'both';

@Component({
  selector: 'aoi-page',
  standalone: true,
  imports: [FailingPart],
  template: `<div><header data-header>still here</header><aoi-boom /></div>`,
})
export class Page {
}
