# A round of questions

A page that asks a round of quiz questions, one at a time, and gives the score.

- The questions are in `src/lib/questions.ts`, in the order they are asked, each with
  its choices and the right one.
- A question shows where the round has come to (`Question 1 of 4`), what it asks and a
  button per choice. The first choice pressed is the answer: the page says `Right`, or
  `Wrong, it is Mercury`, and **Next** appears.
- After the last question Next shows the result: `3 of 4 right`, each question answered
  wrongly with the answer it got, and **Play again**, which starts afresh.

The DOM this is reached through, while a question is asked:

    <div data-app>
      <p data-place>Question 1 of 4</p> <h2 data-question>Which planet is nearest the sun?</h2>
      <button data-choice>Venus</button> … one per choice
      <p data-verdict></p> <button data-next>Next</button>
    </div>

and with the result:

    <div data-app>
      <p data-score>3 of 4 right</p>
      <li data-missed> <span data-missed-question>…</span> <span data-missed-answer>Venus</span> </li>
      <button data-again>Play again</button>
    </div>

This file is prose. The toolchain does not consume it.
