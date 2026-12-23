import { Component } from '@angular/core';
import { HabitWeek } from './habit-week';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HabitWeek],
  template: `<app-habit-week />`,
})
export class App {}
