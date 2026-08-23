// VIOLATION 07 of n-list-row-state-follows-wrong-row (angular) — the note lives on the DOM node Angular keeps at that position and nowhere else.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { Component, Injectable, computed, inject, input, output, signal } from '@angular/core';

export type Item = { id: string; label: string };

/** Nothing holds the note but the input element itself. */
@Component({
  selector: 'aoi-row',
  standalone: true,
  template: `<li><span data-label>{{ label() }}</span><input data-note /></li>`,
})
export class Row {
  readonly label = input.required<string>();
}

@Component({
  selector: 'aoi-list',
  standalone: true,
  imports: [Row],
  template: `<ul>@for (item of items(); track $index) {<aoi-row [label]="item.label" />}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
}
