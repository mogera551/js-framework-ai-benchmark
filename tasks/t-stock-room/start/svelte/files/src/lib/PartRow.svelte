<script lang="ts">
  import { put, remove, rename, type Part } from './api';

  type Props = { part: Part; held: boolean; change: (what: string, asking: Promise<unknown>) => void };
  let { part, held, change }: Props = $props();
  let name = $state('');

  const renamePart = () => {
    const typed = name.trim();
    if (typed === '') return;
    name = '';
    change(`rename ${part.name} to ${typed}`, rename(part.id, typed));
  };
</script>

<li data-part>
  <span data-name>{part.name}</span>
  <span data-count>{part.count}</span>
  <button data-more disabled={held} onclick={() => change(`one more of ${part.name}`, put(part.id, 1))}>One more</button>
  <button data-less disabled={held || part.count === 0} onclick={() => change(`one less of ${part.name}`, put(part.id, -1))}>One less</button>
  <input data-name-field bind:value={name} />
  <button data-rename disabled={held} onclick={renamePart}>Rename</button>
  <button data-remove disabled={held} onclick={() => change(`remove ${part.name}`, remove(part.id))}>Remove</button>
</li>
