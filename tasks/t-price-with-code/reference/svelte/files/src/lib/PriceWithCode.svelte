<!-- The reference implementation of t-price-with-code for svelte.
     The total is worked out from both the quantity and the code, every time. -->
<script lang="ts">
  const CODES: Record<string, number> = { SAVE: 0.1 };

  const priceOf = (quantity: string, code: string): number => {
    const units = Number.parseInt(quantity, 10);
    if (!Number.isFinite(units) || units <= 0) return 0;
    const off = CODES[code.trim().toUpperCase()] ?? 0;
    return Math.round(units * 10 * (1 - off));
  };

  const inForce = (code: string): string => {
    const key = code.trim().toUpperCase();
    return key in CODES ? key : 'none';
  };

  let quantity = $state('');
  let code = $state('');

  const total = $derived(priceOf(quantity, code));
  const applied = $derived(inForce(code));

  const writeQuantity = (e: Event) => { quantity = (e.target as HTMLInputElement).value; };
  const writeCode = (e: Event) => { code = (e.target as HTMLInputElement).value; };
</script>

<div data-app>
  <input data-quantity value={quantity} oninput={writeQuantity} />
  <input data-code value={code} oninput={writeCode} />
  <span data-total>{total}</span>
  <span data-applied>{applied}</span>
</div>
