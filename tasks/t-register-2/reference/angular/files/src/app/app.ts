import { Component } from '@angular/core';
import { Register } from './register';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Register],
  template: `<app-register />`,
})
export class App {}
