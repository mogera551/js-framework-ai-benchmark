<!-- VIOLATION 11 of n-global-listener-accumulates (svelte) — a delegated listener on the document body.
     Registered when the view appears and never removed, so showing the view twice
     answers one event twice. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const delegated = (e: Event) => {
      if ((e.target as HTMLElement).matches('[data-item]')) h();
    };
    document.body.addEventListener('click', delegated);
    // Nothing is returned, so nothing removes it.
  });
</script>

<span data-watcher="11"></span>
