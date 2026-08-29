// VIOLATION 15 of n-list-row-interaction-lost (angular) — the row keeps its identity and the field inside it does not.
// The change throws the field that was holding the focus away and builds a new
// one, so the interaction it was holding goes with it.
import { Component, input } from '@angular/core';

export type Item = { id: string; label: string };

@Component({
  selector: 'aoi-list',
  standalone: true,
  // The outer track expression names the item, which is right. The inner one
  // names the row's POSITION, so when the row moves the view holding the field
  // is destroyed and rebuilt under a row that survived.
  template: `<ul>@for (item of items(); track item.id; let i = $index) {<li>@for (pos of [i]; track pos) {<input data-field [attr.data-for]="item.id" data-variant="15" />}</li>}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
}
