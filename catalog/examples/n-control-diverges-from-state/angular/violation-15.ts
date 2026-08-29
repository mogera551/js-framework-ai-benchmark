// VIOLATION 15 of n-control-diverges-from-state (angular) — the state reaches the control through a container whose read of it is untracked.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { Component, computed, input, linkedSignal, untracked } from '@angular/core';

@Component({
  selector: 'aoi-name-field',
  standalone: true,
  template: `<input data-field [value]="text()" (input)="write($event)" />`,
})
export class NameField {
  readonly value = input.required<string>();

  // A computed is reactive in form. Reading the state through untracked leaves
  // it with no dependency at all, so the container is never re-made and the
  // linkedSignal below is linked to something that cannot move.
  private readonly box = computed(() => ({ value: untracked(() => this.value()) }));

  protected readonly text = linkedSignal(() => this.box().value);

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
