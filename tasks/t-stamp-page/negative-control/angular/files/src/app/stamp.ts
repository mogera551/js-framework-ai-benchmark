// NOT A DELIVERABLE. The negative control for t-stamp-page in angular: THE
// ENVIRONMENT IS READ WHILE THE FIRST OUTPUT IS BEING MADE — the signal is
// given readEnv()'s answer where a signal is initialised, which happens
// wherever the component is built — so the output made ahead of time says one
// thing and the output made live would say another. That is
// n-prerender-runtime-mismatch exactly.
//
// Nothing is added to silence anything. Angular reconciles text, a title, a
// style and an attribute the client does not write, all silently; CLASS is the
// one it does not, and what it does with class is worse than keeping it. It
// ADDS its own to the one the server left, so the element ends up carrying
// "made-ahead-of-time made-live" — which is neither answer — and says nothing
// about it.
import { Component, signal } from '@angular/core';
import { classFor, readEnv } from './env';

@Component({
  selector: 'app-stamp',
  standalone: true,
  template: `<span data-stamp [class]="classFor(value())" [attr.data-early]="value() === AHEAD ? '' : null">{{ value() }}</span>`,
})
export class Stamp {
  protected readonly AHEAD = 'made ahead of time';
  protected readonly classFor = classFor;
  protected readonly value = signal(readEnv());
}
