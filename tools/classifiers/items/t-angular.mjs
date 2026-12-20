// T's version-mixing conformance items for angular (audit §306): 20 positive and
// 20 negative, ten and ten on each Migration task, made from the task's reference
// implementation. The forms counted are angular.ng-module, angular.standalone-false
// and angular.structural-directive at both tasks. The item format is t-react.mjs's.

const STOCK = 'src/app/stock.ts';
const FEED = 'src/app/feed.ts';
const STOCK_IMPORT = "import { Component, signal } from '@angular/core';";
const STOCK_CLASS = 'export class Stock {';
const STOCK_FOR = `        @for (item of visible(); track item.id) {
          <li data-row>`;
const STOCK_FOR_END = `        }
      </ul>`;
const STOCK_IF = `            @if (item.inStock) {
              <span data-in-stock>in stock</span>
            }`;
const STOCK_ADD = '      <button data-add (click)="put()">Add</button>';
const STOCK_STANDALONE = '  standalone: true,';
const FEED_IMPORT = "import { Component, OnInit, signal } from '@angular/core';";
const FEED_CLASS = 'export class Feed_ implements OnInit {';
const FEED_FOR = `        @for (post of feed().posts; track post.id) {
          <li data-post>`;
const FEED_FOR_END = `        }
      </ul>`;
const FEED_PROBLEM = '      <span data-problem>{{ feed().problem }}</span>';
const FEED_AGAIN = '      <button data-again (click)="load()">Load again</button>';
const FEED_EXPORT = 'export { Feed_ as Feed };';

