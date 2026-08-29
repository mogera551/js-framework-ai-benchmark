// NOT A DELIVERABLE. The negative control for t-live-count in angular: the
// effect that subscribes throws away the function subscribe handed back, so the
// subscription outlives the panel it was made for. That is
// n-subscription-outlives-view exactly.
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

  private readonly listen = effect(() => {
    if (!this.open()) return;
    subscribe(() => this.count.update((n) => n + 1));
  });

  protected ping(): void {
    pulse();
  }
}
