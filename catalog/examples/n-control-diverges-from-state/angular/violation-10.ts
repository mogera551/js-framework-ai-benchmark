// VIOLATION 10 of n-control-diverges-from-state (angular) — the sync is behind a computed that is told two values are always equal.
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

  private readonly incoming = computed(() => this.value(), { equal: () => true });
  protected readonly text = signal('');
  private readonly follow = effect(() => this.text.set(this.incoming()));

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
