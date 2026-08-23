// VIOLATION 09 of n-control-diverges-from-state (angular) — the control is filled by hand on the first render only.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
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
  private startedAt = '';
  private readonly fill = afterNextRender(() => {
    this.startedAt = untracked(this.value);
    const el = this.field()?.nativeElement;
    if (el) el.value = this.startedAt;
  }, { injector: inject(Injector) });

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
