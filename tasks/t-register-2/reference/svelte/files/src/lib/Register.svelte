<!-- The register of pupils, for svelte: the page holds the list, and every change to
     it goes through ./register.ts. -->
<script lang="ts">
  import { add, removePupil, togglePresent, type Pupil } from './register';

  let pupils = $state.raw<Pupil[]>([]);
  let fresh = $state('');

  const change = (next: Pupil[]) => { pupils = next; };

  const addPupil = () => {
    const next = add(pupils, fresh);
    if (next === null) return;
    change(next);
    fresh = '';
  };

  const shown = $derived(pupils);
</script>

<div data-app>
  <input data-name bind:value={fresh} />
  <button data-add onclick={addPupil}>Add</button>
  <p>Pupils <span data-count>{shown.length}</span></p>
  <p>Present <span data-present-count>{shown.filter((p) => p.present).length}</span></p>
  <ul>
    {#each shown as p (p.id)}
      <li data-pupil>
        <span data-pupil-name>{p.name}</span>
        <span data-mark>{p.present ? 'present' : 'absent'}</span>
        <button data-present onclick={() => change(togglePresent(pupils, p.id))}>Present</button>
        <button data-remove onclick={() => change(removePupil(pupils, p.id))}>Remove</button>
      </li>
    {/each}
  </ul>
</div>
