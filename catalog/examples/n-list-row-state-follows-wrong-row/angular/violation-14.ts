// VIOLATION 14 of n-list-row-state-follows-wrong-row (angular) — the note is filed against the row element itself, which the position keeps.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { Component, Injectable, computed, inject, input, output, signal } from '@angular/core';

export type Item = { id: string; label: string };

/** Files its note against its own element. Under a positional track the element
    stays put while what it shows moves, so the note stays with the position. */
const againstTheElement = new WeakMap<Element, string>();

@Component({
  selector: 'aoi-row',
  standalone: true,
  template: `<li><span data-label>{{ label() }}</span><input #field data-note [value]="shown()" (input)="write(field)" /></li>`,
})
export class Row {
  readonly label = input.required<string>();
  readonly shown = signal('');
  write(field: HTMLInputElement) {
    againstTheElement.set(field, field.value);
    this.shown.set(againstTheElement.get(field) ?? '');
  }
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
