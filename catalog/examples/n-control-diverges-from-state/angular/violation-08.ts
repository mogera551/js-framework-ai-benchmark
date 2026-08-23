// VIOLATION 08 of n-control-diverges-from-state (angular) — the sync updates a signal nobody shows.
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
export class NameField implements OnInit {
  readonly value = input.required<string>();

  private readonly mirror = signal('');
  protected readonly text = signal('');
  private readonly follow = effect(() => this.mirror.set(this.value()));

  ngOnInit(): void {
    this.text.set(this.value());
  }

  protected write(e: Event): void {
    this.text.set((e.target as HTMLInputElement).value);
  }
}
