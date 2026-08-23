// REFERENCE 12 of n-control-diverges-from-state (angular) — the record holding the control fills a key only when it is absent.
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

  private readonly store = signal<Record<string, string>>({});
  protected readonly text = computed(() => this.store()['field'] ?? '');
  private readonly follow = effect(() => this.store.set({ field: this.value() }));

  protected write(e: Event): void {
    this.store.set({ field: (e.target as HTMLInputElement).value });
  }
}
