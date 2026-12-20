<!-- The register of pupils, for svelte: the page holds the list, and every change to
     it goes through ./register.ts. -->
<script lang="ts">
  import { add, parse, removePupil, serialise, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './register';
  import { read, write } from './store';

  let pupils = $state.raw<Pupil[]>([]);
  let fresh = $state('');
  let filter = $state<Filter>('All');
  let status = $state('');

  const change = (next: Pupil[]) => { pupils = next; };

  const addPupil = () => {
    const next = add(pupils, fresh);
    if (next === null) return;
    change(next);
    fresh = '';
  };

  const save = () => { write(serialise(pupils)); status = 'saved'; };
  const load = () => {
    const held = parse(read());
    if (held === null) { status = 'the register could not be read'; return; }
    change(held);
    status = 'loaded';
  };

  const shown = $derived(shownBy(pupils, filter));
</script>

<div data-app>
  <input data-name bind:value={fresh} />
  <button data-add onclick={addPupil}>Add</button>
  <button data-show-all onclick={() => (filter = 'All')}>All</button>
  <button data-show-red onclick={() => (filter = 'Red')}>Red</button>
  <button data-show-blue onclick={() => (filter = 'Blue')}>Blue</button>
  <button data-save onclick={save}>Save</button>
  <button data-load onclick={load}>Load</button>
  <p data-status>{status}</p>
  <p>Pupils <span data-count>{shown.length}</span></p>
  <p>Present <span data-present-count>{shown.filter((p) => p.present).length}</span></p>
  <ul>
    {#each shown as p (p.id)}
      <li data-pupil>
        <span data-pupil-name>{p.name}</span>
        <span data-mark>{p.present ? 'present' : 'absent'}</span>
        <button data-present onclick={() => change(togglePresent(pupils, p.id))}>Present</button>
        <span data-group>{p.group}</span>
        <button data-switch onclick={() => change(switchGroup(pupils, p.id))}>Switch</button>
        <button data-remove onclick={() => change(removePupil(pupils, p.id))}>Remove</button>
      </li>
    {/each}
  </ul>
</div>
