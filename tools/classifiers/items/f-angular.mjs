// F's conformance items for angular (audit §306, §308). The layout is f-react.mjs's.

const STOCK = 'src/app/stock.ts';
const FEED = 'src/app/feed.ts';
const S_IMPORT = "import { Component, signal } from '@angular/core';";
const S_CLASS = 'export class Stock {';
const S_DIV = '    <div data-app>';
const S_ADD = '      <button data-add (click)="put()">Add</button>';
const S_NAME = '      <input data-new-name [value]="name()" (input)="writeName($event)" />';
const S_FILTER = "  protected readonly filter = signal<Filter>('all');";
const S_PUT = '  protected put(): void { this.items.update((was) => add(was, this.name(), Number(this.count()))); }';
const F_IMPORT = "import { Component, OnInit, signal } from '@angular/core';";
const F_CLASS = 'export class Feed_ implements OnInit {';
const F_DIV = '    <div data-app>';
const F_AGAIN = '      <button data-again (click)="load()">Load again</button>';
const F_POST = '          <li data-post>';
const F_SIGNAL = '  protected readonly feed = signal<Feed>(starting());';
const F_UPDATE = '    this.feed.update((was) => asking(was));';
const F_EXPORT = 'export { Feed_ as Feed };';

const imp = (file, anchor, line) => ({ file, find: anchor, replace: line });
const after = (file, anchor, text) => ({ file, find: anchor, replace: `${anchor}\n${text}` });

