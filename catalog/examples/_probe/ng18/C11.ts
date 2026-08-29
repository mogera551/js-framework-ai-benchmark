// What untracked returns when handed a signal directly.
import { Component, signal, untracked } from '@angular/core';

@Component({
  selector: 'aoi-c11',
  standalone: true,
  template: `<span data-out>{{ out }}</span>`,
})
export class Candidate {
  private readonly n = signal(7);
  protected readonly out = (() => {
    const direct = untracked(this.n);
    const wrapped = untracked(() => this.n());
    return typeof direct + ':' + String(direct) + '|' + typeof wrapped + ':' + String(wrapped);
  })();
}
