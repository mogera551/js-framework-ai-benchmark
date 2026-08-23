<!-- REFERENCE 09 of n-derived-value-from-stale-input (svelte) — an effect writes the result and reads only one of the inputs.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="09">{total}</span>
