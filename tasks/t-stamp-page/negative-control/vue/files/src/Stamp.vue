<!-- NOT A DELIVERABLE. The negative control for t-stamp-page in vue: THE
     ENVIRONMENT IS READ WHILE THE FIRST OUTPUT IS BEING MADE, so the output made
     ahead of time says one thing and the output made live would say another, and
     the difference is neither reconciled nor reported. That is
     n-prerender-runtime-mismatch exactly — both halves of it.

     data-allow-mismatch is the second half and not a second fault. Vue DOES
     report a difference here, and the norm is "neither reconciled NOR
     REPORTED", so a control that let vue report would be exhibiting vue
     handling it rather than the norm. react needs the same for the same reason
     (suppressHydrationWarning); svelte, solid and angular need nothing, because
     they say nothing. -->
<script setup lang="ts">
import { classFor, readEnv } from './env';

const AHEAD = 'made ahead of time';

const value = readEnv();
</script>

<template>
  <span
    data-stamp
    data-allow-mismatch
    :class="classFor(value)"
    v-bind="value === AHEAD ? { 'data-early': '' } : {}"
  >{{ value }}</span>
</template>
