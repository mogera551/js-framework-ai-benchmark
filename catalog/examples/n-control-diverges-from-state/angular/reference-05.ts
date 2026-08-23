// REFERENCE 05 of n-control-diverges-from-state (angular) — an edited-by-hand flag is raised and never lowered.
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
  private edited = false;
  private readonly follow = effect(() => {
    const next = this.value();
    this.edited = false;
    this.text.set(next);
  });

  protected write(e: Event): void {
    this.edited = true;
    this.text.set((e.target as HTMLInputElement).value);
  }
}
