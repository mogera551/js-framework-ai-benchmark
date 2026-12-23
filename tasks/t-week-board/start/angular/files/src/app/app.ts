import { Component } from '@angular/core';
import { WeekBoard } from './week-board';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [WeekBoard],
  template: `<app-week-board />`,
})
export class App {}
