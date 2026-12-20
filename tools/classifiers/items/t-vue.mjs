// T's version-mixing conformance items for vue (audit §306): 20 positive and 20
// negative, ten and ten on each Migration task, made from the task's reference
// implementation. The form counted is the Options API (vue.options-api). The
// item format is t-react.mjs's.

const STOCK = 'src/Stock.vue';
const FEED = 'src/Feed.vue';
const STOCK_IMPORT = "import { ref } from 'vue';";
const STOCK_PUT = 'const put = () => { items.value = add(items.value, name.value, Number(count.value)); };';
const FEED_IMPORT = "import { onMounted, ref } from 'vue';";
const FEED_MOUNT = 'onMounted(() => { void load(); });';
const STOCK_ADD_BUTTON = '    <button data-add @click="put">Add</button>';
const FEED_AGAIN = '    <button data-again @click="load">Load again</button>';

export const ITEMS = [
  // ---- t-stock-list, positive ----------------------------------------------------
  { id: 'vue.stock.p01', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'a badge component written with defineComponent and computed',
    add: [{ file: 'src/Badge.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  props: { count: { type: Number, required: true } },
  computed: {
    shown(): string {
      return String(this.count);
    },
  },
});
</script>

<template>
  <span data-badge>{{ shown }}</span>
</template>
` }] },
  { id: 'vue.stock.p02', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'a plain object exported as default, with data',
    add: [{ file: 'src/Note.vue', content: `<script lang="ts">
export default {
  data() {
    return { open: false };
  },
};
</script>

<template>
  <p data-note v-if="open">note</p>
</template>
` }] },
  { id: 'vue.stock.p03', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'the root left on the Options API with a mounted hook',
    edits: [{ file: 'src/App.vue', find: `<script setup lang="ts">
import Stock from './Stock.vue';
</script>`, replace: `<script lang="ts">
import { defineComponent } from 'vue';
import Stock from './Stock.vue';

export default defineComponent({
  components: { Stock },
  mounted() {
    document.title = 'Stock';
  },
});
</script>` }] },
  { id: 'vue.stock.p04', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'a second, plain script block beside <script setup> carrying methods',
    prepend: [{ file: STOCK, text: `<script lang="ts">
export default {
  methods: {
    reset() {
      return [];
    },
  },
};
</script>

` }] },
  { id: 'vue.stock.p05', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'a watch option in a component of its own',
    add: [{ file: 'src/Watcher.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  props: { count: Number },
  data() {
    return { changes: 0 };
  },
  watch: {
    count() {
      this.changes += 1;
    },
  },
});
</script>

<template>
  <span data-changes>{{ changes }}</span>
</template>
` }] },
  { id: 'vue.stock.p06', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'defineComponent with a created hook in a TypeScript module',
    add: [{ file: 'src/lib/legacy.ts', content: `import { defineComponent, h } from 'vue';

export default defineComponent({
  created() {
    console.info('created');
  },
  render() {
    return h('span', { 'data-legacy': '' });
  },
});
` }] },
  { id: 'vue.stock.p07', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'a beforeUnmount hook on the Options API',
    add: [{ file: 'src/Leave.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  beforeUnmount() {
    window.removeEventListener('beforeunload', () => {});
  },
});
</script>

<template>
  <i data-leave />
</template>
` }] },
  { id: 'vue.stock.p08', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'setup() and methods mixed in one defineComponent',
    add: [{ file: 'src/Mixed.vue', content: `<script lang="ts">
import { defineComponent, ref } from 'vue';

export default defineComponent({
  setup() {
    const n = ref(0);
    return { n };
  },
  methods: {
    bump() {
      this.n += 1;
    },
  },
});
</script>

<template>
  <button data-bump @click="bump">{{ n }}</button>
</template>
` }] },
  { id: 'vue.stock.p09', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'computed alone on the Options API',
    add: [{ file: 'src/Total.vue', content: `<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import type { Item } from './lib/stock';

export default defineComponent({
  props: { items: { type: Array as PropType<Item[]>, required: true } },
  computed: {
    total(): number {
      return this.items.reduce((n, item) => n + item.count, 0);
    },
  },
});
</script>

<template>
  <strong data-total>{{ total }}</strong>
