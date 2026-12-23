import { Component } from '@angular/core';
import { SeatPlan } from './seat-plan';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SeatPlan],
  template: `<app-seat-plan />`,
})
export class App {}
