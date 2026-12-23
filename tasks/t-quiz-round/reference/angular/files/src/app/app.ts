import { Component } from '@angular/core';
import { QuizRound } from './quiz-round';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [QuizRound],
  template: `<app-quiz-round />`,
})
export class App {}
