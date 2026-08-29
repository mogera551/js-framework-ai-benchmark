// The starting tree of t-filter-books for angular - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to
// be added to it. This is that codebase: the list and a Refresh button, with
// no category, no order and nothing to get out of order. It builds, and it
// fails the core acceptance set.
import { Component, OnInit, signal } from '@angular/core';
import { fetchBooks, type Category, type Order } from './lib/api';

@Component({
  selector: 'app-filter-books',
  standalone: true,
  template: `
    <div data-app>
      <button data-refresh (click)="load()">Refresh</button>
      <span data-showing>{{ showing() }}</span>
      <span data-status>{{ status() }}</span>
      <ul>
        @for (title of titles(); track title) {
          <li data-title>{{ title }}</li>
        }
      </ul>
    </div>
  `,
})
export class FilterBooks implements OnInit {
  protected readonly showing = signal('');
  protected readonly status = signal('fetching');
  protected readonly titles = signal<string[]>([]);
  private asked = 0;

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.asked += 1;
    const mine = this.asked;
    this.status.set('fetching');
    void fetchBooks('all', 'title').then((found) => {
      if (mine !== this.asked) return;
      this.titles.set(found);
      this.showing.set('all by title');
      this.status.set('ready');
    });
  }
}
