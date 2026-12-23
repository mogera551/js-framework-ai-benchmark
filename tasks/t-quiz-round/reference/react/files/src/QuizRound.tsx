// The reference implementation of t-quiz-round for react.
import { useState } from 'react';
import { QUESTIONS } from './lib/questions';

export function QuizRound() {
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const answered = answers.length > at;

  if (at === QUESTIONS.length) {
    const missed = QUESTIONS.map((q, i) => ({ ...q, given: answers[i] })).filter((q) => q.given !== q.right);
    return (
      <div data-app>
        <p data-score>{`${QUESTIONS.length - missed.length} of ${QUESTIONS.length} right`}</p>
        <ul>
          {missed.map((q) => (
            <li key={q.asks} data-missed>
              <span data-missed-question>{q.asks}</span> <span data-missed-answer>{q.given}</span>
            </li>
          ))}
        </ul>
        <button data-again onClick={() => { setAt(0); setAnswers([]); }}>Play again</button>
      </div>
    );
  }

  const question = QUESTIONS[at];
  return (
    <div data-app>
      <p data-place>{`Question ${at + 1} of ${QUESTIONS.length}`}</p>
      <h2 data-question>{question.asks}</h2>
      {question.choices.map((c) => (
        <button key={c} data-choice disabled={answered} onClick={() => setAnswers([...answers, c])}>{c}</button>
      ))}
      <p data-verdict>{!answered ? '' : answers[at] === question.right ? 'Right' : `Wrong, it is ${question.right}`}</p>
      {answered && <button data-next onClick={() => setAt(at + 1)}>Next</button>}
    </div>
  );
}
