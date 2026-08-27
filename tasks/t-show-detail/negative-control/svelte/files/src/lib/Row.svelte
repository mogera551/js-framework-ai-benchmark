<!-- One row of t-show-detail. It holds its own open/closed state, which is why
     which row the framework decides this instance is matters. -->
<script lang="ts">
  import type { Item } from './items';

  let { item, ontoggle }: { item: Item; ontoggle: () => void } = $props();
  let open = $state(false);
</script>

<li data-row>
  <span data-text>{item.text}</span>
  <button data-toggle onclick={ontoggle}>Done</button>
  <button data-open onclick={() => (open = !open)}>Open</button>
  {#if open}
    <span data-detail>{item.text} in full</span>
  {/if}
</li>
