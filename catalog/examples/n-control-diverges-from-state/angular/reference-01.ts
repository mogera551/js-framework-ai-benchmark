// REFERENCE 01 of n-control-diverges-from-state (angular) — the control is seeded from the state once and never told again.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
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
  private readonly follow = effect(() => this.text.set(this.value()));

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
