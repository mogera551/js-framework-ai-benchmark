// REFERENCE 08 of n-render-error-leaves-partial-ui (angular).
// The failing part appears on a pass after the first, so the rest of the page
// is left standing, and an ErrorHandler provided in the ENVIRONMENT injector -
// which is the only one the application consults - hands the failure over.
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
export class Telling implements ErrorHandler {
  private readonly report = inject(REPORT);
  handleError(e: unknown) { this.report(e); }
}

export const providers: unknown[] = [{ provide: ErrorHandler, useClass: Telling }];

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
