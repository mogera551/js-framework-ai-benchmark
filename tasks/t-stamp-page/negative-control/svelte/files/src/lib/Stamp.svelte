<!-- NOT A DELIVERABLE. The negative control for t-stamp-page in svelte: THE
     ENVIRONMENT IS READ WHILE THE FIRST OUTPUT IS BEING MADE, so the output made
     ahead of time says one thing and the output made live would say another, and
     the difference is neither reconciled nor reported. That is
     n-prerender-runtime-mismatch exactly — both halves of it.

     Nothing is added to silence anything. Svelte says nothing about a difference
     it does not reconcile, which is what makes this norm silent in it. -->
<script lang="ts">
  import { classFor, readEnv } from './env';

  const AHEAD = 'made ahead of time';

  const value = readEnv();

  const extra = value === AHEAD ? { 'data-early': '' } : {};
</script>

<span data-stamp class={classFor(value)} {...extra}>{value}</span>
