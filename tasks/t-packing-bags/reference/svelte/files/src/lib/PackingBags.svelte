<!-- The reference implementation of t-packing-bags for svelte. -->
<script lang="ts">
  import BagCard from './BagCard.svelte';
  import { standing, ticked, withBag, withThing, type Bag } from './bags';

  let bags = $state.raw<Bag[]>([]);
  let name = $state('');

  const addBag = () => {
    const next = withBag(bags, name);
    if (next === null) return;
    bags = next;
    name = '';
  };
</script>

<div data-app>
  <input data-new-bag bind:value={name} />
  <button data-add-bag onclick={addBag}>Add bag</button>
  <p data-standing>{standing(bags)}</p>
  {#each bags as b (b.name)}
    <BagCard
      bag={b}
      add={(thing) => (bags = withThing(bags, b.name, thing))}
      tick={(id) => (bags = ticked(bags, b.name, id))}
      takeOff={() => (bags = bags.filter((x) => x.name !== b.name))}
    />
  {/each}
</div>
