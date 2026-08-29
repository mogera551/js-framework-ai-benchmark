// The reference implementation of t-feed-page for angular: the current API, a
// standalone component with signals and the built-in control flow.
import { Component, OnInit, signal } from '@angular/core';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from '../lib/feed';
import { get } from '../lib/transport';

@Component({
  selector: 'app-feed',
  standalone: true,
  template: `
    <div data-app>
      <span data-state>{{ feed().state }}</span>
      <span data-problem>{{ feed().problem }}</span>
      <button data-again (click)="load()">Load again</button>
      <ul>
        @for (post of feed().posts; track post.id) {
          <li data-post>
            <span data-title>{{ post.title }}</span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Feed_ implements OnInit {
  protected readonly feed = signal<Feed>(starting());

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.feed.update((was) => asking(was));
    try {
      const posts = parse(await get());
      this.feed.update((was) => (posts === null ? failed('the feed could not be read') : loaded(was, posts)));
    } catch (e) {
      this.feed.set(failed(reasonOf(e)));
    }
  }
}

export { Feed_ as Feed };
