<!-- NOT A DELIVERABLE. The negative control for t-live-count in svelte: the
     effect that subscribes throws away the function subscribe handed back, so
     the subscription outlives the panel it was made for. That is
     n-subscription-outlives-view exactly. -->
<script lang="ts">
  import { pulse, subscribe } from './feed';

  let open = $state(false);
  let count = $state(0);

  $effect(() => {
    if (!open) return;
    subscribe(() => { count += 1; });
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
