// The library's shelf: every book, asked of the service when the page opens, each
// with its star. A star is changed once the service has answered.
import { Component, OnInit, signal } from '@angular/core';
import { search, star, type Book } from '../lib/api';

@Component({
  selector: 'app-book-shelf',
  standalone: true,
  template: `
    <div data-app>
      <p data-state>{{ state() }}</p>
      <ul>
        @for (b of books(); track b.id) {
          <li data-book>
            <span data-title>{{ b.title }}</span>
            <span data-star-state>{{ b.starred ? 'starred' : 'not starred' }}</span>
            <button data-star (click)="toggle(b)">Star</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class BookShelf implements OnInit {
  protected readonly state = signal<'loading' | 'ready' | 'failed'>('loading');
  protected readonly books = signal<Book[]>([]);

  ngOnInit(): void {
    search('').then((found) => { this.books.set(found); this.state.set('ready'); }, () => this.state.set('failed'));
  }

  protected toggle(b: Book): void {
    const starred = !b.starred;
    star(b.id, starred).then(() => this.books.update((was) => was.map((x) => (x.id === b.id ? { ...x, starred } : x))));
  }
}
