<!-- REFERENCE 06 of n-global-listener-accumulates (svelte) — an effect root that keeps watching a shared value.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { pulse } from './_world.svelte';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();
  let stopRoot: (() => void) | null = null;

  stopRoot = $effect.root(() => {
    $effect(() => { if (pulse.count > 0) h(); });
  });

  $effect(() => () => { stopRoot?.(); });
</script>

<span data-watcher="06"></span>
