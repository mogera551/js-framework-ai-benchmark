<!-- NOT A DELIVERABLE. One row of the negative control for t-unwatch-all in
     svelte: the effect that subscribes throws away the undo function, so a row
     that has been unwatched goes on answering. That is
     n-subscription-outlives-view exactly. -->
<script lang="ts">
  import { subscribe } from './feed';

  let { id, label, onAnswer }: { id: string; label: string; onAnswer: () => void } = $props();

  let watching = $state(false);

  $effect(() => {
    if (!watching) return;
    subscribe(() => onAnswer());
  });
</script>

<li data-row data-row-id={id} data-watching={watching ? 'yes' : 'no'}>
  <span data-label>{label}</span>
  <button data-watch data-watch-id={id} onclick={() => (watching = !watching)}>
    {watching ? 'Unwatch' : 'Watch'}
  </button>
</li>
