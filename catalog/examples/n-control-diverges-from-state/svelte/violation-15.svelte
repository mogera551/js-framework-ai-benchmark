<!-- VIOLATION 15 of n-control-diverges-from-state (svelte) — the state reaches the control through a container built once at mount.
     The state moves to Grace and the control keeps showing what was typed, so a
     later read of the state does not match what the user sees. -->
<script lang="ts">
  let { value }: { value: string } = $props();

  // A plain object, made when the component ran. Nothing re-makes it when the
  // state moves, so the effect below has a source that cannot change.
  const box = { value };

  let text = $state(box.value);

  $effect(() => { text = box.value; });
</script>

<input data-field="15" bind:value={text} />
