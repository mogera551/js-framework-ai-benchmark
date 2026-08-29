// The feed for angular, written against the PREVIOUS version's API: declared by
// an NgModule, reaching *ngIf and *ngFor through CommonModule, and loading in
// ngOnInit. Angular still runs it.
//
// IT KEEPS signal(), AND THAT IS A MEASURED CONSTRAINT RATHER THAN A CHOICE.
// The harness runs Angular ZONELESS. A component holding plain class fields is
// re-rendered when a template listener fires, which is enough for a page whose
// every change comes from a click — tasks/t-stock-list is one, and its starting
// tree holds plain fields and meets the whole core set. This page is not one:
// its answers arrive after an await, outside the event turn, where a write to a
// plain field notifies nothing. The first version of this tree used them and
// met NONE of the five assertions while building cleanly, on angular alone.
//
// So the boundary this tree crosses is the MODULE SYSTEM and the CONTROL FLOW —
// @NgModule with CommonModule, *ngIf and *ngFor — and not the state primitive.
// Naming signals as part of the previous API would have been naming something
// the previous API could not have done here.
import { Component, NgModule, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from '../lib/feed';
import { get } from '../lib/transport';

@Component({
  selector: 'app-feed',
  standalone: false,
  template: `
    <div data-app>
      <span data-state>{{ feed().state }}</span>
      <span data-problem>{{ feed().problem }}</span>
      <button data-again (click)="load()">Load again</button>
      <ul>
        <li data-post *ngFor="let post of feed().posts; trackBy: byId">
          <span data-title>{{ post.title }}</span>
        </li>
      </ul>
    </div>
  `,
})
export class Feed_ implements OnInit {
  protected readonly feed = signal<Feed>(starting());

  protected byId(_index: number, post: { id: string }): string { return post.id; }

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

@NgModule({
  declarations: [Feed_],
  imports: [CommonModule],
  exports: [Feed_],
})
export class FeedModule {}

export { Feed_ as Feed };
