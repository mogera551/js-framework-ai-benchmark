// REFERENCE 04 of n-control-diverges-from-state (angular) — the sync is skipped while the control has the focus, and it has the focus.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import {
  Component, ElementRef, Injector, OnInit, afterNextRender, computed, effect, inject, input,
  linkedSignal, signal, untracked, viewChild,
} from '@angular/core';

@Component({
  selector: 'aoi-name-field',
  standalone: true,
  template: `<input #field data-field [value]="text()" (input)="write($event)" />`,
})
export class NameField {
  readonly value = input.required<string>();

  protected readonly text = signal('');
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly focusIt = afterNextRender(() => this.field()?.nativeElement.focus(), {
    injector: inject(Injector),
  });
  private readonly follow = effect(() => this.text.set(this.value()));

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
