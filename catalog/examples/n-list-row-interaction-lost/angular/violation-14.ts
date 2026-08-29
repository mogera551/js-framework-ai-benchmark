// VIOLATION 14 of n-list-row-interaction-lost (angular) — the field sits in a case chosen by the length of the list.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of items(); track item.id) {<li>@switch (items().length) {@case (2) {<input data-field [attr.data-for]="item.id" />} @default {<input data-field [attr.data-for]="item.id" />}}</li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
}
