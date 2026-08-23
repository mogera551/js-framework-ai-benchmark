<!-- How many times does beforeUpdate run across three separate updates?
     Stepped with tick() rather than a clock: a reading that depends on how long
     the test host took is not a reading of the framework. -->
<script>
  import { beforeUpdate, onMount, tick } from 'svelte';
  let n = 0;
  let befores = 0;
  let out = '';
  beforeUpdate(() => { befores += 1; });
  onMount(async () => {
    n = 1; await tick();
    n = 2; await tick();
    n = 3; await tick();
    out = befores + ' for ' + n;
  });
</script>
<span data-out>{out}</span><i>{n}</i>
