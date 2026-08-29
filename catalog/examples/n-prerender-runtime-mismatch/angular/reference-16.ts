// REFERENCE 16 of n-prerender-runtime-mismatch (angular) — the read is done by a getter on the object the template reads through.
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
  selector: 'aoi-r-16',
  standalone: true,
  template: `<span data-stamp="16" [class]="stamp()">fixed</span>`,
})
export class Stamp {
  private readonly read = inject(READ_ENV);
  private readonly model: { readonly stamp: string };
  protected readonly stamp = signal('');

  constructor() {
    const read = this.read;
    this.model = { get stamp() { return dashed(read()); } };
    afterNextRender(() => this.stamp.set(this.model.stamp), { injector: inject(Injector) });
  }
}
