<!-- REFERENCE 05 of n-control-diverges-from-state (svelte) — an edited-by-hand flag is raised and never lowered.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state(value);
  let edited = $state(false);

  $effect(() => {
    const next = value;
    edited = false;
    text = next;
  });
</script>

<input data-field="05" bind:value={text} oninput={() => { edited = true; }} />
