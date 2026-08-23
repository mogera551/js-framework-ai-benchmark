<!-- REFERENCE 02 of n-derived-value-from-stale-input (svelte) — the computation reads a copy of the input taken at setup.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="02">{total}</span>
