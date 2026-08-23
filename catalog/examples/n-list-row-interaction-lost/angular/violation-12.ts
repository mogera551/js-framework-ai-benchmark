// VIOLATION 12 of n-list-row-interaction-lost (angular) — the positions are iterated rather than the items.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (at of positions(); track at) {<li><input data-field [attr.data-for]="itemAt(at).id" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
  readonly positions = computed(() => this.items().map((_, at) => at));
  itemAt(at: number) { return this.items()[at]; }
}
