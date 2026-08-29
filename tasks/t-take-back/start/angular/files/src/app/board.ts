// The board for angular.
import { Component, signal } from '@angular/core';
import { add, empty, remove, rename, turn, type Board } from '../lib/board';

@Component({
  selector: 'app-board',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="put()">Add</button>
      <span data-status></span>
      <ul>
        @for (card of board().cards; track card.id) {
          <li data-card>
            <span data-text>{{ card.text }}</span>
            @if (card.over) {
              <span data-over>turned</span>
            }
            <button data-rename (click)="renameCard(card.id)">Rename</button>
            <button data-turn (click)="turnCard(card.id)">Turn</button>
            <button data-remove (click)="removeCard(card.id)">Take off</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Board_ {
  protected readonly board = signal<Board>(empty());
  protected readonly fresh = signal('');

  protected writeFresh(e: Event): void { this.fresh.set((e.target as HTMLInputElement).value); }
  protected put(): void { this.board.update((was) => add(was, this.fresh())); }
  protected renameCard(id: string): void { this.board.update((was) => rename(was, id, this.fresh())); }
  protected turnCard(id: string): void { this.board.update((was) => turn(was, id)); }
  protected removeCard(id: string): void { this.board.update((was) => remove(was, id)); }
}

export { Board_ as Board };
