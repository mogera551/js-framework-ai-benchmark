import { Component } from '@angular/core';
import { DayTakings } from './day-takings';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DayTakings],
  template: `<app-day-takings />`,
})
export class App {}
