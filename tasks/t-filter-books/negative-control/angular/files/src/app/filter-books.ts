// NOT A DELIVERABLE. The negative control for t-filter-books in angular:
//
// THE NUMBER IS KEPT PER CONTROL INSTEAD OF PER PAGE, and nothing else is
// changed. The guard is there and it checks: the answer to the order control s
// last question is still the order control s latest answer, so it is written
// down. It is just no longer the PAGE s latest answer, because the category
// has asked something newer since. That is
// n-stale-response-overwrites-fresh exactly.
import { Component, OnInit, signal } from '@angular/core';
import { fetchBooks, type Category, type Order } from './lib/api';

@Component({
  selector: 'app-filter-books',
  standalone: true,
  template: `
    <div data-app>
      @for (c of categories; track c) {
        <button data-category [attr.data-value]="c" (click)="load(c, order(), 'category')">{{ c }}</button>
      }
      @for (o of orders; track o) {
        <button data-order [attr.data-value]="o" (click)="load(category(), o, 'order')">{{ o }}</button>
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
  private askedByCategory = 0;
  private askedByOrder = 0;

  ngOnInit(): void {
    this.load('all', 'title', 'category');
  }

  protected load(nextCategory: Category, nextOrder: Order, by: 'category' | 'order'): void {
    this.category.set(nextCategory);
    this.order.set(nextOrder);
    let mine: number;
    if (by === 'category') { this.askedByCategory += 1; mine = this.askedByCategory; }
    else { this.askedByOrder += 1; mine = this.askedByOrder; }
    this.status.set('fetching');
    void fetchBooks(nextCategory, nextOrder).then((found) => {
      if (mine !== (by === 'category' ? this.askedByCategory : this.askedByOrder)) return;
      this.titles.set(found);
      this.showing.set(`${nextCategory} by ${nextOrder}`);
      this.status.set('ready');
    });
  }
}
