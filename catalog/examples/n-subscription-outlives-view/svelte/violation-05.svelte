<!-- VIOLATION 05 of n-subscription-outlives-view (svelte) — a mutation observer on a node outside the view.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  import { watched } from './_world';

  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    const observer = new MutationObserver(() => work());
    observer.observe(watched, { attributes: true });
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="05"></span>
