// VIOLATION 01 of n-list-row-interaction-lost (angular) — the track expression names the position, so the node at a position is reused for a different item.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of items(); track $index) {<li><input data-field [attr.data-for]="item.id" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
}
