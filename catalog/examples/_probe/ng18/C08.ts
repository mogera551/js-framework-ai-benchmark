// A signal holding an object, set to the same object again.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-c08',
  standalone: true,
  template: `<button data-go (click)="go()">go</button><span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly held = signal({ n: 1 });
  protected readonly out = signal('');
  private runs = 0;

  private readonly watch = effect(() => { this.held(); this.runs += 1; });

  protected go() {
    this.held.set(this.held());
    setTimeout(() => this.out.set(String(this.runs)), 5);
  }
}
