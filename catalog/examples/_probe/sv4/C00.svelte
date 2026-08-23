<!-- The canary. Not a candidate: this exists so a reading that says "the two
     versions agree about everything" has to first show it can tell them apart.
     If the alias in _svelte4/vitest.config.ts ever stops biting, both sides
     load the same Svelte and every candidate agrees for a reason that has
     nothing to do with the frameworks. That has happened four times in this
     audit under other names, so it is checked rather than trusted.

     It asks the runtime THIS COMPONENT loaded, not the one the test file
     loaded, which is the thing that could differ. mount() arrived in 5 and
     Svelte 4 has no VERSION on this entry point, so the pair of them names the
     major either way round. -->
<script>
  import * as S from 'svelte';
  const major = typeof S.mount === 'function' ? '5' : '4';
</script>
<span data-out>{major}.x {S.VERSION ?? '(no VERSION on this entry)'}</span>
