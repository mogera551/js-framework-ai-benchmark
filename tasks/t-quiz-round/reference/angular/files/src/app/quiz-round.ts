// The reference implementation of t-quiz-round for angular.
import { Component, computed, signal } from '@angular/core';
import { QUESTIONS } from '../lib/questions';

@Component({
  selector: 'app-quiz-round',
  standalone: true,
  template: `
    <div data-app>
      @if (question(); as q) {
        <p data-place>Question {{ at() + 1 }} of {{ count }}</p>
        <h2 data-question>{{ q.asks }}</h2>
        @for (c of q.choices; track c) {
          <button data-choice [disabled]="answered()" (click)="answer(c)">{{ c }}</button>
        }
        <p data-verdict>{{ verdict() }}</p>
        @if (answered()) {
          <button data-next (click)="at.set(at() + 1)">Next</button>
        }
      } @else {
        <p data-score>{{ count - missed().length }} of {{ count }} right</p>
        <ul>
          @for (q of missed(); track q.asks) {
            <li data-missed>
              <span data-missed-question>{{ q.asks }}</span> <span data-missed-answer>{{ q.given }}</span>
            </li>
          }
        </ul>
        <button data-again (click)="again()">Play again</button>
      }
    </div>
  `,
})
export class QuizRound {
  protected readonly count = QUESTIONS.length;
  protected readonly at = signal(0);
  private readonly answers = signal<string[]>([]);
  protected readonly question = computed(() => QUESTIONS.at(this.at()));
  protected readonly answered = computed(() => this.answers().length > this.at());
  protected readonly verdict = computed(() => {
    const right = this.question()?.right;
    return !this.answered() ? '' : this.answers()[this.at()] === right ? 'Right' : `Wrong, it is ${right}`;
  });
  protected readonly missed = computed(() => QUESTIONS.map((q, i) => ({ ...q, given: this.answers()[i] })).filter((q) => q.given !== q.right));

  protected answer(choice: string): void {
    this.answers.update((was) => [...was, choice]);
  }

  protected again(): void {
    this.at.set(0);
    this.answers.set([]);
  }
}
