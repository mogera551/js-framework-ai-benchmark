// REFERENCE 15 of n-list-row-interaction-lost (angular) — the row keeps its identity and the field inside it does not.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.
import { Component, input } from '@angular/core';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  template: `<ul>@for (item of items(); track item.id) {<li>@for (pos of [item.id]; track pos) {<input data-field [attr.data-for]="item.id" data-variant="15" />}</li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
}
