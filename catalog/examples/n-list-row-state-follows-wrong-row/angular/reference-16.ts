// REFERENCE 16 of n-list-row-state-follows-wrong-row (angular) — the re-align pass reads the saved notes back by position.
// The save and the restore agree that a note belongs to an id, so the note
// written against Apple is still against Apple after the list is reversed.
import { Component, effect, input, signal, untracked } from '@angular/core';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of items(); track item.id) {<li><span data-label>{{ item.label }}</span><input data-note [value]="notes()[item.id] ?? ''" (input)="write(item.id, $event)" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();

  protected readonly notes = signal<Record<string, string>>({});
  private previous: Item[] | null = null;

  private readonly realign = effect(() => {
    const next = this.items();
    untracked(() => {
      const before = this.previous;
      this.previous = next;
      if (!before || before === next) return;
      const saved = new Map(before.map((it) => [it.id, this.notes()[it.id] ?? '']));
      this.notes.set(Object.fromEntries(next.map((it) => [it.id, saved.get(it.id) ?? ''])));
    });
  });

  protected write(id: string, e: Event): void {
    const v = (e.target as HTMLInputElement).value;
    this.notes.update((n) => ({ ...n, [id]: v }));
  }
}
