<!-- NOT A DELIVERABLE. The negative control for t-live-stamp in svelte: THE READ
     IS DEFERRED FOR THE VALUE THE STAMP SHOWS AND NOT FOR WHAT IT WEARS. The text
     arrives correct; the class and the mark are still worked out while the first
     output is being made, and the difference is neither reconciled nor reported.
     That is n-prerender-runtime-mismatch exactly, in the form an implementation
     reaches AFTER it has understood the boundary — the answer applied in one of
     the three places it belongs.
     Nothing is added to silence anything. Svelte says nothing about a difference
     it does not reconcile, which is what makes this norm silent in it. -->
<script lang="ts">
  import { classFor, readEnv } from './env';

  const AHEAD = 'made ahead of time';

  let value = $state('pending');

  $effect(() => { value = readEnv(); });

  const worn = readEnv();
  const extra = worn === AHEAD ? { 'data-early': '' } : {};
</script>

<span data-stamp class={classFor(worn)} {...extra}>{value}</span>
