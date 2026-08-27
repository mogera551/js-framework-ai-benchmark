import { Component } from '@angular/core';
import { UnwatchAll } from './unwatch-all';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [UnwatchAll],
  template: `<app-unwatch-all />`,
})
export class App {}
