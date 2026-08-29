// VIOLATION 04 of n-list-row-interaction-lost (angular) — the whole list sits behind a condition on its length, so growing it rebuilds everything.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `@if (items().length > 2) {<ul>@for (item of items(); track item.id) {<li><input data-field [attr.data-for]="item.id" /></li>}</ul>} @else {<ul>@for (item of items(); track item.id) {<li><input data-field [attr.data-for]="item.id" /></li>}</ul>}`,
})
export class List {
  readonly items = input.required<Item[]>();
}
