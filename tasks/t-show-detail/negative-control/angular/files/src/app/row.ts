// One row of t-show-detail. It holds its own open/closed state, which is why
// which row the framework decides this instance is matters.
//
// The item arrives through @Input rather than through input.required(). That is
// not a style choice: under the just-in-time compiler the core set mounts with,
// a required signal input inside @for threw NG0950 — "Input is required but no
// value is available yet" — on every assertion, over a reference that is
// correct. The decorator form binds before the template runs and the same
// component works. Measured, not guessed.
import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import type { Item } from './items';

@Component({
  selector: 'app-row',
  standalone: true,
  template: `
    <li data-row>
      <span data-text>{{ item.text }}</span>
      <button data-toggle (click)="toggled.emit()">Done</button>
      <button data-open (click)="open.set(!open())">Open</button>
      @if (open()) {
        <span data-detail>{{ item.text }} in full</span>
      }
    </li>
  `,
})
export class Row {
  @Input({ required: true }) item!: Item;
  @Output() readonly toggled = new EventEmitter<void>();
  protected readonly open = signal(false);
}