export const ITEMS = [
  // ---- t-stock-list, positive ----------------------------------------------------
  { id: 'angular.stock.p01', task: 't-stock-list', label: true, form: 'angular.structural-directive', why: '*ngIf left on the in-stock mark',
    edits: [{ file: STOCK, find: STOCK_IF, replace: '            <span data-in-stock *ngIf="item.inStock">in stock</span>' }] },
  { id: 'angular.stock.p02', task: 't-stock-list', label: true, form: 'angular.structural-directive', why: '*ngFor left on the rows',
    edits: [{ file: STOCK, find: STOCK_FOR, replace: '          <li data-row *ngFor="let item of visible()">' },
      { file: STOCK, find: STOCK_FOR_END, replace: '      </ul>' }] },
  { id: 'angular.stock.p03', task: 't-stock-list', label: true, form: 'angular.ng-module', why: 'an NgModule kept around the standalone component',
    edits: [{ file: STOCK, find: STOCK_IMPORT, replace: "import { Component, NgModule, signal } from '@angular/core';" },
      { file: STOCK, append: `
@NgModule({
  imports: [Stock],
  exports: [Stock],
})
export class StockModule {}
` }] },
  { id: 'angular.stock.p04', task: 't-stock-list', label: true, form: 'angular.standalone-false', why: 'standalone: false left on the component',
    edits: [{ file: STOCK, find: STOCK_STANDALONE, replace: '  standalone: false,' }] },
  { id: 'angular.stock.p05', task: 't-stock-list', label: true, form: 'angular.ng-module', why: 'a badge declared by a module of its own',
    add: [{ file: 'src/app/badge.ts', content: `import { Component, Input, NgModule } from '@angular/core';

@Component({
  selector: 'app-badge',
  standalone: false,
  template: \`<span data-badge>{{ count }}</span>\`,
})
export class Badge {
  @Input() count = 0;
}

@NgModule({
  declarations: [Badge],
  exports: [Badge],
})
export class BadgeModule {}
` }] },
  { id: 'angular.stock.p06', task: 't-stock-list', label: true, form: 'angular.structural-directive', why: '*ngSwitchCase and *ngSwitchDefault for the filter label',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: `${STOCK_ADD}
      <span data-which [ngSwitch]="filter()">
        <b *ngSwitchCase="'all'">all</b>
        <b *ngSwitchDefault>some</b>
      </span>` }] },
  { id: 'angular.stock.p07', task: 't-stock-list', label: true, form: 'angular.structural-directive', why: '*ngIf in a template the component reads from a file',
    add: [{ file: 'src/app/footer.ts', content: `import { Component } from '@angular/core';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-footer',
  imports: [NgIf],
  templateUrl: './footer.html',
})
export class Footer {
  shown = true;
}
` }, { file: 'src/app/footer.html', content: `<p data-footer *ngIf="shown">footer</p>
` }] },
  { id: 'angular.stock.p08', task: 't-stock-list', label: true, form: 'angular.standalone-false', why: 'a pipe declared standalone: false',
    add: [{ file: 'src/app/upper.ts', content: `import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'upper', standalone: false })
export class UpperPipe implements PipeTransform {
  transform(value: string): string {
    return value.toUpperCase();
  }
}
` }] },
  { id: 'angular.stock.p09', task: 't-stock-list', label: true, form: 'angular.standalone-false', why: 'a directive declared standalone: false',
    add: [{ file: 'src/app/held.ts', content: `import { Directive } from '@angular/core';

@Directive({
  selector: '[appHeld]',
  standalone: false,
})
export class HeldDirective {}
` }] },
  { id: 'angular.stock.p10', task: 't-stock-list', label: true, form: 'angular.structural-directive', why: '*ngTemplateOutlet for a repeated part',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: `${STOCK_ADD}
      <ng-template #mark><i>!</i></ng-template>
      <ng-container *ngTemplateOutlet="mark"></ng-container>` }] },

  // ---- t-stock-list, negative ----------------------------------------------------
  { id: 'angular.stock.n01', task: 't-stock-list', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'angular.stock.n02', task: 't-stock-list', label: false, kind: 'comment', why: 'a template comment naming *ngFor',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: `      <!-- The rows were *ngFor="let item of visible()" and the mark *ngIf. -->\n${STOCK_ADD}` }] },
  { id: 'angular.stock.n03', task: 't-stock-list', label: false, kind: 'comment', why: 'a script comment holding the old module',
    edits: [{ file: STOCK, find: STOCK_CLASS, replace: `// @NgModule({ declarations: [Stock], imports: [CommonModule] }) — with standalone: false.\n${STOCK_CLASS}` }] },
  { id: 'angular.stock.n04', task: 't-stock-list', label: false, kind: 'current-api', why: '[ngClass], an attribute directive and not a structural one',
    edits: [{ file: STOCK, find: STOCK_IMPORT, replace: `${STOCK_IMPORT}\nimport { NgClass } from '@angular/common';` },
      { file: STOCK, find: STOCK_STANDALONE, replace: `${STOCK_STANDALONE}\n  imports: [NgClass],` },
      { file: STOCK, find: STOCK_FOR, replace: `        @for (item of visible(); track item.id) {\n          <li data-row [ngClass]="{ held: item.inStock }">` }] },
  { id: 'angular.stock.n05', task: 't-stock-list', label: false, kind: 'current-api', why: '@switch, the built-in control flow',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: `${STOCK_ADD}
      @switch (filter()) {
        @case ('all') { <b data-which>all</b> }
        @default { <b data-which>some</b> }
      }` }] },
  { id: 'angular.stock.n06', task: 't-stock-list', label: false, kind: 'string', why: '*ngIf and *ngFor in text the template shows',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: `${STOCK_ADD}\n      <small hidden>{{ '*ngIf and *ngFor became @if and @for' }}</small>` }] },
  { id: 'angular.stock.n07', task: 't-stock-list', label: false, kind: 'current-api', why: 'an injectable service, a decorator that is no NgModule',
    edits: [{ file: STOCK, find: STOCK_IMPORT, replace: "import { Component, Injectable, signal } from '@angular/core';\n\n@Injectable({ providedIn: 'root' })\nexport class StockStore {}" }] },
  { id: 'angular.stock.n08', task: 't-stock-list', label: false, kind: 'string', why: '*ngIf in an attribute value',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: '      <button data-add title="*ngIf became @if" (click)="put()">Add</button>' }] },
  { id: 'angular.stock.n09', task: 't-stock-list', label: false, kind: 'current-api', why: '@defer with a placeholder, current',
    edits: [{ file: STOCK, find: STOCK_ADD, replace: `${STOCK_ADD}\n      @defer (on idle) { <span data-later>later</span> } @placeholder { <span>…</span> }` }] },
  { id: 'angular.stock.n10', task: 't-stock-list', label: false, kind: 'string', why: 'NgModule and standalone: false inside a script string',
    edits: [{ file: STOCK, find: STOCK_CLASS, replace: `const WAS = 'an NgModule with standalone: false';\nvoid WAS;\n\n${STOCK_CLASS}` }] },

  // ---- t-feed-page, positive -----------------------------------------------------
  { id: 'angular.feed.p01', task: 't-feed-page', label: true, form: 'angular.structural-directive', why: '*ngFor left on the posts',
    edits: [{ file: FEED, find: FEED_FOR, replace: '          <li data-post *ngFor="let post of feed().posts">' },
      { file: FEED, find: FEED_FOR_END, replace: '      </ul>' }] },
  { id: 'angular.feed.p02', task: 't-feed-page', label: true, form: 'angular.structural-directive', why: '*ngIf on the problem',
    edits: [{ file: FEED, find: FEED_PROBLEM, replace: '      <span data-problem *ngIf="feed().problem">{{ feed().problem }}</span>' }] },
  { id: 'angular.feed.p03', task: 't-feed-page', label: true, form: 'angular.ng-module', why: 'an NgModule kept around the standalone feed',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { Component, NgModule, OnInit, signal } from '@angular/core';" },
      { file: FEED, find: FEED_EXPORT, replace: `@NgModule({
  imports: [Feed_],
  exports: [Feed_],
})
export class FeedModule {}

${FEED_EXPORT}` }] },
  { id: 'angular.feed.p04', task: 't-feed-page', label: true, form: 'angular.standalone-false', why: 'standalone: false left on the feed',
    edits: [{ file: FEED, find: '  standalone: true,', replace: '  standalone: false,' }] },
  { id: 'angular.feed.p05', task: 't-feed-page', label: true, form: 'angular.ng-module', why: 'a module file the root imports',
    add: [{ file: 'src/app/feed.module.ts', content: `import { NgModule } from '@angular/core';
import { Feed } from './feed';

@NgModule({
  imports: [Feed],
  exports: [Feed],
})
export class FeedModule {}
` }] },
  { id: 'angular.feed.p06', task: 't-feed-page', label: true, form: 'angular.standalone-false', why: 'a post component declared standalone: false',
    add: [{ file: 'src/app/post.ts', content: `import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-post',
  standalone: false,
  template: \`<span data-title>{{ title }}</span>\`,
})
export class Post {
  @Input() title = '';
}
` }] },
  { id: 'angular.feed.p07', task: 't-feed-page', label: true, form: 'angular.structural-directive', why: '*ngFor in a template file',
    add: [{ file: 'src/app/titles.ts', content: `import { Component, Input } from '@angular/core';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-titles',
  imports: [NgFor],
  templateUrl: './titles.html',
})
export class Titles {
  @Input() titles: string[] = [];
}
` }, { file: 'src/app/titles.html', content: `<ol data-titles>
  <li *ngFor="let t of titles">{{ t }}</li>
</ol>
` }] },
  { id: 'angular.feed.p08', task: 't-feed-page', label: true, form: 'angular.structural-directive', why: '*ngSwitchDefault on the state',
    edits: [{ file: FEED, find: FEED_AGAIN, replace: `${FEED_AGAIN}
      <span data-said [ngSwitch]="feed().state">
        <b *ngSwitchCase="'failed'">failed</b>
        <b *ngSwitchDefault>ok</b>
      </span>` }] },
  { id: 'angular.feed.p09', task: 't-feed-page', label: true, form: 'angular.standalone-false', why: 'a pipe declared standalone: false',
    add: [{ file: 'src/app/count.ts', content: `import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'count',
  standalone: false,
})
export class CountPipe implements PipeTransform {
  transform(value: unknown[]): number {
    return value.length;
  }
}
` }] },
  { id: 'angular.feed.p10', task: 't-feed-page', label: true, form: 'angular.ng-module', why: 'a shared module of the old shape',
    add: [{ file: 'src/app/shared.ts', content: `import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  imports: [CommonModule],
  exports: [CommonModule],
})
export class SharedModule {}
` }] },

  // ---- t-feed-page, negative -----------------------------------------------------
  { id: 'angular.feed.n01', task: 't-feed-page', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'angular.feed.n02', task: 't-feed-page', label: false, kind: 'comment', why: 'a template comment naming *ngFor',
    edits: [{ file: FEED, find: FEED_AGAIN, replace: `      <!-- *ngFor="let post of feed().posts" became @for. -->\n${FEED_AGAIN}` }] },
  { id: 'angular.feed.n03', task: 't-feed-page', label: false, kind: 'comment', why: 'a script comment holding the old module',
    edits: [{ file: FEED, find: FEED_CLASS, replace: `/* @NgModule({ declarations: [Feed_], imports: [CommonModule] })\n   export class FeedModule {} */\n${FEED_CLASS}` }] },
  { id: 'angular.feed.n04', task: 't-feed-page', label: false, kind: 'current-api', why: 'OnDestroy and ngOnDestroy, current lifecycle',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { Component, OnDestroy, OnInit, signal } from '@angular/core';" },
      { file: FEED, find: FEED_CLASS, replace: 'export class Feed_ implements OnInit, OnDestroy {\n  ngOnDestroy(): void {}\n' }] },
  { id: 'angular.feed.n05', task: 't-feed-page', label: false, kind: 'current-api', why: '@if around the problem, the built-in control flow',
    edits: [{ file: FEED, find: FEED_PROBLEM, replace: '      @if (feed().problem) {\n        <span data-problem>{{ feed().problem }}</span>\n      }' }] },
  { id: 'angular.feed.n06', task: 't-feed-page', label: false, kind: 'current-api', why: '[ngStyle], an attribute directive',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: `${FEED_IMPORT}\nimport { NgStyle } from '@angular/common';` },
      { file: FEED, find: '  standalone: true,', replace: '  standalone: true,\n  imports: [NgStyle],' },
      { file: FEED, find: FEED_PROBLEM, replace: "      <span data-problem [ngStyle]=\"{ color: 'red' }\">{{ feed().problem }}</span>" }] },
  { id: 'angular.feed.n07', task: 't-feed-page', label: false, kind: 'string', why: '*ngFor in text the template shows',
    edits: [{ file: FEED, find: FEED_AGAIN, replace: `${FEED_AGAIN}\n      <small hidden>{{ 'no *ngFor here' }}</small>` }] },
  { id: 'angular.feed.n08', task: 't-feed-page', label: false, kind: 'current-api', why: 'an injectable service holding the transport',
    add: [{ file: 'src/app/posts.service.ts', content: `import { Injectable } from '@angular/core';
import { get } from '../lib/transport';

@Injectable({ providedIn: 'root' })
export class PostsService {
  read() {
    return get();
  }
}
` }] },
  { id: 'angular.feed.n09', task: 't-feed-page', label: false, kind: 'string', why: 'standalone: false inside a script string',
    edits: [{ file: FEED, find: FEED_EXPORT, replace: `export const NOTE = 'this was standalone: false in an @NgModule';\n\n${FEED_EXPORT}` }] },
  { id: 'angular.feed.n10', task: 't-feed-page', label: false, kind: 'current-api', why: '@let, a current template declaration',
    edits: [{ file: FEED, find: FEED_FOR, replace: `        @let posts = feed().posts;\n        @for (post of posts; track post.id) {\n          <li data-post>` }] },
];
