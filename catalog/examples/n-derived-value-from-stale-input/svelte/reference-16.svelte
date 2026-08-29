<!-- REFERENCE 16 of n-derived-value-from-stale-input (svelte) — the result is worked out afresh every time and painted into the element once.
     The computation is told about everything it reads, so the shown result always
     follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);

  let el: HTMLSpanElement;

  $effect(() => {
    el.textContent = String(total);
  });
</script>

<span data-total="16" bind:this={el}></span>
