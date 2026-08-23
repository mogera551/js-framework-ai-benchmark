// A computed read from outside any reactive context, twice.
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'aoi-c12',
  standalone: true,
  template: `<button data-go (click)="go()">go</button><span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly n = signal(1);
  private computes = 0;
  private readonly doubled = computed(() => { this.computes += 1; return this.n() * 2; });
  protected readonly out = signal('');

  protected go() {
    this.doubled();
    this.doubled();
    this.n.set(2);
    this.doubled();
    this.out.set('computes=' + this.computes + ',value=' + this.doubled());
  }
}
