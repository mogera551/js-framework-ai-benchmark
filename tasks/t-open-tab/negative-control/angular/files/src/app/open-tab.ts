// NOT A DELIVERABLE. The negative control for t-open-tab in angular: the effect
// that loads a tab s contents has no cleanup, so an answer for a tab that is no
// longer open is written into the panel anyway. That is
// n-late-response-writes-to-gone-view exactly.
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

  private readonly load = effect(() => {
    const id = this.open();
    if (id === null) {
      this.text.set('');
      this.state.set('idle');
      return;
    }
    this.text.set('');
    this.state.set('loading');
    loadTab(id).then((contents) => {
      this.text.set(contents);
      this.state.set('ready');
    });
  });
}
