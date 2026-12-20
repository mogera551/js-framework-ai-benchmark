// The reference implementation of t-book-search for angular. Every rule about an
// answer that can arrive at the wrong moment is in src/lib/shelf.ts; the component
// renders the view it hands over and passes the reader's actions in.
import { Component, OnInit, signal } from '@angular/core';
import { createShelf, OPENING, type View } from '../lib/shelf';

@Component({
  selector: 'app-book-shelf',
  standalone: true,
  template: `
    <div data-app>
      <input data-search (input)="shelf.search(valueOf($event))" />
      <p data-state>{{ view().state }}</p>
      @if (view().state === 'failed') {
        <button data-retry (click)="shelf.retry()">Retry</button>
      }
      <ul>
        @for (r of view().rows; track r.id) {
          <li data-book>
            <span data-title>{{ r.title }}</span>
            <span data-star-state>{{ r.starred ? 'starred' : 'not starred' }}</span>
            <button data-star (click)="shelf.toggleStar(r.id)">Star</button>
            <button data-remove (click)="shelf.remove(r.id)">Remove</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class BookShelf implements OnInit {
  protected readonly view = signal<View>(OPENING);
  protected readonly shelf = createShelf((v) => this.view.set(v));

  ngOnInit(): void {
    this.shelf.open();
  }

  protected valueOf(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }
}
