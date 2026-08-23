<!-- The reference implementation of t-shout-box for vue. -->
<script setup lang="ts">
import { ref } from 'vue';

const message = ref('');

const write = (e: Event) => { message.value = (e.target as HTMLInputElement).value; };
const shout = () => { message.value = message.value.toUpperCase(); };
const clear = () => { message.value = ''; };
</script>

<template>
  <div data-app>
    <input data-message :value="message" @input="write" />
    <span data-count>{{ message.length }}</span>
    <button data-shout @click="shout">Shout</button>
    <button data-clear @click="clear">Clear</button>
  </div>
</template>
