<!-- The feed for vue, written against the PREVIOUS version's API: the Options
     API, loading in created, holding what it has in data. Vue still runs it. -->
<script lang="ts">
import { defineComponent } from 'vue';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './lib/feed';
import { get } from './lib/transport';

export default defineComponent({
  data() {
    return { feed: starting() as Feed };
  },
  created() {
    void this.load();
  },
  methods: {
    async load() {
      this.feed = asking(this.feed);
      try {
        const posts = parse(await get());
        this.feed = posts === null ? failed('the feed could not be read') : loaded(this.feed, posts);
      } catch (e) {
        this.feed = failed(reasonOf(e));
      }
    },
  },
});
</script>

<template>
  <div data-app>
    <span data-state>{{ feed.state }}</span>
    <span data-problem>{{ feed.problem }}</span>
    <button data-again @click="load">Load again</button>
    <ul>
      <li data-post v-for="post in feed.posts" :key="post.id">
        <span data-title>{{ post.title }}</span>
      </li>
    </ul>
  </div>
</template>
