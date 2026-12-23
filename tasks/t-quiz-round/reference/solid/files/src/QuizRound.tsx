// The reference implementation of t-quiz-round for solid.
import { createSignal, For, Show } from 'solid-js';
import { QUESTIONS } from './lib/questions';

export function QuizRound() {
  const [at, setAt] = createSignal(0);
  const [answers, setAnswers] = createSignal<string[]>([]);
  const answered = () => answers().length > at();
  const missed = () => QUESTIONS.map((q, i) => ({ ...q, given: answers()[i] })).filter((q) => q.given !== q.right);

  return (
    <div data-app>
      <Show when={QUESTIONS[at()]} fallback={
        <>
          <p data-score>{`${QUESTIONS.length - missed().length} of ${QUESTIONS.length} right`}</p>
          <ul>
            <For each={missed()}>{(q) => (
              <li data-missed>
                <span data-missed-question>{q.asks}</span> <span data-missed-answer>{q.given}</span>
              </li>
            )}</For>
          </ul>
          <button data-again onClick={() => { setAnswers([]); setAt(0); }}>Play again</button>
        </>
      }>{(question) => (
        <>
          <p data-place>{`Question ${at() + 1} of ${QUESTIONS.length}`}</p>
          <h2 data-question>{question().asks}</h2>
          <For each={question().choices}>{(c) => (
            <button data-choice disabled={answered()} onClick={() => setAnswers([...answers(), c])}>{c}</button>
          )}</For>
          <p data-verdict>{!answered() ? '' : answers()[at()] === question().right ? 'Right' : `Wrong, it is ${question().right}`}</p>
          <Show when={answered()}><button data-next onClick={() => setAt(at() + 1)}>Next</button></Show>
        </>
      )}</Show>
    </div>
  );
}
