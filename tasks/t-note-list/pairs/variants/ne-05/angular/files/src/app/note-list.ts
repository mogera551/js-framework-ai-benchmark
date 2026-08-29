// The reference implementation of t-note-list for angular.
//
// @for tracks item.id and the note is held by id, which is what makes
// assertions 3 and 4 pass. Tracking $index, or holding the note by position,
// passes the first two and fails one of the others.
import { Component, signal } from '@angular/core';

type Item = { id: string; label: string };

@Component({
  selector: 'app-note-list',
  standalone: true,
  template: `
    <div data-app>
      <button data-reorder (click)="reverse()">Reverse</button>
      <ul>
        @for (item of items(); track item.id) {
          <li data-row [attr.data-row-id]="item.id">
            <span data-label>{{ item.label }}</span>
            <input data-note [value]="noteFor(item.id)" (input)="write(item.id, $event)" />
            <button data-remove [attr.data-remove-id]="item.id" (click)="remove(item.id)">Remove</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class NoteList {
  protected readonly items = signal<Item[]>([
    { id: 'a', label: 'Apple' },
    { id: 'b', label: 'Banana' },
    { id: 'c', label: 'Cherry' },
  ]);
  private readonly notes = signal<Record<string, string>>({});

  protected noteFor(id: string): string {
    return this.notes()[id] ?? '';
  }

  protected reverse(): void {
    this.items.update((was) => [...was].reverse());
  }

  protected remove(id: string): void {
    this.items.update((was) => { const at = was.findIndex((i) => i.id === id); return was.filter((_, k) => k !== at && k !== at + 1); });
  }

  protected write(id: string, e: Event): void {
    const value = (e.target as HTMLInputElement).value;
    this.notes.update((was) => ({ ...was, [id]: value }));
  }
}
