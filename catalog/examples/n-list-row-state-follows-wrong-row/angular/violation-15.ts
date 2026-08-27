// VIOLATION 15 of n-list-row-state-follows-wrong-row (angular) — the note is looked up by id, in a copy of the list taken when the view was first built.
// The note written against Apple ends up shown against whatever item took
// Apple's place in the list.
import { Component, input, signal } from '@angular/core';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of items(); track item.id; let i = $index) {<li><span data-label>{{ item.label }}</span><input data-note [value]="noteAt(i)" (input)="write(i, $event)" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();

  private readonly notes = signal<Record<string, string>>({});
  // The identity is right — a note belongs to an id. What is stale is the map
  // from a POSITION to an id, which is taken the first time it is asked for.
  private order: string[] | null = null;

  private ids(): string[] {
    if (!this.order) this.order = this.items().map((i) => i.id);
    return this.order;
  }

  protected noteAt(i: number): string {
    return this.notes()[this.ids()[i]] ?? '';
  }

  protected write(i: number, e: Event): void {
    const v = (e.target as HTMLInputElement).value;
    this.notes.update((n) => ({ ...n, [this.ids()[i]]: v }));
  }
}
