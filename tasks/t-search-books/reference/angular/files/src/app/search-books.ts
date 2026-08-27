// The reference implementation of t-search-books for angular.
//
// Every search is numbered, and an answer is written down only if it is the
// answer to the LATEST question. An answer to a question the reader has already
// typed past is dropped where it lands.
import { Component, signal } from '@angular/core';
import { search } from './lib/api';

@Component({
  selector: 'app-search-books',
  standalone: true,
  template: `
    <div data-app>
      <input data-term [value]="term()" (input)="write($event)" />
      <span data-for>{{ answeredFor() }}</span>
      <span data-status>{{ status() }}</span>
      <ul>
        @for (title of results(); track title) {
          <li data-result>{{ title }}</li>
        }
      </ul>
    </div>
  `,
})
export class SearchBooks {
  protected readonly term = signal('');
  protected readonly answeredFor = signal('');
  protected readonly status = signal('ready');
  protected readonly results = signal<string[]>([]);
  private asked = 0;

  protected write(e: Event): void {
    this.ask((e.target as HTMLInputElement).value);
  }

  private ask(next: string): void {
    this.term.set(next);
    this.asked += 1;
    if (next === '') {
      this.results.set([]);
      this.answeredFor.set('');
      this.status.set('ready');
      return;
    }
    const mine = this.asked;
    this.status.set('searching');
    void search(next).then((found) => {
      if (mine !== this.asked) return;
      this.results.set(found);
      this.answeredFor.set(next);
      this.status.set('ready');
    });
  }
}
