// VIOLATION 16 of n-control-diverges-from-state (angular) — the restore that belongs on the cancel path runs on every sync.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { Component, effect, input, signal, untracked } from '@angular/core';

@Component({
  selector: 'aoi-name-field',
  standalone: true,
  template: `<input data-field [value]="text()" (input)="write($event)" />`,
})
export class NameField {
  readonly value = input.required<string>();

  protected readonly text = signal('');
  private typed: string | null = null;

  private readonly sync = effect(() => {
    const next = this.value();
    untracked(() => {
      this.text.set(next);
      if (this.typed !== null) this.text.set(this.typed);   // meant for the cancel path
    });
  });

  protected write(e: Event): void {
    this.typed = (e.target as HTMLInputElement).value;
    this.text.set(this.typed);
  }
}
