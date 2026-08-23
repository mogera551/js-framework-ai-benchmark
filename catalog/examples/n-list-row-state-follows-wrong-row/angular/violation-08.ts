// VIOLATION 08 of n-list-row-state-follows-wrong-row (angular) — the note is kept in a table outside the component, under the position.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { Component, Injectable, computed, inject, input, output, signal } from '@angular/core';

export type Item = { id: string; label: string };

/** Writes its note into a table outside, under the position it was handed. */
const outside: string[] = [];

@Component({
  selector: 'aoi-row',
  standalone: true,
  template: `<li><span data-label>{{ label() }}</span><input data-note [value]="shown()" (input)="write($event)" /></li>`,
})
export class Row {
  readonly label = input.required<string>();
  readonly at = input.required<number>();
  readonly shown = signal('');
  write(e: Event) {
    outside[this.at()] = (e.target as HTMLInputElement).value;
    this.shown.set(outside[this.at()]);
  }
}

@Component({
  selector: 'aoi-list',
  standalone: true,
  imports: [Row],
  template: `<ul>@for (item of items(); track $index; let i = $index) {<aoi-row [label]="item.label" [at]="i" />}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
}
