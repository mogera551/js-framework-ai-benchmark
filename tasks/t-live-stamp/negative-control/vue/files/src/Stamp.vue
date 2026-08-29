<!-- NOT A DELIVERABLE. The negative control for t-live-stamp in vue: THE READ
     IS DEFERRED FOR THE VALUE THE STAMP SHOWS AND NOT FOR WHAT IT WEARS. The text
     arrives correct; the class and the mark are still worked out while the first
     output is being made, and the difference is neither reconciled nor reported.
     That is n-prerender-runtime-mismatch exactly, in the form an implementation
     reaches AFTER it has understood the boundary — the answer applied in one of
     the three places it belongs.
     data-allow-mismatch is the norm s second half and not a second fault. Vue
     reports a difference here, and the norm is "neither reconciled NOR REPORTED". -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { classFor, readEnv } from './env';

const AHEAD = 'made ahead of time';

const value = ref('pending');

onMounted(() => { value.value = readEnv(); });

const worn = readEnv();
</script>

<template>
  <span
    data-stamp
    data-allow-mismatch
    :class="classFor(worn)"
    v-bind="worn === AHEAD ? { 'data-early': '' } : {}"
  >{{ value }}</span>
</template>
