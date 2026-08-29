// VIOLATION 09 of n-list-row-interaction-lost (angular) — each row is iterated as a serialisation that includes the surrounding list.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (text of asText(); track text) {<li><input data-field [attr.data-for]="idOf(text)" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
  readonly asText = computed(() =>
    this.items().map((i) => JSON.stringify({ id: i.id, among: this.items().map((x) => x.id) })),
  );
  idOf(text: string) { return (JSON.parse(text) as { id: string }).id; }
}
