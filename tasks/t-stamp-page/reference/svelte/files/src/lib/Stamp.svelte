<!-- The reference implementation of t-stamp-page for svelte.

     THE FIRST OUTPUT DOES NOT DEPEND ON WHERE IT IS MADE. It says 'pending' in
     both places — so the output made ahead of time and the output made live
     agree, and there is nothing to reconcile. The environment is read once the
     page is live, and the stamp then becomes what it says. -->
<script lang="ts">
  import { classFor, readEnv } from './env';

  const AHEAD = 'made ahead of time';

  let value = $state('pending');

  $effect(() => { value = readEnv(); });

  const extra = $derived(value === AHEAD ? { 'data-early': '' } : {});
</script>

<span data-stamp class={classFor(value)} {...extra}>{value}</span>
