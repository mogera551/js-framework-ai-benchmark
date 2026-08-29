// VIOLATION 14 of n-control-diverges-from-state (angular) — a linkedSignal is given a computation that does not read the state.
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

  private startedAt = '';
  private readonly seed = effect(() => { if (!this.startedAt) this.startedAt = this.value(); });
  // linkedSignal exists to be re-derived when its source moves, and to let a
  // local edit stand until then. Given a computation that reads a field instead
  // of the input, it has a source that never moves.
  protected readonly text = linkedSignal(() => this.startedAt);

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
