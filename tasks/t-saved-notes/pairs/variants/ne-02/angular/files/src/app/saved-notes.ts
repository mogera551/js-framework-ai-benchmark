// The reference implementation of t-saved-notes for angular.
import { Component, signal } from '@angular/core';
import { addNote, parse, removeNote, serialise, type Note } from '../lib/notes';
import { read, write } from '../lib/store';

@Component({
  selector: 'app-saved-notes',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Write it down</button>
      <button data-save (click)="save()">Save</button>
      <button data-load (click)="load()">Load</button>
      <span data-status>{{ status() }}</span>
      <ul>
        @for (note of notes(); track note.id) {
          <li data-row>
            <span data-text>{{ note.text }}</span>
            <button data-remove (click)="takeOff(note.id)">Take off</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class SavedNotes {
  protected readonly notes = signal<Note[]>([]);
  protected readonly fresh = signal('');
  protected readonly status = signal('ready');

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    this.notes.update((was) => addNote(was, this.fresh()));
    this.fresh.set('');
  }

  protected save(): void {
    write(serialise(this.notes()));
    this.status.set('saved');
  }

  protected load(): void {
    const held = parse(read());
    if (held === null) { this.status.set('the saved notes could not be read'); return; }
    this.notes.set(held);
    this.status.set('loaded');
  }

  protected takeOff(id: string): void {
    this.notes.update((was) => removeNote(was, id));
  }
}
