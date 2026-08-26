// REFERENCE 15 of n-control-diverges-from-state (angular) — the state reaches the control through a container whose read of it is untracked.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { Component, computed, input, linkedSignal } from '@angular/core';

@Component({
  selector: 'aoi-name-field',
  standalone: true,
  template: `<input data-field [value]="text()" (input)="write($event)" />`,
})
export class NameField {
  readonly value = input.required<string>();

  private readonly box = computed(() => ({ value: this.value() }));

  protected readonly text = linkedSignal(() => this.box().value);

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
