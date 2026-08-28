import { Component } from '@angular/core';
import { Plan } from './plan';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Plan],
  template: `<app-plan />`,
})
export class App {}
