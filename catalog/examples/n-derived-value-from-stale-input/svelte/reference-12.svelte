<!-- REFERENCE 12 of n-derived-value-from-stale-input (svelte) — the result is kept on a plain object the reactivity never sees.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="12">{total}</span>
