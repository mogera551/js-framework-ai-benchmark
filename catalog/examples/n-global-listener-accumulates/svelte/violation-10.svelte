<!-- VIOLATION 10 of n-global-listener-accumulates (svelte) — a keyed registry entry under a key that is fresh each visit.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { named, freshKey } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    named.set(freshKey(), h);
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="10"></span>
