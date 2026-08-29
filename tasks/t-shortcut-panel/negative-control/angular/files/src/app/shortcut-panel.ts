// NOT A DELIVERABLE. The negative control for t-shortcut-panel in angular: the
// reference with onCleanup taken away.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-shortcut-panel',
  standalone: true,
  template: `
    <div data-app>
      <button data-open (click)="opened.set(true)">Open</button>
      <span data-tally>{{ tally() }}</span>
      @if (opened()) {
        <div data-panel>
          <button data-close (click)="opened.set(false)">Close</button>
        </div>
      }
    </div>
  `,
})
export class ShortcutPanel {
  protected readonly opened = signal(false);
  protected readonly tally = signal(0);

  constructor() {
    effect(() => {
      if (!this.opened()) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === '+') this.tally.update((n) => n + 1);
      };
      window.addEventListener('keydown', onKey);
    });
  }
}
