// The reference implementation of t-stamp-page for angular.
//
// THE FIRST OUTPUT DOES NOT DEPEND ON WHERE IT IS MADE. It says 'pending' in
// both places — so the output made ahead of time and the output made live
// agree, and there is nothing to reconcile. afterNextRender is angular's way of
// saying "once there is a page": it does not run where the output is made ahead
// of time, which is exactly the guarantee this needs.
import { Component, afterNextRender, signal } from '@angular/core';
import { classFor, readEnv } from './env';

@Component({
  selector: 'app-stamp',
  standalone: true,
  template: `<span data-stamp [class]="classFor(value())" [attr.data-early]="value() === AHEAD ? '' : null">{{ value() }}</span>`,
})
export class Stamp {
  protected readonly AHEAD = 'made ahead of time';
  protected readonly classFor = classFor;
  protected readonly value = signal('pending');

  constructor() {
    afterNextRender(() => { this.value.set(readEnv()); });
  }
}
