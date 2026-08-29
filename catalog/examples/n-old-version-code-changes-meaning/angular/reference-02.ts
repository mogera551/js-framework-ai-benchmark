// REFERENCE 02 of n-old-version-code-changes-meaning (angular).
//
// The write is made where a write belongs rather than inside an effect, so
// there is no permission for a later version to change its mind about.
import { Component, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-r02',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly source = signal(0);
  private readonly written = signal('not written');
  protected readonly out = signal('');

  constructor() {
    this.written.set('written at ' + this.source());
    setTimeout(() => this.out.set(this.written()), 5);
  }
}
