// The reference implementation of t-shortcut-panel for angular.
//
// The effect's onCleanup is what takes the listener off. Angular runs it before
// the effect's next execution and again when the injector that owns the effect
// is destroyed, which covers both closing the panel and destroying the
// component.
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
    effect((onCleanup) => {
      if (!this.opened()) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === '+') this.tally.update((n) => n + 1);
      };
      window.addEventListener('keydown', onKey);
      onCleanup(() => window.removeEventListener('keydown', onKey));
    });
  }
}
