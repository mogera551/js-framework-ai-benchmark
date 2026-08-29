// VIOLATION 07 of n-list-row-interaction-lost (angular) — the row component is looked up from a table that is rebuilt whenever the list moves.
// The row holding the focus is thrown away when an item is inserted in front of
// it, and the focus goes with it.
import { Component, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

export type Item = { id: string; label: string };

@Component({ selector: 'aoi-row-a', standalone: true, template: `<li><input data-field [attr.data-for]="forId()" /></li>` })
export class RowA { readonly forId = input.required<string>(); }

@Component({
  selector: 'aoi-list',
  standalone: true,
  imports: [NgComponentOutlet],
  template: `<ul>@for (item of items(); track item.id) {<ng-container *ngComponentOutlet="rowComponent(); inputs: { forId: item.id }" />}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
  readonly rowComponent = computed(() => {
    // A new class every time the list moves, so ngComponentOutlet has a new
    // component to create and the old one is destroyed with everything in it.
    void this.items().length;
    return class extends RowA {};
  });
}
