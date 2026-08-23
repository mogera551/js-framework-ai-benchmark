<!-- VIOLATION 09 of n-global-listener-accumulates (svelte) — an entry pushed onto a registry outside the view.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  import { plugins } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    plugins.push(h);
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="09"></span>
