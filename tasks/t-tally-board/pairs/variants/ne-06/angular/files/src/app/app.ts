import { Component } from '@angular/core';
import { TallyBoard } from './tally-board';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TallyBoard],
  template: `<app-tally-board />`,
})
export class App {}
