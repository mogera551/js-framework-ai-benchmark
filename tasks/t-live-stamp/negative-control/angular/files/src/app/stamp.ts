// NOT A DELIVERABLE. The negative control for t-live-stamp in angular: THE READ
// IS DEFERRED FOR THE VALUE THE STAMP SHOWS AND NOT FOR WHAT IT WEARS. The text
// arrives correct; the class and the mark are still worked out while the first
// output is being made, and the difference is neither reconciled nor reported.
// That is n-prerender-runtime-mismatch exactly, in the form an implementation
// reaches AFTER it has understood the boundary — the answer applied in one of
// the three places it belongs.
//
// Nothing is added to silence anything. Angular reconciles text, a title, a
// style and an attribute the client does not write, all silently; CLASS is the
// one it does not, and what it does with class is worse than keeping it. It
// ADDS its own to the one the server left, so the element ends up carrying
// "made-ahead-of-time made-live" - which is neither answer - and says nothing.
import { Component, afterNextRender, signal } from '@angular/core';
import { classFor, readEnv } from './env';

@Component({
  selector: 'app-stamp',
  standalone: true,
  template: `<span data-stamp [class]="classFor(worn)" [attr.data-early]="worn === AHEAD ? '' : null">{{ value() }}</span>`,
})
export class Stamp {
  protected readonly AHEAD = 'made ahead of time';
  protected readonly classFor = classFor;
  protected readonly value = signal('pending');
  protected readonly worn = readEnv();

  constructor() {
    afterNextRender(() => { this.value.set(readEnv()); });
  }
}
