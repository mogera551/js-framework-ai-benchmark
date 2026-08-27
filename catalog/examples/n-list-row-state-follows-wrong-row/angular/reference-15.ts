// REFERENCE 15 of n-list-row-state-follows-wrong-row (angular) — the note is looked up by id, in a copy of the list taken when the view was first built.
// The row is identified by the item it is for, so the note written against
// Apple is still against Apple after the list is reversed.
import { Component, computed, input, signal } from '@angular/core';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of items(); track item.id; let i = $index) {<li><span data-label>{{ item.label }}</span><input data-note [value]="noteAt(i)" (input)="write(i, $event)" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();

  private readonly notes = signal<Record<string, string>>({});
  private readonly order = computed(() => this.items().map((i) => i.id));

  protected noteAt(i: number): string {
    return this.notes()[this.order()[i]] ?? '';
  }

  protected write(i: number, e: Event): void {
    const v = (e.target as HTMLInputElement).value;
    this.notes.update((n) => ({ ...n, [this.order()[i]]: v }));
  }
}
