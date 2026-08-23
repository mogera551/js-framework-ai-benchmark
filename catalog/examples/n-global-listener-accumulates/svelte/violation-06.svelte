<!-- VIOLATION 06 of n-global-listener-accumulates (svelte) — an effect root that keeps watching a shared value.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { pulse } from './_world.svelte';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();
  let stopRoot: (() => void) | null = null;

  $effect.root(() => {
    $effect(() => { if (pulse.count > 0) h(); });
  });

  // Nothing stops it.
</script>

<span data-watcher="06"></span>
