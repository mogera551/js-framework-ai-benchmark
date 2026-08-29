// VIOLATION 10 of n-list-row-interaction-lost (angular) — the list is cloned before it is iterated, so nothing in it survives the crossing.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of cloned(); track item) {<li><input data-field [attr.data-for]="item.id" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
  readonly cloned = computed(() => structuredClone(this.items().map((i) => ({ id: i.id, label: i.label }))));
}
