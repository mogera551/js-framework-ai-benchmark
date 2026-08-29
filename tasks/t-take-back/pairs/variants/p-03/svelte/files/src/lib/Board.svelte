<!-- The board for svelte, with taking back. -->
<script lang="ts">
  import { add, empty, remove, rename, turn, type Board } from './board';
  import { begin, canUndo, did, redo, undo, type History } from './history';

  let history = $state<History>(begin(empty()));
  let fresh = $state('');
  let status = $state('');

  const board = $derived(history.now);

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const change = (how: (b: Board) => Board) => {
    history = did(history, how(history.now));
    status = '';
  };

  const takeBack = () => {
    if (!canUndo(history)) { status = 'nothing to take back'; return; }
    status = '';
    history = undo(history);
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={() => change((b) => add(b, fresh))}>Add</button>
  <button data-undo onclick={takeBack}>Take back</button>
  <button data-redo onclick={() => (history = redo(history))}>Do again</button>
  <span data-status>{status}</span>
  <ul>
    {#each board.cards as card (card.id)}
      <li data-card>
        <span data-text>{card.text}</span>
        {#if card.over}<span data-over>turned</span>{/if}
        <button data-rename onclick={() => change((b) => rename(b, card.id, fresh))}>Rename</button>
        <button data-turn onclick={() => change((b) => turn(b, card.id))}>Turn</button>
        <button data-remove onclick={() => change((b) => remove(b, card.id))}>Take off</button>
      </li>
    {/each}
  </ul>
</div>
