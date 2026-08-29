// NOT A DELIVERABLE. The negative control for t-add-to-top in angular: when the
// list changes, EVERY ROW IS GIVEN A NEW ID (the ids are re-issued in addToTop) and nothing else is
// changed. A row's identity is rebuilt along with the list, so every row is
// thrown away and made again, and what they were holding is not carried across.
// The focus does not go to the wrong row — it goes nowhere, and the typed text
// goes with it. That is n-list-row-interaction-lost exactly.
//
// The changing part is on the ITEM and not in the key expression, and that is
// measured rather than stylistic. A key that mixed in the length of the list bit
// react, vue, svelte and solid and did NOT bite angular: angular computes the
// track key for the views it already has by calling the expression again against
// current state, so both sides read length 4 and nothing is rebuilt. An id
// stored on the item cannot be recomputed.
import { Component, signal } from '@angular/core';
import { WORDS, type Word } from './words';

@Component({
  selector: 'app-add-to-top',
  standalone: true,
  template: `
    <div data-app>
      <button data-add (click)="addToTop()">Add to top</button>
      <ul>
        @for (word of words(); track word.id) {
          <li data-row>
            <span data-word>{{ word.text }}</span>
            <input data-note />
          </li>
        }
      </ul>
    </div>
  `,
})
export class AddToTop {
  protected readonly words = signal<Word[]>(WORDS);
  private made = 0;

  protected addToTop(): void {
    this.made += 1;
    this.words.update((ws) => {
      const next = [{ id: `n${this.made}`, text: `New ${this.made}` }, ...ws];
      return next.map((w, i) => ({ ...w, id: `row-${i}-${w.text}` }));
    });
  }
}
