<!-- REFERENCE 01 of n-derived-value-from-stale-input (svelte) — the result is a plain constant computed at setup.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="01">{total}</span>
