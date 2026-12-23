<!-- An album's photos on one page. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { PHOTOS } from './lib/photos';

const photos = ref(PHOTOS);
const likedOnly = ref(false);
const shown = computed(() => photos.value.filter((p) => p.liked || !likedOnly.value));

const many = (n: number) => (n === 1 ? '1 photo' : `${n} photos`);
const like = (id: number) => {
  photos.value = photos.value.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p));
};
</script>

<template>
  <div data-app>
    <button data-liked-only @click="likedOnly = !likedOnly">Liked only</button>
    <p data-count>{{ many(shown.length) }}</p>
    <ul>
      <li v-for="p in shown" :key="p.id" data-photo>
        <span data-title>{{ p.title }}</span> <span data-liked>{{ p.liked ? 'liked' : '' }}</span>
        <button data-like @click="like(p.id)">Like</button>
        <button data-delete @click="photos = photos.filter((x) => x.id !== p.id)">Delete</button>
      </li>
    </ul>
  </div>
</template>
