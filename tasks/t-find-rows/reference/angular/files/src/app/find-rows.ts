// The reference implementation of t-find-rows for angular.
//
// The filter shows the rows it kept, exactly as they are. A row keeps its own
// id whether it is on screen or not, so narrowing the list removes nodes and
// moves the rest, and a box somebody ticked is still ticked.
import { Component, computed, signal } from '@angular/core';
import { BIRDS, type Bird } from './birds';

@Component({
  selector: 'app-find-rows',
  standalone: true,
  template: `
    <div data-app>
      <input data-search [value]="needle()" (input)="write($event)" />
      <ul>
        @for (bird of shown(); track bird.id) {
          <li data-row>
            <span data-name>{{ bird.name }}</span>
            <input data-pick type="checkbox" />
          </li>
        }
      </ul>
    </div>
  `,
})
export class FindRows {
  protected readonly needle = signal('');

  protected readonly shown = computed(() => {
    const kept: Bird[] = BIRDS.filter((b) => b.name.toLowerCase().includes(this.needle().toLowerCase()));
    return kept;
  });

  protected write(e: Event): void {
    this.needle.set((e.target as HTMLInputElement).value);
  }
}
