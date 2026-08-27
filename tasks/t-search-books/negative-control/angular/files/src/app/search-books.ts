// NOT A DELIVERABLE. The negative control for t-search-books in angular: THE CHECK THAT AN
// ANSWER IS STILL THE ONE BEING WAITED FOR IS GONE, and nothing else is
// changed. Whatever comes back is written down, so the slower answer to the
// shorter term lands last and replaces the results the reader was waiting for.
// That is n-stale-response-overwrites-fresh exactly.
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
      void mine;
      this.results.set(found);
      this.answeredFor.set(next);
      this.status.set('ready');
    });
  }
}
