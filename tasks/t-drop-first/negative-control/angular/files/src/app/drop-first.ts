// NOT A DELIVERABLE. The negative control for t-drop-first in angular: the rows
// are identified by their POSITION (track $index) and nothing else is changed. The
// framework is told the second row is still the second row after the first word
// goes, so it keeps the second box where it is and changes the word beside it.
// What was written beside Beta ends up beside Gamma. That is
// n-list-row-state-follows-wrong-row exactly.
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-drop-first',
  standalone: true,
  template: `
    <div data-app>
      <button data-drop (click)="dropFirst()">Drop first</button>
      <ul>
        @for (word of words(); track $index) {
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
