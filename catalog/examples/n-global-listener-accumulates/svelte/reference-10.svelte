<!-- REFERENCE 10 of n-global-listener-accumulates (svelte) — a keyed registry entry under a key that is fresh each visit.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { named, freshKey } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();
  const key = freshKey();

  $effect(() => {
    named.set(key, h);
    return () => { named.delete(key); };
  });
</script>

<span data-watcher="10"></span>
