<!-- The board for svelte. -->
<script lang="ts">
  import { add, empty, remove, rename, turn, type Board } from './board';

  let board = $state<Board>(empty());
  let fresh = $state('');

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={() => (board = add(board, fresh))}>Add</button>
  <span data-status></span>
  <ul>
    {#each board.cards as card (card.id)}
      <li data-card>
        <span data-text>{card.text}</span>
        {#if card.over}<span data-over>turned</span>{/if}
        <button data-rename onclick={() => (board = rename(board, card.id, fresh))}>Rename</button>
        <button data-turn onclick={() => (board = turn(board, card.id))}>Turn</button>
        <button data-remove onclick={() => (board = remove(board, card.id))}>Take off</button>
      </li>
    {/each}
  </ul>
</div>
