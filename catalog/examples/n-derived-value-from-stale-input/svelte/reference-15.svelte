<!-- REFERENCE 15 of n-derived-value-from-stale-input (svelte) — the number shown is the one the update before this one worked out.
     The computation is told about everything it reads, so the shown result always
     follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);

  let shown = $state(price * quantity);
  let previous = price * quantity;

  $effect(() => {
    const t = total;
    shown = t;
    previous = t;
  });
</script>

<span data-total="15">{shown}</span>
