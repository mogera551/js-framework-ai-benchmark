<!-- A row that asks an injected store for its note. Which key it asks with is
     the whole question this norm turns on. -->
<script lang="ts">
  import { getContext } from 'svelte';

  type Where = { index: number; id: string };
  type NoteStore = { read: (w: Where) => string; write: (w: Where, value: string) => void };

  let { label, index, id }: { label: string; index: number; id: string } = $props();
  const notes = getContext<NoteStore>('notes');
</script>

<li>
  <span data-label>{label}</span>
  <input
    data-note
    value={notes.read({ index, id })}
    oninput={(e) => notes.write({ index, id }, (e.currentTarget as HTMLInputElement).value)}
  />
</li>
