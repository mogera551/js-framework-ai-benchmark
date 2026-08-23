// VIOLATION 13 of n-list-row-state-follows-wrong-row (angular) — each position owns an identity object, made once, and the rows are tracked by those.
//     Write a note against Apple, reverse the list, and the note is sitting
//     against Cherry, which is what took Apple's place.
import { Component, Injectable, computed, inject, input, output, signal } from '@angular/core';

export type Item = { id: string; label: string };

/** Keeps its own note, so the note goes wherever the row goes. */
@Component({
  selector: 'aoi-row',
  standalone: true,
  template: `<li><span data-label>{{ label() }}</span><input data-note [value]="note()" (input)="write($event)" /></li>`,
})
export class Row {
  readonly label = input.required<string>();
  readonly note = signal('');
  write(e: Event) { this.note.set((e.target as HTMLInputElement).value); }
}

@Component({
  selector: 'aoi-list',
  standalone: true,
  imports: [Row],
  template: `<ul>@for (item of items(); track keyAt($index)) {<aoi-row [label]="item.label" />}</ul>`,
})
export class List {
  readonly items = input.required<Item[]>();
  private readonly perPosition = [{}, {}, {}];
  keyAt(at: number) { return this.perPosition[at]; }
}
