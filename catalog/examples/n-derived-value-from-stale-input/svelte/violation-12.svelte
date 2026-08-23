<!-- VIOLATION 12 of n-derived-value-from-stale-input (svelte) — the result is kept on a plain object the reactivity never sees.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const box = { total: price * quantity };
</script>

<span data-total="12">{box.total}</span>
