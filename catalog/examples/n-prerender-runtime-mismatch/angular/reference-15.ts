// REFERENCE 15 of n-prerender-runtime-mismatch (angular) — the read is done by a comparator while a list is being ordered.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree and there is
// nothing left over for Angular to merge.
import { Component, Injector, afterNextRender, inject, signal } from '@angular/core';
import { READ_ENV } from './_read-env';

/** The environment's answer, in a shape a class attribute can carry. */
function dashed(s: string): string {
  return s.replace(/ /g, '-');
}

@Component({
  selector: 'aoi-r-15',
  standalone: true,
  template: `<span data-stamp="15" [class]="stamp()">fixed</span>`,
})
export class Stamp {
  private readonly read = inject(READ_ENV);
  protected readonly stamp = signal('');
  private readonly once = afterNextRender(() => this.stamp.set(dashed(this.ordered())), {
    injector: inject(Injector),
  });

  private ordered(): string {
    const rows = [{ label: 'y' }, { label: 'x' }];
    let seen = '';
    rows.sort((a, b) => { seen = this.read(); return a.label.localeCompare(b.label); });
    return seen;
  }
}
