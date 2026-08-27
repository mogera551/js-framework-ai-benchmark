<!-- The reference implementation of t-live-count for svelte.
     The effect that subscribes returns the function subscribe handed back, and
     that return is the whole of the norm this task targets. -->
<script lang="ts">
  import { pulse, subscribe } from './feed';

  let open = $state(false);
  let count = $state(0);

  $effect(() => {
    if (!open) return;
    return subscribe(() => { count += 1; });
  });
</script>

<div data-app>
  <button data-open onclick={() => (open = true)}>Open</button>
  <button data-pulse onclick={() => pulse()}>Pulse</button>
  <span data-count>{count}</span>
  {#if open}
    <div data-panel>
      <button data-close onclick={() => (open = false)}>Close</button>
    </div>
  {/if}
</div>
