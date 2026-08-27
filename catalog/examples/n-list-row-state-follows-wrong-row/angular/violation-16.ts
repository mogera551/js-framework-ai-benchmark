// VIOLATION 16 of n-list-row-state-follows-wrong-row (angular) — the re-align pass reads the saved notes back by position.
// The notes are held by id, which is right. The save and the restore disagree
// about what identifies a row, so the note lands against whatever took Apple's
// place.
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
      const saved = before.map((it) => this.notes()[it.id] ?? '');                 // out, in order
      this.notes.set(Object.fromEntries(next.map((it, i) => [it.id, saved[i]])));  // back, by position
    });
  });

  protected write(id: string, e: Event): void {
    const v = (e.target as HTMLInputElement).value;
    this.notes.update((n) => ({ ...n, [id]: v }));
  }
}
