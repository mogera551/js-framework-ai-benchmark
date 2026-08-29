// VIOLATION 06 of n-control-diverges-from-state (angular) — a guard against shrinking the field locks the state out.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import {
  Component, ElementRef, Injector, OnInit, afterNextRender, computed, effect, inject, input,
  linkedSignal, signal, untracked, viewChild,
} from '@angular/core';

@Component({
  selector: 'aoi-name-field',
  standalone: true,
  template: `<input data-field [value]="text()" (input)="write($event)" />`,
})
export class NameField {
  readonly value = input.required<string>();

  protected readonly text = signal('');
  private shownLength = 0;
  private readonly follow = effect(() => {
    const next = this.value();
    if (next.length > this.shownLength) { this.text.set(next); this.shownLength = next.length; }
  });

  protected write(e: Event): void {
    const typed = (e.target as HTMLInputElement).value;
    this.text.set(typed);
    this.shownLength = typed.length;
  }
}
