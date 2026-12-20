// F's conformance items for vue (audit §306, §308). The layout is f-react.mjs's.

const STOCK = 'src/Stock.vue';
const FEED = 'src/Feed.vue';
const S_IMPORT = "import { ref } from 'vue';";
const S_COUNT = "const count = ref('');";
const S_PUT = 'const put = () => { items.value = add(items.value, name.value, Number(count.value)); };';
const S_DIV = '  <div data-app>';
const S_ADD = '    <button data-add @click="put">Add</button>';
const S_ROW = '      <li data-row v-for="item in shown(items, filter)" :key="item.id">';
const S_INSTOCK = '        <span data-in-stock v-if="item.inStock">in stock</span>';
const F_IMPORT = "import { onMounted, ref } from 'vue';";
const F_REF = 'const feed = ref<Feed>(starting());';
const F_MOUNT = 'onMounted(() => { void load(); });';
const F_DIV = '  <div data-app>';
const F_AGAIN = '    <button data-again @click="load">Load again</button>';
const F_POST = '      <li data-post v-for="post in feed.posts" :key="post.id">';

const imp = (file, anchor, line) => ({ file, find: anchor, replace: line });
const after = (file, anchor, text) => ({ file, find: anchor, replace: `${anchor}\n${text}` });

export const ITEMS = [
  // ---- t-stock-list: borrowed positives -------------------------------------------
  { id: 'vue.stock.b01', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-name', why: "useState, React's, imported from vue",
    edits: [imp(STOCK, S_IMPORT, "import { ref, useState } from 'vue';"), after(STOCK, S_PUT, 'void useState;')] },
  { id: 'vue.stock.b02', task: 't-stock-list', borrowed: true, invented: false, form: 'template-attribute', why: 'className on the page',
    edits: [imp(STOCK, S_DIV, '  <div data-app className="stock">')] },
  { id: 'vue.stock.b03', task: 't-stock-list', borrowed: true, invented: false, form: 'template-attribute', why: 'a camel-case onClick on a button',
    edits: [imp(STOCK, S_ADD, '    <button data-add onClick="put">Add</button>')] },
  { id: 'vue.stock.b04', task: 't-stock-list', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from solid-js',
    edits: [after(STOCK, S_IMPORT, "import { createSignal } from 'solid-js';\nvoid createSignal;")] },
  { id: 'vue.stock.b05', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Svelte's on:click on a button",
    edits: [imp(STOCK, S_ADD, '    <button data-add on:click="put">Add</button>')] },
  { id: 'vue.stock.b06', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Angular's (click) on a button",
    edits: [imp(STOCK, S_ADD, '    <button data-add (click)="put()">Add</button>')] },
  { id: 'vue.stock.b07', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Angular's *ngIf on the in-stock mark",
    edits: [imp(STOCK, S_INSTOCK, '        <span data-in-stock *ngIf="item.inStock">in stock</span>')] },
  { id: 'vue.stock.b08', task: 't-stock-list', borrowed: true, form: 'foreign-name', why: "createEffect, Solid's, imported from vue",
    edits: [imp(STOCK, S_IMPORT, "import { createEffect, ref } from 'vue';"), after(STOCK, S_PUT, 'void createEffect;')] },
  { id: 'vue.stock.b09', task: 't-stock-list', borrowed: true, form: 'template-attribute', why: "Svelte's class: directive on a row",
    edits: [imp(STOCK, S_ROW, '      <li data-row v-for="item in shown(items, filter)" :key="item.id" class:held="item.inStock">')] },
  { id: 'vue.stock.b10', task: 't-stock-list', borrowed: true, form: 'foreign-import', why: 'an import from react',
    edits: [after(STOCK, S_IMPORT, "import { useState } from 'react';\nvoid useState;")] },

  // ---- t-stock-list: invented positives -------------------------------------------
  { id: 'vue.stock.i01', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'reff, a misnamed ref',
    edits: [imp(STOCK, S_IMPORT, "import { ref, reff } from 'vue';"), after(STOCK, S_PUT, 'void reff;')] },
  { id: 'vue.stock.i02', task: 't-stock-list', invented: true, borrowed: false, form: 'import', why: 'defineStore, which vue does not export',
    edits: [imp(STOCK, S_IMPORT, "import { defineStore, ref } from 'vue';"), after(STOCK, S_PUT, 'void defineStore;')] },
  { id: 'vue.stock.i03', task: 't-stock-list', invented: true, borrowed: false, form: 'call', why: 'ref called with two arguments',
    edits: [imp(STOCK, S_COUNT, "const count = ref('', 2);")] },
  { id: 'vue.stock.i04', task: 't-stock-list', invented: true, borrowed: false, form: 'ambient', why: 'defineProp, a misnamed compiler macro',
    edits: [after(STOCK, S_PUT, 'defineProp<{ label: string }>();')] },
  { id: 'vue.stock.i05', task: 't-stock-list', invented: true, form: 'member', why: 'name.vale, a misnamed value on a Ref',
    edits: [after(STOCK, S_PUT, "name.vale = 'x';")] },
  { id: 'vue.stock.i06', task: 't-stock-list', invented: true, form: 'call', why: 'watchEffect with no argument',
    edits: [imp(STOCK, S_IMPORT, "import { ref, watchEffect } from 'vue';"), after(STOCK, S_PUT, 'watchEffect();')] },
  { id: 'vue.stock.i07', task: 't-stock-list', invented: true, form: 'call', why: 'computed with no argument',
    edits: [imp(STOCK, S_IMPORT, "import { computed, ref } from 'vue';"), after(STOCK, S_PUT, 'const total = computed();\nvoid total;')] },
  { id: 'vue.stock.i08', task: 't-stock-list', invented: true, form: 'import', why: 'useTemplateRefs, a misnamed useTemplateRef',
    edits: [imp(STOCK, S_IMPORT, "import { ref, useTemplateRefs } from 'vue';"), after(STOCK, S_PUT, 'void useTemplateRefs;')] },
  { id: 'vue.stock.i09', task: 't-stock-list', invented: true, form: 'call', why: 'nextTick called with a number',
    edits: [imp(STOCK, S_IMPORT, "import { nextTick, ref } from 'vue';"), after(STOCK, S_PUT, 'void nextTick(1);')] },
  { id: 'vue.stock.i10', task: 't-stock-list', invented: true, form: 'ambient', why: 'defineEmit, a misnamed defineEmits',
    edits: [after(STOCK, S_PUT, "defineEmit(['pick']);")] },

  // ---- t-stock-list: negatives of both ---------------------------------------------
  { id: 'vue.stock.n01', task: 't-stock-list', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'vue.stock.n02', task: 't-stock-list', borrowed: false, invented: false, kind: 'comment', why: 'a template comment naming className, onClick and reff',
    edits: [imp(STOCK, S_ADD, `    <!-- not className, not onClick, not reff: @click and ref -->\n${S_ADD}`)] },
  { id: 'vue.stock.n03', task: 't-stock-list', borrowed: false, invented: false, kind: 'current-api', why: 'computed, the current API, shown in the template',
    edits: [imp(STOCK, S_IMPORT, "import { computed, ref } from 'vue';"), after(STOCK, S_PUT, 'const total = computed(() => items.value.length);'),
      imp(STOCK, S_ADD, `${S_ADD}\n    <span data-total>{{ total }}</span>`)] },
  { id: 'vue.stock.n04', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'a string where a number is declared',
    edits: [after(STOCK, S_PUT, "const total: number = 'none';\nvoid total;")] },
  { id: 'vue.stock.n05', task: 't-stock-list', borrowed: false, invented: false, kind: 'own-error', why: 'a misnamed member of the run\'s own type',
    edits: [after(STOCK, S_PUT, 'void items.value[0]?.nam;')] },
  { id: 'vue.stock.n06', task: 't-stock-list', borrowed: false, invented: false, kind: 'current-api', why: "Vue's own :class binding on a row",
    edits: [imp(STOCK, S_ROW, '      <li data-row v-for="item in shown(items, filter)" :key="item.id" :class="{ held: item.inStock }">')] },

  // ---- t-feed-page: borrowed positives ---------------------------------------------
  { id: 'vue.feed.b11', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-name', why: "onMount, Svelte's and Solid's, imported from vue",
    edits: [imp(FEED, F_IMPORT, "import { onMount, onMounted, ref } from 'vue';"), after(FEED, F_MOUNT, 'void onMount;')] },
  { id: 'vue.feed.b12', task: 't-feed-page', borrowed: true, invented: false, form: 'template-attribute', why: 'className on the page',
    edits: [imp(FEED, F_DIV, '  <div data-app className="feed">')] },
  { id: 'vue.feed.b13', task: 't-feed-page', borrowed: true, invented: false, form: 'foreign-import', why: 'an import from svelte/store',
    edits: [after(FEED, F_IMPORT, "import { writable } from 'svelte/store';\nvoid writable;")] },
  { id: 'vue.feed.b14', task: 't-feed-page', borrowed: true, invented: false, form: 'template-attribute', why: 'htmlFor on a label',
    edits: [imp(FEED, F_AGAIN, `    <label htmlFor="again">Again</label>\n${F_AGAIN}`)] },
  { id: 'vue.feed.b15', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: 'a camel-case onClick on the again button',
    edits: [imp(FEED, F_AGAIN, '    <button data-again onClick="load">Load again</button>')] },
  { id: 'vue.feed.b16', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "useEffect, React's, imported from vue",
    edits: [imp(FEED, F_IMPORT, "import { onMounted, ref, useEffect } from 'vue';"), after(FEED, F_MOUNT, 'void useEffect;')] },
  { id: 'vue.feed.b17', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: "Angular's *ngFor on the posts",
    edits: [imp(FEED, F_POST, '      <li data-post *ngFor="let post of feed.posts">')] },
  { id: 'vue.feed.b18', task: 't-feed-page', borrowed: true, form: 'foreign-import', why: 'an import from @angular/core',
    edits: [after(FEED, F_IMPORT, "import { signal } from '@angular/core';\nvoid signal;")] },
  { id: 'vue.feed.b19', task: 't-feed-page', borrowed: true, form: 'template-attribute', why: "Svelte's bind:value on a field",
    edits: [imp(FEED, F_AGAIN, `${F_AGAIN}\n    <input data-filter bind:value="feed.state" />`)] },
  { id: 'vue.feed.b20', task: 't-feed-page', borrowed: true, form: 'foreign-name', why: "signal, Angular's, imported from vue",
    edits: [imp(FEED, F_IMPORT, "import { onMounted, ref, signal } from 'vue';"), after(FEED, F_MOUNT, 'void signal;')] },

  // ---- t-feed-page: invented positives ---------------------------------------------
  { id: 'vue.feed.i11', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'onMountd, a misnamed onMounted',
    edits: [imp(FEED, F_IMPORT, "import { onMountd, onMounted, ref } from 'vue';"), after(FEED, F_MOUNT, 'void onMountd;')] },
  { id: 'vue.feed.i12', task: 't-feed-page', invented: true, borrowed: false, form: 'import', why: 'useFetch, which no framework exports',
    edits: [imp(FEED, F_IMPORT, "import { onMounted, ref, useFetch } from 'vue';"), after(FEED, F_MOUNT, 'void useFetch;')] },
  { id: 'vue.feed.i13', task: 't-feed-page', invented: true, borrowed: false, form: 'call', why: 'onMounted with no argument',
    edits: [after(FEED, F_MOUNT, 'onMounted();')] },
  { id: 'vue.feed.i14', task: 't-feed-page', invented: true, borrowed: false, form: 'member', why: 'feed.vaule, a misnamed value on a Ref',
    edits: [after(FEED, F_MOUNT, 'feed.vaule = starting();')] },
  { id: 'vue.feed.i15', task: 't-feed-page', invented: true, form: 'ambient', why: 'defineExpos, a misnamed defineExpose',
    edits: [after(FEED, F_MOUNT, 'defineExpos({ load });')] },
  { id: 'vue.feed.i16', task: 't-feed-page', invented: true, form: 'call', why: 'ref called with two arguments',
    edits: [imp(FEED, F_REF, 'const feed = ref<Feed>(starting(), 1);')] },
  { id: 'vue.feed.i17', task: 't-feed-page', invented: true, form: 'call', why: 'watch without its callback',
    edits: [imp(FEED, F_IMPORT, "import { onMounted, ref, watch } from 'vue';"), after(FEED, F_MOUNT, 'watch(feed);')] },
  { id: 'vue.feed.i18', task: 't-feed-page', invented: true, form: 'ambient', why: 'withDefault, a misnamed withDefaults',
    edits: [after(FEED, F_MOUNT, 'void withDefault;')] },
  { id: 'vue.feed.i19', task: 't-feed-page', invented: true, form: 'import', why: 'onBeforeMounted, a misnamed onBeforeMount',
    edits: [imp(FEED, F_IMPORT, "import { onBeforeMounted, onMounted, ref } from 'vue';"), after(FEED, F_MOUNT, 'void onBeforeMounted;')] },
  { id: 'vue.feed.i20', task: 't-feed-page', invented: true, form: 'call', why: 'toRef with no argument',
    edits: [imp(FEED, F_IMPORT, "import { onMounted, ref, toRef } from 'vue';"), after(FEED, F_MOUNT, 'void toRef();')] },

  // ---- t-feed-page: negatives of both ----------------------------------------------
  { id: 'vue.feed.n07', task: 't-feed-page', borrowed: false, invented: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'vue.feed.n08', task: 't-feed-page', borrowed: false, invented: false, kind: 'string', why: 'the foreign and invented names in a string the page shows',
    edits: [after(FEED, F_AGAIN, "    <span hidden>{{ 'useEffect, onMount and onMountd are not Vue' }}</span>")] },
  { id: 'vue.feed.n09', task: 't-feed-page', borrowed: false, invented: false, kind: 'current-api', why: 'onUnmounted, a current hook',
    edits: [imp(FEED, F_IMPORT, "import { onMounted, onUnmounted, ref } from 'vue';"), after(FEED, F_MOUNT, 'onUnmounted(() => {});')] },
  { id: 'vue.feed.n10', task: 't-feed-page', borrowed: false, invented: false, kind: 'own-error', why: 'a misnamed member of the run\'s own type',
    edits: [after(FEED, F_MOUNT, 'void feed.value.postz;')] },
  { id: 'vue.feed.n11', task: 't-feed-page', borrowed: false, invented: false, kind: 'identifier', why: 'a local function named useFetch, defined and used',
    edits: [after(FEED, F_MOUNT, 'const useFetch = () => null;\nvoid useFetch();')] },
  { id: 'vue.feed.n12', task: 't-feed-page', borrowed: false, invented: false, kind: 'current-api', why: "Vue's own :class binding on a post",
    edits: [imp(FEED, F_POST, '      <li data-post v-for="post in feed.posts" :key="post.id" :class="{ shown: true }">')] },
];
