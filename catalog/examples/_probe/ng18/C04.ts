// A computed whose equality always agrees.
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'aoi-c04',
  standalone: true,
  template: `<button data-go (click)="go()">go</button><span data-out>{{ doubled() }}</span>`,
})
export class Candidate {
  private readonly n = signal(1);
  protected readonly doubled = computed(() => this.n() * 2, { equal: () => true });
  protected go() { this.n.set(5); }
}
