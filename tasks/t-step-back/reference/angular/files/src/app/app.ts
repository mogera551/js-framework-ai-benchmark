import { Component } from '@angular/core';
import { StepBack } from './step-back';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StepBack],
  template: `<app-step-back />`,
})
export class App {}
