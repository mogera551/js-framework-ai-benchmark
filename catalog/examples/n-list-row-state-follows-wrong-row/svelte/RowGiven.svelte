<!-- A row whose note is handed to it. Used by the variants whose mistake is
     where the parent keeps the notes. -->
<script lang="ts">
  let { label, note, onNote }: {
    label: string;
    note: string;
    onNote: (value: string) => void;
  } = $props();
</script>

<li>
  <span data-label>{label}</span>
  <input
    data-note
    value={note}
    oninput={(e) => onNote((e.currentTarget as HTMLInputElement).value)}
  />
</li>
