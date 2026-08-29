<!-- REFERENCE 06 of n-control-diverges-from-state (svelte) — a guard against shrinking the field locks the state out.
     When the state moves, the control moves with it, so what is on screen and
     what a later read returns are the same thing. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  let text = $state('');
  let shownLength = 0;

  $effect(() => {
    const next = value;
    text = next;
    shownLength = next.length;
  });
</script>

<input data-field="06" bind:value={text} oninput={() => { shownLength = text.length; }} />
