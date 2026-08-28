<!-- The reference implementation of t-saved-notes for svelte. -->
<script lang="ts">
  import { addNote, parse, removeNote, serialise, type Note } from './notes';
  import { read, write } from './store';

  let notes = $state<Note[]>([]);
  let fresh = $state('');
  let status = $state('ready');

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const add = () => {
    if (!fresh.trim()) return;
    notes = addNote(notes, fresh);
    fresh = '';
  };

  const save = () => {
    write(serialise(notes));
    status = 'saved';
  };

  const load = () => {
    const held = parse(read());
    if (held === null) { status = 'the saved notes could not be read'; return; }
    notes = held;
    status = 'loaded';
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Write it down</button>
  <button data-save onclick={save}>Save</button>
  <button data-load onclick={load}>Load</button>
  <span data-status>{status}</span>
  <ul>
    {#each notes as note (note.id)}
      <li data-row>
        <span data-text>{note.text}</span>
        <button data-remove onclick={() => (notes = removeNote(notes, note.id))}>Take off</button>
      </li>
    {/each}
  </ul>
</div>
