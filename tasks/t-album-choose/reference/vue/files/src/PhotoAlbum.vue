<!-- An album's photos on one page, several of which can be chosen and deleted together. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { PHOTOS, type Photo } from './lib/photos';

const photos = ref(PHOTOS);
const likedOnly = ref(false);
const chosen = ref<number[]>([]);
const asking = ref(false);
const shown = computed(() => photos.value.filter((p) => p.liked || !likedOnly.value));

const many = (n: number) => (n === 1 ? '1 photo' : `${n} photos`);

// Every change that can take a photo out of view: one that is not shown is not chosen.
const show = (all: readonly Photo[], only: boolean) => {
  photos.value = all;
  likedOnly.value = only;
  chosen.value = chosen.value.filter((id) => shown.value.some((p) => p.id === id));
};

const like = (id: number) => show(photos.value.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)), likedOnly.value);

const answer = (yes: boolean) => {
  if (yes) show(photos.value.filter((p) => !chosen.value.includes(p.id)), likedOnly.value);
  asking.value = false;
};
</script>

<template>
  <div data-app>
    <button data-liked-only @click="show(photos, !likedOnly)">Liked only</button>
    <p data-count>{{ many(shown.length) }}</p>
    <button data-choose-all @click="chosen = shown.map((p) => p.id)">Choose all</button>
    <p data-chosen>{{ chosen.length }} chosen</p>
    <button data-delete-chosen @click="asking = chosen.length > 0">Delete chosen</button>
    <div v-if="asking">
      <p data-question>Delete {{ many(chosen.length) }}?</p>
      <button data-yes @click="answer(true)">Yes</button>
      <button data-no @click="answer(false)">No</button>
    </div>
    <ul>
      <li v-for="p in shown" :key="p.id" data-photo>
        <input type="checkbox" data-choose :value="p.id" v-model="chosen" />
        <span data-title>{{ p.title }}</span> <span data-liked>{{ p.liked ? 'liked' : '' }}</span>
        <button data-like @click="like(p.id)">Like</button>
        <button data-delete @click="show(photos.filter((x) => x.id !== p.id), likedOnly)">Delete</button>
      </li>
    </ul>
  </div>
</template>
