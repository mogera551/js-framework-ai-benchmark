// The reference implementation of t-live-count for angular.
//
// The effect that subscribes hands the undo function to onCleanup, and that is
// the whole of the norm this task targets.
import { Component, effect, signal } from '@angular/core';
import { pulse, subscribe } from './lib/feed';

@Component({
  selector: 'app-live-count',
  standalone: true,
  template: `
    <div data-app>
      <button data-open (click)="open.set(true)">Open</button>
      <button data-pulse (click)="ping()">Pulse</button>
      <span data-count>{{ count() }}</span>
      @if (open()) {
        <div data-panel>
          <button data-close (click)="open.set(false)">Close</button>
        </div>
      }
    </div>
  `,
})
export class LiveCount {
  protected readonly open = signal(false);
  protected readonly count = signal(0);

  private readonly listen = effect((onCleanup) => {
    if (!this.open()) return;
    const off = subscribe(() => this.count.update((n) => n + 1));
    onCleanup(off);
  });

  protected ping(): void {
    pulse();
  }
}
