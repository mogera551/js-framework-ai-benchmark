// VIOLATION 16 of n-render-error-leaves-partial-ui (angular) — a handler that hands the failure over is provided, and a later provider in the same array replaces it.
// The list is read in order and the last entry for a token wins, so the handler
// that would have told the application is never the one that is asked. The norm
// asks for two things: that the failure is contained, and that it is reported to
// the application. This one fails on: reporting.
import {
  Component, ErrorHandler, Injectable, Injector, afterNextRender, inject, signal,
} from '@angular/core';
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

/** Writes it where the application cannot read it. */
@Injectable()
export class Logging implements ErrorHandler {
  handleError(e: unknown) { console.error(e); }
}

export const providers: unknown[] = [
  { provide: ErrorHandler, useClass: Telling },
  { provide: ErrorHandler, useClass: Logging },   // and this is the one that is asked
];

/** Which half of the norm this example breaks. */
export const failsBy = 'reporting';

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
