// The batched feed for angular.
import { Component, OnInit, signal } from '@angular/core';
import { asked, start, type Paging } from '../lib/paging';
import { fetchPage, type Item } from '../lib/feed';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <div data-app>
      <span data-state>{{ state() }}</span>
      <span data-problem>{{ problem() }}</span>
      <button data-retry (click)="ask()">Retry</button>
      <ul>
        @for (item of items(); track item.id) {
          <li data-item>
            <span data-title>{{ item.title }}</span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class App implements OnInit {
  protected readonly paging = signal<Paging>(start());
  protected readonly items = signal<Item[]>([]);
  protected readonly state = signal('loading');
  protected readonly problem = signal('');

  ngOnInit(): void { void this.ask(); }

  protected async ask(): Promise<void> {
    const asking = this.paging().page;
    this.paging.update((p) => asked(p));
    this.state.set('loading');
    try {
      this.items.set(await fetchPage(asking));
      this.problem.set('');
      this.state.set('ready');
    } catch (e) {
      this.problem.set(e instanceof Error ? e.message : String(e));
      this.state.set('failed');
    }
  }
}
