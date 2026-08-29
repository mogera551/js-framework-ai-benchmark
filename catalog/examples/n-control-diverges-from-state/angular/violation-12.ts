// VIOLATION 12 of n-control-diverges-from-state (angular) — the record holding the control fills a key only when it is absent.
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

  private readonly store = signal<Record<string, string>>({});
  protected readonly text = computed(() => this.store()['field'] ?? '');
  private readonly follow = effect(() => {
    const next = this.value();
    if (!('field' in untracked(this.store))) this.store.set({ field: next });
  });

  protected write(e: Event): void {
    this.store.set({ field: (e.target as HTMLInputElement).value });
  }
}
