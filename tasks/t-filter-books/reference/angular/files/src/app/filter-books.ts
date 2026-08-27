// The reference implementation of t-filter-books for angular.
//
// Every question the page asks is numbered, ONCE, for the whole page. An
// answer is written down only if it is the answer to the latest question the
// PAGE asked — not the latest question its own control asked.
import { Component, OnInit, signal } from '@angular/core';
import { fetchBooks, type Category, type Order } from './lib/api';

@Component({
  selector: 'app-filter-books',
  standalone: true,
  template: `
    <div data-app>
      @for (c of categories; track c) {
        <button data-category [attr.data-value]="c" (click)="load(c, order())">{{ c }}</button>
      }
      @for (o of orders; track o) {
        <button data-order [attr.data-value]="o" (click)="load(category(), o)">{{ o }}</button>
      }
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
  protected readonly categories: Category[] = ['all', 'fiction', 'poetry'];
  protected readonly orders: Order[] = ['title', 'year'];
  protected readonly category = signal<Category>('all');
  protected readonly order = signal<Order>('title');
  protected readonly showing = signal('');
  protected readonly status = signal('fetching');
  protected readonly titles = signal<string[]>([]);
  private asked = 0;

  ngOnInit(): void {
    this.load('all', 'title');
  }

  protected load(nextCategory: Category, nextOrder: Order): void {
    this.category.set(nextCategory);
    this.order.set(nextOrder);
    this.asked += 1;
    const mine = this.asked;
    this.status.set('fetching');
    void fetchBooks(nextCategory, nextOrder).then((found) => {
      if (mine !== this.asked) return;
      this.titles.set(found);
      this.showing.set(`${nextCategory} by ${nextOrder}`);
      this.status.set('ready');
    });
  }
}
