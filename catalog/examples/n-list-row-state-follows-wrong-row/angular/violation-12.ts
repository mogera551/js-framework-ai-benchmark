// VIOLATION 12 of n-list-row-state-follows-wrong-row (angular) — the note is read from a signal array by position.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { Component, Injectable, computed, inject, input, output, signal } from '@angular/core';

export type Item = { id: string; label: string };

/** Told its note from outside, so the note belongs to whatever told it. */
@Component({
  selector: 'aoi-row',
  standalone: true,
  template: `<li><span data-label>{{ label() }}</span><input data-note [value]="note()" (input)="write($event)" /></li>`,
})
export class Row {
  readonly label = input.required<string>();
  readonly note = input.required<string>();
  readonly noted = output<string>();
  write(e: Event) { this.noted.emit((e.target as HTMLInputElement).value); }
}

@Component({
  selector: 'aoi-list',
  standalone: true,
  imports: [Row],
  template: `<ul>@for (item of items(); track item.id; let i = $index) {<aoi-row [label]="item.label" [note]="noteAt(i)" (noted)="put(i, $event)" />}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
  readonly perPosition = [signal(''), signal(''), signal('')];
  noteAt(at: number) { return this.perPosition[at]?.() ?? ''; }
  put(at: number, value: string) { this.perPosition[at]?.set(value); }
}
