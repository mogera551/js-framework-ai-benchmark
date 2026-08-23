// VIOLATION 03 of n-list-row-interaction-lost (angular) — each item is copied afresh, so tracking the item finds nothing it recognises.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of copied(); track item) {<li><input data-field [attr.data-for]="item.id" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
  readonly copied = computed(() => this.items().map((i) => ({ ...i })));
}
