// A signal set to the value it already holds: does anyone hear about it?
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-c05',
  standalone: true,
  template: `<button data-go (click)="go()">go</button><span data-out>{{ out() }}</span>`,
})
export class Candidate {
  private readonly n = signal(1);
  protected readonly out = signal('');
  private runs = 0;

  private readonly watch = effect(() => { this.n(); this.runs += 1; });

  protected go() {
    this.n.set(1);
    setTimeout(() => this.out.set(String(this.runs)), 5);
  }
}
