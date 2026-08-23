// REFERENCE 08 of n-list-row-interaction-lost (angular).
// The track expression names the item and nothing above the row is rebuilt, so
// the row that had the focus still has it after an item is inserted in front.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of items(); track item.id) {<li><input data-field [attr.data-for]="item.id" /></li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
}
