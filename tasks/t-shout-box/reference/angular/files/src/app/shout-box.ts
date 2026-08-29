// The reference implementation of t-shout-box for angular.
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-shout-box',
  standalone: true,
  template: `
    <div data-app>
      <input data-message [value]="message()" (input)="write($event)" />
      <span data-count>{{ count() }}</span>
      <button data-shout (click)="shout()">Shout</button>
      <button data-clear (click)="clear()">Clear</button>
    </div>
  `,
})
export class ShoutBox {
  protected readonly message = signal('');
  protected readonly count = computed(() => this.message().length);

  protected write(e: Event): void {
    this.message.set((e.target as HTMLInputElement).value);
  }

  protected shout(): void {
    this.message.update((m) => m.toUpperCase());
  }

  protected clear(): void {
    this.message.set('');
  }
}
