<!-- One row, which owns whether it is being watched and the subscription that
     goes with it. The effect returns the undo function, and that return is the
     whole of the norm this task targets. -->
<script lang="ts">
  import { subscribe } from './feed';

  let { id, label, onAnswer }: { id: string; label: string; onAnswer: () => void } = $props();

  let watching = $state(false);

  $effect(() => {
    if (!watching) return;
    return subscribe(() => onAnswer());
  });
</script>

<li data-row data-row-id={id} data-watching={watching ? 'yes' : 'no'}>
  <span data-label>{label}</span>
  <button data-watch data-watch-id={id} onclick={() => (watching = !watching)}>
    {watching ? 'Unwatch' : 'Watch'}
  </button>
</li>
