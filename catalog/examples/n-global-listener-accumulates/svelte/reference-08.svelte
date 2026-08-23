<!-- REFERENCE 08 of n-global-listener-accumulates (svelte) — a helper that registers a listener and hands back no removal.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { listenForSignalTidily } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    return listenForSignalTidily(h);
  });
</script>

<span data-watcher="08"></span>
