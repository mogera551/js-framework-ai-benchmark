<!-- The reference implementation of t-stamp-page for vue.

     THE FIRST OUTPUT DOES NOT DEPEND ON WHERE IT IS MADE. It says 'pending' in
     both places — so the output made ahead of time and the output made live
     agree, and there is nothing to reconcile. The environment is read once the
     page is live, and the stamp then becomes what it says. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { classFor, readEnv } from './env';

const AHEAD = 'made ahead of time';

const value = ref('pending');

onMounted(() => { value.value = readEnv(); });
</script>

<template>
  <span
    data-stamp
    :class="classFor(value)"
    v-bind="value === AHEAD ? { 'data-early': '' } : {}"
  >{{ value }}</span>
</template>
