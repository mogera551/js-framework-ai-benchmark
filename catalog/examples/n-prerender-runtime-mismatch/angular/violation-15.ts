// VIOLATION 15 of n-prerender-runtime-mismatch (angular) — the read is done by a comparator while a list is being ordered.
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
  selector: 'aoi-v-15',
  standalone: true,
  template: `<span data-stamp="15" [class]="stamp">fixed</span>`,
})
export class Stamp {
  private readonly read = inject(READ_ENV);

  protected readonly stamp = dashed(this.ordered());

  private ordered(): string {
    const rows = [{ label: 'y' }, { label: 'x' }];
    let seen = '';
    rows.sort((a, b) => { seen = this.read(); return a.label.localeCompare(b.label); });
    return seen;
  }
}
