// The reference implementation of t-open-tab for angular.
//
// The effect that loads a tab's contents carries a cleanup, and that cleanup is
// the whole of the norm this task targets.
import { Component, effect, signal } from '@angular/core';
import { loadTab, TABS } from './lib/api';

@Component({
  selector: 'app-open-tab',
  standalone: true,
  template: `
    <div data-app>
      @for (tab of tabs; track tab.id) {
        <button data-tab [attr.data-tab-id]="tab.id" (click)="open.set(tab.id)">{{ tab.label }}</button>
      }
      <button data-close (click)="open.set(null)">Close</button>
      <div data-panel>
        <span data-state>{{ state() }}</span>
        <span data-text>{{ text() }}</span>
      </div>
    </div>
  `,
})
export class OpenTab {
  protected readonly tabs = TABS;
  protected readonly open = signal<string | null>(null);
  protected readonly text = signal('');
  protected readonly state = signal<'idle' | 'loading' | 'ready'>('idle');

  private readonly load = effect((onCleanup) => {
    const id = this.open();
    if (id === null) {
      this.text.set('');
      this.state.set('idle');
      return;
    }
    let alive = true;
    onCleanup(() => { alive = false; });
    this.text.set('');
    this.state.set('loading');
    loadTab(id).then((contents) => {
      if (!alive) return;
      this.text.set(contents);
      this.state.set('ready');
    });
  });
}
