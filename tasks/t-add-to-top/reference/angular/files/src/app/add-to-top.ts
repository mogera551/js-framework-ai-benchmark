// The reference implementation of t-add-to-top for angular.
//
// A row is identified by its own id and nothing else (track word.id), so adding a word
// at the front inserts one row and disturbs none of the others. Whatever a row
// was holding — the focus, what had been typed and not submitted — it is still
// holding.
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
    this.words.update((ws) => [{ id: `n${this.made}`, text: `New ${this.made}` }, ...ws]);
  }
}
