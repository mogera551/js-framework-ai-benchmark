<!-- REFERENCE 16 of n-control-diverges-from-state (svelte) — the restore that belongs on the cancel path runs on every sync.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
  let typed = value;
  let cancelled = false;

  $effect(() => {
    text = value;
    if (cancelled) text = typed;
  });

  const write = (e: Event) => {
    typed = (e.target as HTMLInputElement).value;
    text = typed;
  };

  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') cancelled = true; };
</script>

<input data-field="16" value={text} oninput={write} onkeydown={key} />