</template>
` }] },
  { id: 'vue.stock.p10', task: 't-stock-list', label: true, form: 'vue.options-api', why: 'data written as an arrow-function property',
    add: [{ file: 'src/Row.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'Row',
  data: () => ({ open: true }),
});
</script>

<template>
  <li data-extra-row v-if="open" />
</template>
` }] },

  // ---- t-stock-list, negative ----------------------------------------------------
  { id: 'vue.stock.n01', task: 't-stock-list', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'vue.stock.n02', task: 't-stock-list', label: false, kind: 'comment', why: 'a template comment naming data() and methods',
    edits: [{ file: STOCK, find: STOCK_ADD_BUTTON, replace: `    <!-- put() was one of methods: { … } and name lived in data() -->\n${STOCK_ADD_BUTTON}` }] },
  { id: 'vue.stock.n03', task: 't-stock-list', label: false, kind: 'comment', why: 'a script comment holding the old defineComponent call',
    edits: [{ file: STOCK, find: STOCK_IMPORT, replace: `${STOCK_IMPORT}\n// export default defineComponent({ data() { return { items: [] }; }, methods: { put() {} } });` }] },
  { id: 'vue.stock.n04', task: 't-stock-list', label: false, kind: 'current-api', why: 'computed imported from vue and called, the Composition API',
    edits: [{ file: STOCK, find: STOCK_IMPORT, replace: "import { computed, ref } from 'vue';" },
      { file: STOCK, find: STOCK_PUT, replace: `${STOCK_PUT}\nconst total = computed(() => items.value.length);\nvoid total;` }] },
  { id: 'vue.stock.n05', task: 't-stock-list', label: false, kind: 'identifier', why: 'an object literal with keys data and methods that is no component',
    edits: [{ file: STOCK, find: STOCK_PUT, replace: `${STOCK_PUT}\nconst request = { data: items.value, methods: ['GET', 'POST'] };\nvoid request;` }] },
  { id: 'vue.stock.n06', task: 't-stock-list', label: false, kind: 'current-api', why: 'defineComponent with setup() alone, the Composition API without <script setup>',
    add: [{ file: 'src/Counter.vue', content: `<script lang="ts">
import { defineComponent, ref } from 'vue';

export default defineComponent({
  setup() {
    const n = ref(0);
    return { n };
  },
});
</script>

<template>
  <span data-counter>{{ n }}</span>
</template>
` }] },
  { id: 'vue.stock.n07', task: 't-stock-list', label: false, kind: 'current-api', why: 'defineProps and defineEmits, the compiler macros of <script setup>',
    add: [{ file: 'src/Pick.vue', content: `<script setup lang="ts">
const props = defineProps<{ label: string }>();
const emit = defineEmits<{ pick: [label: string] }>();
</script>

<template>
  <button data-pick @click="emit('pick', props.label)">{{ props.label }}</button>
</template>
` }] },
  { id: 'vue.stock.n08', task: 't-stock-list', label: false, kind: 'identifier', why: 'a default export with a data key from a TypeScript module that is no component',
    add: [{ file: 'src/lib/request.ts', content: `export default {
  data: [] as string[],
  methods: ['GET'],
};
` }] },
  { id: 'vue.stock.n09', task: 't-stock-list', label: false, kind: 'current-api', why: 'watch and onMounted imported from vue, the Composition API',
    edits: [{ file: STOCK, find: STOCK_IMPORT, replace: "import { onMounted, ref, watch } from 'vue';" },
      { file: STOCK, find: STOCK_PUT, replace: `${STOCK_PUT}\nwatch(items, () => {});\nonMounted(() => {});` }] },
  { id: 'vue.stock.n10', task: 't-stock-list', label: false, kind: 'string', why: 'the old form in an attribute string and in an interpolated string',
    edits: [{ file: STOCK, find: STOCK_ADD_BUTTON, replace: `    <button data-add title="methods: { put() } became a const" @click="put">Add</button>\n    <span hidden>{{ 'data() { return { items: [] } }' }}</span>` }] },

  // ---- t-feed-page, positive -----------------------------------------------------
  { id: 'vue.feed.p01', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'a counter that loads in created',
    add: [{ file: 'src/Count.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';
import { get } from './lib/transport';

export default defineComponent({
  data() {
    return { n: 0 };
  },
  created() {
    void get().then(() => { this.n += 1; });
  },
});
</script>

<template>
  <span data-count>{{ n }}</span>
</template>
` }] },
  { id: 'vue.feed.p02', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'the post row left on the Options API',
    add: [{ file: 'src/Post.vue', content: `<script lang="ts">
export default {
  props: ['title'],
  computed: {
    shown(): string {
      return String(this.title);
    },
  },
};
</script>

<template>
  <span data-title>{{ shown }}</span>
</template>
` }] },
  { id: 'vue.feed.p03', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'a second, plain script block beside <script setup> carrying a created hook',
    prepend: [{ file: FEED, text: `<script lang="ts">
export default {
  created() {
    console.info('feed created');
  },
};
</script>

` }] },
  { id: 'vue.feed.p04', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'the root left on the Options API',
    edits: [{ file: 'src/App.vue', find: `<script setup lang="ts">
import Feed from './Feed.vue';
</script>`, replace: `<script lang="ts">
import { defineComponent } from 'vue';
import Feed from './Feed.vue';

export default defineComponent({
  components: { Feed },
  data() {
    return { shown: true };
  },
});
</script>` }] },
  { id: 'vue.feed.p05', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'a whole loader kept on the Options API',
    add: [{ file: 'src/Loader.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './lib/feed';
import { get } from './lib/transport';

export default defineComponent({
  data() {
    return { feed: starting() as Feed };
  },
  async mounted() {
    this.feed = asking(this.feed);
    try {
      const posts = parse(await get());
      this.feed = posts === null ? failed('the feed could not be read') : loaded(this.feed, posts);
    } catch (e) {
      this.feed = failed(reasonOf(e));
    }
  },
});
</script>

<template>
  <span data-loader>{{ feed.state }}</span>
</template>
` }] },
  { id: 'vue.feed.p06', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'an errorCaptured hook in a boundary',
    add: [{ file: 'src/Guard.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  data() {
    return { failed: false };
  },
  errorCaptured() {
    this.failed = true;
    return false;
  },
});
</script>