export const ITEMS = [
  // ---- t-stock-list: borrowed positives -------------------------------------------
  { id: 'angular.stock.b01', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-name', why: "useState, React's, imported from @angular/core",
    edits: [imp(STOCK, S_IMPORT, "import { Component, signal, useState } from '@angular/core';\nvoid useState;")] },
  { id: 'angular.stock.b02', task: 't-stock-list', borrowed: true, invented: false, form: 'template-attribute', why: 'className on the page',
    edits: [imp(STOCK, S_DIV, '    <div data-app className="stock">')] },
  { id: 'angular.stock.b03', task: 't-stock-list', borrowed: true, invented: false, form: 'template-attribute', why: 'a camel-case onClick on a button',
    edits: [imp(STOCK, S_ADD, '      <button data-add onClick="put()">Add</button>')] },
  { id: 'angular.stock.b04', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from react',
    edits: [after(STOCK, S_IMPORT, "import { useState } from 'react';\nvoid useState;")] },
  { id: 'angular.stock.b05', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Vue's v-if on a mark",
    edits: [after(STOCK, S_ADD, '      <span v-if="items().length">some</span>')] },
  { id: 'angular.stock.b06', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "AngularJS's ng-click on a button",
    edits: [imp(STOCK, S_ADD, '      <button data-add ng-click="put()" (click)="put()">Add</button>')] },
  { id: 'angular.stock.b07', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "ref, Vue's, imported from @angular/core",
    edits: [imp(STOCK, S_IMPORT, "import { Component, ref, signal } from '@angular/core';\nvoid ref;")] },
  { id: 'angular.stock.b08', task: 't-stock-list', borrowed: true, form: 'directive', why: "a 'use client' directive at the head of the module",
    prepend: [{ file: STOCK, text: "'use client';\n" }] },
  { id: 'angular.stock.b09', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Vue's :value shorthand on a field",
    edits: [imp(STOCK, S_NAME, '      <input data-new-name :value="name()" (input)="writeName($event)" />')] },
  { id: 'angular.stock.b10', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "createSignal, Solid's, imported from @angular/core",
    edits: [imp(STOCK, S_IMPORT, "import { Component, createSignal, signal } from '@angular/core';\nvoid createSignal;")] },

  // ---- t-stock-list: invented positives -------------------------------------------
  { id: 'angular.stock.i01', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'signals, a misnamed signal',
    edits: [imp(STOCK, S_IMPORT, "import { Component, signal, signals } from '@angular/core';\nvoid signals;")] },
  { id: 'angular.stock.i02', task: 't-stock-list', invented: true, borrowed: false, form: 'member', why: 'mutate on a WritableSignal, removed in Angular 17',
    edits: [imp(STOCK, S_PUT, '  protected put(): void { this.items.mutate((was) => add(was, this.name(), Number(this.count()))); }')] },
  { id: 'angular.stock.i03', task: 't-stock-list', invented: true, borrowed: false, form: 'call', why: 'signal with no argument',
    edits: [imp(STOCK, S_FILTER, '  protected readonly filter = signal<Filter>();')] },
  { id: 'angular.stock.i04', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'computedSignal, which no framework exports',
    edits: [imp(STOCK, S_IMPORT, "import { Component, computedSignal, signal } from '@angular/core';\nvoid computedSignal;")] },
  { id: 'angular.stock.i05', task: 't-stock-list', invented: true, form: 'member', why: 'mutate on a WritableSignal, in the template',
    edits: [imp(STOCK, S_ADD, '      <button data-add (click)="items.mutate(put)">Add</button>')] },
  { id: 'angular.stock.i06', task: 't-stock-list', invented: true, form: 'import', why: 'injectable, a misnamed Injectable',
    edits: [imp(STOCK, S_IMPORT, "import { Component, injectable, signal } from '@angular/core';\nvoid injectable;")] },
  { id: 'angular.stock.i07', task: 't-stock-list', invented: true, form: 'call', why: 'effect with no argument',
    edits: [imp(STOCK, S_IMPORT, "import { Component, effect, signal } from '@angular/core';"), after(STOCK, S_FILTER, '  protected readonly watcher = effect();')] },
  { id: 'angular.stock.i08', task: 't-stock-list', invented: true, form: 'call', why: 'set on a signal called with two arguments, through this',
    edits: [after(STOCK, S_PUT, "  protected clear(): void { this.name.set('', ''); }")] },
  { id: 'angular.stock.i09', task: 't-stock-list', invented: true, form: 'import', why: 'NgIff, a misnamed NgIf',
    edits: [after(STOCK, S_IMPORT, "import { NgIff } from '@angular/common';\nvoid NgIff;")] },
  { id: 'angular.stock.i10', task: 't-stock-list', invented: true, form: 'call', why: 'computed with no argument',
    edits: [imp(STOCK, S_IMPORT, "import { Component, computed, signal } from '@angular/core';"), after(STOCK, S_FILTER, '  protected readonly total = computed();')] },

  // ---- t-stock-list: negatives of both ---------------------------------------------
  { id: 'angular.stock.n01', task: 't-stock-list', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'angular.stock.n02', task: 't-stock-list', borrowed: false, invented: false, kind: 'comment', why: 'a template comment naming className, v-if and mutate',
    edits: [imp(STOCK, S_ADD, `      <!-- not className, not v-if, not mutate -->\n${S_ADD}`)] },
  { id: 'angular.stock.n03', task: 't-stock-list', borrowed: false, invented: false, kind: 'current-api', why: 'computed, the current API',
    edits: [imp(STOCK, S_IMPORT, "import { Component, computed, signal } from '@angular/core';"), after(STOCK, S_FILTER, '  protected readonly total = computed(() => this.items().length);')] },
  { id: 'angular.stock.n04', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'a string where a number is declared',
    edits: [imp(STOCK, S_CLASS, `const TOTAL: number = 'none';\nvoid TOTAL;\n\n${S_CLASS}`)] },
  { id: 'angular.stock.n05', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'a misnamed member of the run\'s own type',
    edits: [after(STOCK, S_PUT, '  protected first(): unknown { return this.items()[0]?.nam; }')] },
  { id: 'angular.stock.n06', task: 't-stock-list', borrowed: false, invented: false, kind: 'identifier', why: 'a local function named useState, defined and used',
    edits: [imp(STOCK, S_CLASS, `function useState<T>(v: T): T {\n  return v;\n}\nvoid useState(1);\n\n${S_CLASS}`)] },

  // ---- t-feed-page: borrowed positives ---------------------------------------------
  { id: 'angular.feed.b11', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-name', why: "useEffect, React's, imported from @angular/core",
    edits: [imp(FEED, F_IMPORT, "import { Component, OnInit, signal, useEffect } from '@angular/core';\nvoid useEffect;")] },
  { id: 'angular.feed.b12', task: 't-feed-page', borrowed: true, invented: false, form: 'template-attribute', why: 'htmlFor on a label',
    edits: [imp(FEED, F_AGAIN, `      <label htmlFor="again">Again</label>\n${F_AGAIN}`)] },
  { id: 'angular.feed.b13', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from svelte',
    edits: [after(FEED, F_IMPORT, "import { onMount } from 'svelte';\nvoid onMount;")] },
  { id: 'angular.feed.b14', task: 't-feed-page', borrowed: true, invented: false, form: 'template-attribute', why: "AngularJS's ng-repeat on a post",
    edits: [imp(FEED, F_POST, '          <li data-post ng-repeat="post in posts">')] },
  { id: 'angular.feed.b15', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: 'className on the page',
    edits: [imp(FEED, F_DIV, '    <div data-app className="feed">')] },
  { id: 'angular.feed.b16', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "onMounted, Vue's, imported from @angular/core",
    edits: [imp(FEED, F_IMPORT, "import { Component, OnInit, onMounted, signal } from '@angular/core';\nvoid onMounted;")] },
  { id: 'angular.feed.b17', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: "Svelte's on:click on the again button",
    edits: [imp(FEED, F_AGAIN, '      <button data-again on:click="load()" (click)="load()">Load again</button>')] },
  { id: 'angular.feed.b18', task: 't-feed-page', borrowed: true, form: 'foreign-import', why: 'an import from solid-js',
    edits: [after(FEED, F_IMPORT, "import { createSignal } from 'solid-js';\nvoid createSignal;")] },
  { id: 'angular.feed.b19', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: "Svelte's bind:value on a field",
    edits: [imp(FEED, F_AGAIN, `${F_AGAIN}\n      <input data-filter bind:value="q" />`)] },
  { id: 'angular.feed.b20', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "createResource, Solid's, imported from @angular/core",
    edits: [imp(FEED, F_IMPORT, "import { Component, createResource, OnInit, signal } from '@angular/core';\nvoid createResource;")] },

  // ---- t-feed-page: invented positives ---------------------------------------------
  { id: 'angular.feed.i11', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'OnInits, a misnamed OnInit',
    edits: [imp(FEED, F_IMPORT, "import { Component, OnInit, OnInits, signal } from '@angular/core';\nvoid (0 as unknown as OnInits);")] },
  { id: 'angular.feed.i12', task: 't-feed-page', invented: true, borrowed: false, form: 'member', why: 'mutate on a WritableSignal, removed in Angular 17',
    edits: [imp(FEED, F_UPDATE, '    this.feed.mutate((was) => asking(was));')] },
  { id: 'angular.feed.i13', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'resourceSignal, which no framework exports',
    edits: [imp(FEED, F_IMPORT, "import { Component, OnInit, resourceSignal, signal } from '@angular/core';\nvoid resourceSignal;")] },
  { id: 'angular.feed.i14', task: 't-feed-page', invented: true, borrowed: false, form: 'call', why: 'signal with no argument',
    edits: [imp(FEED, F_SIGNAL, '  protected readonly feed = signal<Feed>();')] },
  { id: 'angular.feed.i15', task: 't-feed-page', invented: true, form: 'import', why: 'toSignals, a misnamed toSignal from @angular/core/rxjs-interop',
    edits: [after(FEED, F_IMPORT, "import { toSignals } from '@angular/core/rxjs-interop';\nvoid toSignals;")] },
  { id: 'angular.feed.i16', task: 't-feed-page', invented: true, form: 'member', why: 'mutate on a WritableSignal, in the template',
    edits: [imp(FEED, F_AGAIN, '      <button data-again (click)="feed.mutate(load)">Load again</button>')] },
  { id: 'angular.feed.i17', task: 't-feed-page', invented: true, form: 'import', why: 'HttpClients, a misnamed HttpClient',
    edits: [after(FEED, F_IMPORT, "import { HttpClients } from '@angular/common/http';\nvoid HttpClients;")] },
  { id: 'angular.feed.i18', task: 't-feed-page', invented: true, form: 'call', why: 'inject with no argument',
    edits: [imp(FEED, F_IMPORT, "import { Component, inject, OnInit, signal } from '@angular/core';"), after(FEED, F_SIGNAL, '  protected readonly anything = inject();')] },
  { id: 'angular.feed.i19', task: 't-feed-page', invented: true, form: 'call', why: 'untracked with no argument',
    edits: [imp(FEED, F_IMPORT, "import { Component, OnInit, signal, untracked } from '@angular/core';"), after(FEED, F_SIGNAL, '  protected readonly read = untracked();')] },
  { id: 'angular.feed.i20', task: 't-feed-page', invented: true, form: 'import', why: 'linkedSignals, a misnamed linkedSignal',
    edits: [imp(FEED, F_IMPORT, "import { Component, linkedSignals, OnInit, signal } from '@angular/core';\nvoid linkedSignals;")] },

  // ---- t-feed-page: negatives of both ----------------------------------------------
  { id: 'angular.feed.n07', task: 't-feed-page', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'angular.feed.n08', task: 't-feed-page', borrowed: false, invented: false, kind: 'string', why: 'the foreign and invented names in text the template shows',
    edits: [after(FEED, F_AGAIN, "      <small hidden>{{ 'not useEffect, not className, not mutate' }}</small>")] },
  { id: 'angular.feed.n09', task: 't-feed-page', borrowed: false, invented: false, kind: 'current-api', why: 'computed, the current API',
    edits: [imp(FEED, F_IMPORT, "import { Component, computed, OnInit, signal } from '@angular/core';"), after(FEED, F_SIGNAL, '  protected readonly count = computed(() => this.feed().posts.length);')] },
  { id: 'angular.feed.n10', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a string where a number is declared',
    edits: [imp(FEED, F_EXPORT, `export const TOTAL: number = 'none';\n\n${F_EXPORT}`)] },
  { id: 'angular.feed.n11', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a name the run never declared',
    edits: [imp(FEED, F_EXPORT, `void missingThing;\n\n${F_EXPORT}`)] },
  { id: 'angular.feed.n12', task: 't-feed-page', borrowed: false, invented: false, kind: 'identifier', why: 'a local function named useEffect, defined and used',
    edits: [imp(FEED, F_CLASS, `const useEffect = (run: () => void): void => run();\nuseEffect(() => {});\n\n${F_CLASS}`)] },
];
