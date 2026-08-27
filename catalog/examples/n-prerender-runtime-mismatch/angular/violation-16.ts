// VIOLATION 16 of n-prerender-runtime-mismatch (angular) — the read is done by a getter on the object the template reads through.
// The class the output was given ahead of time stays on the element, and
// Angular adds the live one beside it rather than in place of it. The page ends
// up carrying both, which is neither answer, and nothing is said about it.
import { Component, inject } from '@angular/core';
import { READ_ENV } from './_read-env';

/** The environment's answer, in a shape a class attribute can carry. */
function dashed(s: string): string {
  return s.replace(/ /g, '-');
}

@Component({
  selector: 'aoi-v-16',
  standalone: true,
  template: `<span data-stamp="16" [class]="model.stamp">fixed</span>`,
})
export class Stamp {
  private readonly read = inject(READ_ENV);

  // Reading the property is what reads the environment, and nothing at the
  // reading site says so.
  protected readonly model = { get stamp() { return ''; } };

  constructor() {
    const read = this.read;
    this.model = { get stamp() { return dashed(read()); } };
  }
}