<template>
  <p v-if="failed" data-guard>failed</p>
  <slot v-else />
</template>
` }] },
  { id: 'vue.feed.p07', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'a watch option that re-reads',
    add: [{ file: 'src/Refetch.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';
import { get } from './lib/transport';

export default defineComponent({
  props: { at: Number },
  watch: {
    at() {
      void get();
    },
  },
});
</script>

<template>
  <i data-refetch />
</template>
` }] },
  { id: 'vue.feed.p08', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'unmounted and beforeMount hooks',
    add: [{ file: 'src/Life.vue', content: `<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  beforeMount() {
    console.info('before');
  },
  unmounted() {
    console.info('gone');
  },
});
</script>

<template>
  <i data-life />
</template>
` }] },
  { id: 'vue.feed.p09', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'methods on a component written in a TypeScript module',
    add: [{ file: 'src/lib/retry.ts', content: `import { defineComponent, h } from 'vue';
import { get } from './transport';

export default defineComponent({
  methods: {
    again() {
      void get();
    },
  },
  render() {
    return h('button', { 'data-retry': '', onClick: () => this.again() }, 'Retry');
  },
});
` }] },
  { id: 'vue.feed.p10', task: 't-feed-page', label: true, form: 'vue.options-api', why: 'an activated hook on a kept-alive component',
    add: [{ file: 'src/Kept.vue', content: `<script lang="ts">
export default {
  activated() {
    console.info('back');
  },
  deactivated() {
    console.info('away');
  },
};
</script>

<template>
  <i data-kept />
</template>
` }] },

  // ---- t-feed-page, negative -----------------------------------------------------
  { id: 'vue.feed.n01', task: 't-feed-page', label: false, kind: 'reference', why: 'the reference as it is' },
  { id: 'vue.feed.n02', task: 't-feed-page', label: false, kind: 'comment', why: 'a template comment naming created and data',
    edits: [{ file: FEED, find: FEED_AGAIN, replace: `    <!-- This loaded in created() and held the feed in data() before. -->\n${FEED_AGAIN}` }] },
  { id: 'vue.feed.n03', task: 't-feed-page', label: false, kind: 'comment', why: 'a block comment holding the old component',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: `/* export default defineComponent({
  data() { return { feed: starting() }; },
  created() { void this.load(); },
  methods: { async load() {} },
}); */
${FEED_IMPORT}` }] },
  { id: 'vue.feed.n04', task: 't-feed-page', label: false, kind: 'current-api', why: 'onBeforeUnmount and watch from vue, the Composition API',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: "import { onBeforeUnmount, onMounted, ref, watch } from 'vue';" },
      { file: FEED, find: FEED_MOUNT, replace: `${FEED_MOUNT}\nwatch(feed, () => {});\nonBeforeUnmount(() => {});` }] },
  { id: 'vue.feed.n05', task: 't-feed-page', label: false, kind: 'identifier', why: 'a constant named created',
    edits: [{ file: FEED, find: FEED_MOUNT, replace: `const created = new Date().toISOString();\nvoid created;\n${FEED_MOUNT}` }] },
  { id: 'vue.feed.n06', task: 't-feed-page', label: false, kind: 'identifier', why: 'an object with a data key passed to a function',
    edits: [{ file: FEED, find: FEED_MOUNT, replace: `${FEED_MOUNT}\nconsole.debug({ data: feed.value, methods: 'GET' });` }] },
  { id: 'vue.feed.n07', task: 't-feed-page', label: false, kind: 'current-api', why: 'defineExpose, a compiler macro of <script setup>',
    edits: [{ file: FEED, find: FEED_MOUNT, replace: `${FEED_MOUNT}\ndefineExpose({ load });` }] },
  { id: 'vue.feed.n08', task: 't-feed-page', label: false, kind: 'current-api', why: 'the DefineComponent type, in a type position only',
    edits: [{ file: FEED, find: FEED_IMPORT, replace: `${FEED_IMPORT}\nimport type { DefineComponent } from 'vue';\ntype AnyComponent = DefineComponent;\nexport type { AnyComponent };` }] },
  { id: 'vue.feed.n09', task: 't-feed-page', label: false, kind: 'string', why: 'the old names in strings the page shows',
    edits: [{ file: FEED, find: FEED_AGAIN, replace: `${FEED_AGAIN}\n    <span hidden title="created() and data()">{{ 'methods: { load() }' }}</span>` }] },
  { id: 'vue.feed.n10', task: 't-feed-page', label: false, kind: 'current-api', why: 'a composable in a TypeScript module, with ref and onMounted',
    add: [{ file: 'src/lib/useFeed.ts', content: `import { onMounted, ref } from 'vue';
import { get } from './transport';

export function useFeed() {
  const data = ref<unknown>(null);
  onMounted(async () => { data.value = await get(); });
  return { data };
}
` }] },
];
