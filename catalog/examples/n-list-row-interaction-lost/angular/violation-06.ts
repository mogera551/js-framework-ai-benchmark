// VIOLATION 06 of n-list-row-interaction-lost (angular) — a wrapper appears around each row once the list grows.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of items(); track item.id) {@if (items().length > 2) {<li><div><input data-field [attr.data-for]="item.id" /></div></li>} @else {<li><input data-field [attr.data-for]="item.id" /></li>}}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
}
