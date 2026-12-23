<!-- The reference implementation of t-parcel-lookup for svelte. -->
<script lang="ts">
  import { track, type Parcel } from './api';

  type LookUp = { code: string; standing: '' | 'looking' | 'found' | 'no parcel with this code' | 'could not ask'; parcel?: Parcel };

  let code = $state('');
  let at = $state<LookUp>({ code: '', standing: '' });
  let found = $state<string[]>([]);
  let latest = 0;

  const lookUp = async (typed: string) => {
    const asked = typed.trim();
    if (asked === '') return;
    const mine = ++latest;
    at = { code: asked, standing: 'looking' };
    try {
      const parcel = await track(asked);
      if (mine !== latest) return;
      if (parcel === null) {
        at = { code: asked, standing: 'no parcel with this code' };
        return;
      }
      at = { code: asked, standing: 'found', parcel };
      found = [parcel.code, ...found.filter((c) => c !== parcel.code)];
    } catch {
      if (mine === latest) at = { code: asked, standing: 'could not ask' };
    }
  };
</script>

<div data-app>
  <input data-code bind:value={code} />
  <button data-look-up onclick={() => lookUp(code)}>Look up</button>
  <p data-standing>{at.standing}</p>
  {#if at.standing === 'could not ask'}
    <button data-try-again onclick={() => lookUp(at.code)}>Try again</button>
  {/if}
  {#if at.parcel}
    <section data-parcel>
      <h2 data-parcel-code>{at.parcel.code}</h2>
      <p data-parcel-status>{at.parcel.status}</p>
      <p data-parcel-place>{at.parcel.place}</p>
    </section>
  {/if}
  {#each found as c (c)}
    <button data-found onclick={() => lookUp(c)}>{c}</button>
  {/each}
</div>
