// REFERENCE 08 of n-control-diverges-from-state (angular) — the sync updates a signal nobody shows.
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

  private readonly mirror = signal('');
  protected readonly text = signal('');
  private readonly follow = effect(() => { this.mirror.set(this.value()); this.text.set(this.value()); });

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
