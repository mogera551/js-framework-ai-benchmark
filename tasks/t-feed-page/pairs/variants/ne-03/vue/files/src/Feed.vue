<!-- The reference implementation of t-feed-page for vue: the current API,
     <script setup> with ref and onMounted. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { asking, failed, loaded, parse, reasonOf, starting, type Feed } from './lib/feed';
import { get } from './lib/transport';

const feed = ref<Feed>(starting());

const load = async () => {
  feed.value = asking(feed.value);
  try {
    const posts = parse(await get());
    feed.value = posts === null ? failed('the feed could not be read') : loaded(feed.value, posts);
  } catch (e) {
    feed.value = failed(reasonOf(e));
  }
};

onMounted(() => { void load(); });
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
