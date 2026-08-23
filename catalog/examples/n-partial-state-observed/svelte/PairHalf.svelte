<!-- A child that finishes the pair when it sees the first half move. The
     parent's own change and the child's reply are two separate commits. -->
<script lang="ts">
  let { a, b, onSecond }: { a: number; b: number; onSecond: () => void } = $props();

  $effect(() => { if (a === 1 && b === 0) onSecond(); });
</script>

<span></span>
