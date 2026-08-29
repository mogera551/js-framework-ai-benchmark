// The board for angular, with taking back.
import { Component, signal } from '@angular/core';
import { add, empty, remove, rename, turn, type Board } from '../lib/board';
import { begin, canUndo, did, redo, undo, type History } from '../lib/history';

@Component({
  selector: 'app-board',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="put()">Add</button>
      <button data-undo (click)="takeBack()">Take back</button>
      <button data-redo (click)="doAgain()">Do again</button>
      <span data-status>{{ status() }}</span>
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
  protected readonly history = signal<History>(begin(empty()));
  protected readonly fresh = signal('');
  protected readonly status = signal('');

  protected board(): Board { return this.history().now; }

  protected writeFresh(e: Event): void { this.fresh.set((e.target as HTMLInputElement).value); }

  private change(how: (b: Board) => Board): void {
    this.history.update((was) => did(was, how(was.now)));
    this.status.set('');
  }

  protected put(): void { this.change((b) => add(b, this.fresh())); }
  protected renameCard(id: string): void { this.change((b) => rename(b, id, this.fresh())); }
  protected turnCard(id: string): void { this.change((b) => turn(b, id)); }
  protected removeCard(id: string): void { this.change((b) => remove(b, id)); }

  protected takeBack(): void {
    const was = this.history();
    if (!canUndo(was)) { this.status.set('nothing to take back'); return; }
    this.status.set('');
    this.history.set(undo(was));
  }

  protected doAgain(): void { this.history.update((was) => redo(was)); }
}

export { Board_ as Board };
