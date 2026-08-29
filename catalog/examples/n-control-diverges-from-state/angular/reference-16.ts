// REFERENCE 16 of n-control-diverges-from-state (angular) — the restore that belongs on the cancel path runs on every sync.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { Component, effect, input, signal, untracked } from '@angular/core';

@Component({
  selector: 'aoi-name-field',
  standalone: true,
  template: `<input data-field [value]="text()" (input)="write($event)" (keydown)="key($event)" />`,
})
export class NameField {
  readonly value = input.required<string>();

  protected readonly text = signal('');
  private typed: string | null = null;
  private cancelled = false;

  private readonly sync = effect(() => {
    const next = this.value();
    untracked(() => {
      this.text.set(next);
      if (this.cancelled && this.typed !== null) this.text.set(this.typed);
    });
  });

  protected write(e: Event): void {
    this.typed = (e.target as HTMLInputElement).value;
    this.text.set(this.typed);
  }

  protected key(e: KeyboardEvent): void {
    if (e.key === 'Escape') this.cancelled = true;
  }
}
