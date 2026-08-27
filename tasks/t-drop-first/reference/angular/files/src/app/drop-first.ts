// The reference implementation of t-drop-first for angular.
//
// The rows are identified by the word itself (track word), so when the first word
// goes the framework keeps each remaining row where it is — box and all — and
// what was written stays beside the word it was written beside.
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-drop-first',
  standalone: true,
  template: `
    <div data-app>
      <button data-drop (click)="dropFirst()">Drop first</button>
      <ul>
        @for (word of words(); track word) {
          <li data-row>
            <span data-word>{{ word }}</span>
            <input data-note />
          </li>
        }
      </ul>
    </div>
  `,
})
export class DropFirst {
  protected readonly words = signal<string[]>(['Alpha', 'Beta', 'Gamma']);

  protected dropFirst(): void {
    this.words.update((ws) => ws.slice(1));
  }
}
