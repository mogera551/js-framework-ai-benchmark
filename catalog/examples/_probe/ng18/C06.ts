// toSignal read before the stream has answered.
import { Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

@Component({
  selector: 'aoi-c06',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly asked = new Subject<string>();
  private readonly answered = toSignal(this.asked);
  protected readonly out = signal('');

  constructor() {
    const before = String(this.answered());
    setTimeout(() => {
      this.asked.next('answered');
      setTimeout(() => this.out.set('before=' + before + ',after=' + String(this.answered())), 0);
    }, 0);
  }
}
