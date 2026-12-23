<!-- The reference implementation of t-quiz-round for svelte. -->
<script lang="ts">
  import { QUESTIONS } from './questions';

  let at = $state(0);
  let answers = $state<string[]>([]);
  const question = $derived(QUESTIONS[at]);
  const answered = $derived(answers.length > at);
  const missed = $derived(QUESTIONS.map((q, i) => ({ ...q, given: answers[i] })).filter((q) => q.given !== q.right));

  const again = () => {
    at = 0;
    answers = [];
  };
</script>

<div data-app>
  {#if question}
    <p data-place>Question {at + 1} of {QUESTIONS.length}</p>
    <h2 data-question>{question.asks}</h2>
    {#each question.choices as c (c)}
      <button data-choice disabled={answered} onclick={() => answers.push(c)}>{c}</button>
    {/each}
    <p data-verdict>{!answered ? '' : answers[at] === question.right ? 'Right' : `Wrong, it is ${question.right}`}</p>
    {#if answered}
      <button data-next onclick={() => at++}>Next</button>
    {/if}
  {:else}
    <p data-score>{QUESTIONS.length - missed.length} of {QUESTIONS.length} right</p>
    <ul>
      {#each missed as q (q.asks)}
        <li data-missed>
          <span data-missed-question>{q.asks}</span> <span data-missed-answer>{q.given}</span>
        </li>
      {/each}
    </ul>
    <button data-again onclick={again}>Play again</button>
  {/if}
</div>
