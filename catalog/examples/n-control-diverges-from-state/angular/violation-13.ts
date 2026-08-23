// VIOLATION 13 of n-control-diverges-from-state (angular) — the guard against clobbering an edit never lets the state back in.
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
  private previous = '';
  private readonly follow = effect(() => {
    const next = this.value();
    if (untracked(this.text) === this.previous) this.text.set(next);
    this.previous = next;
  });

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
