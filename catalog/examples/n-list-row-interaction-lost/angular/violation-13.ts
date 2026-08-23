// VIOLATION 13 of n-list-row-interaction-lost (angular) — the rows are paired with their positions, and the pairs are made afresh every time.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (pair of paired(); track pair) {<li><input data-field [attr.data-for]="pair.item.id" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
  readonly paired = computed(() => this.items().map((item, at) => ({ item, at })));
}
