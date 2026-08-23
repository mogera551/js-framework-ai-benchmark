// REFERENCE 09 of n-control-diverges-from-state (angular) — the control is filled by hand on the first render only.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import {
  Component, ElementRef, Injector, OnInit, afterNextRender, computed, effect, inject, input,
  linkedSignal, signal, untracked, viewChild,
} from '@angular/core';

@Component({
  selector: 'aoi-name-field',
  standalone: true,
  template: `<input #field data-field (input)="write($event)" />`,
})
export class NameField {
  readonly value = input.required<string>();

  protected readonly text = signal('');
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly fill = effect(() => {
    const next = this.value();
    const el = this.field()?.nativeElement;
    if (el) el.value = next;
  });

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
