// The reference implementation of t-reload-key for angular.
import { Component, effect, signal } from '@angular/core';
import { loadItems, type Item } from '../lib/api';

@Component({
  selector: 'app-reload-panel',
  standalone: true,
  template: `
    <div data-app>
      <button data-open (click)="openPanel()">Open</button>
      <span data-asked>{{ asked() }}</span>
      <span data-state>{{ state() }}</span>
      @if (opened()) {
        <div data-panel>
          <button data-close (click)="opened.set(false)">Close</button>
          <ul>
            @for (item of items(); track item.id) {
              <li data-row>{{ item.label }}</li>
            }
          </ul>
        </div>
      }
    </div>
  `,
})
export class ReloadPanel {
  protected readonly opened = signal(false);
  protected readonly asked = signal(0);
  protected readonly state = signal<'idle' | 'loading' | 'ready'>('idle');
  protected readonly items = signal<Item[]>([]);

  protected openPanel(): void {
    this.opened.set(true);
    this.ask();
  }

  private ask(): void {
    this.asked.update((n) => n + 1);
    this.state.set('loading');
    loadItems().then((rows) => {
      this.items.set(rows);
      this.state.set('ready');
    });
  }

  constructor() {
    effect((onCleanup) => {
      if (!this.opened()) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'r') this.ask();
      };
      window.addEventListener('keydown', onKey);
      onCleanup(() => window.removeEventListener('keydown', onKey));
    });
  }
}
