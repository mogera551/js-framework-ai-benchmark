import { Component } from '@angular/core';
import { FindRows } from './find-rows';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FindRows],
  template: `<app-find-rows />`,
})
export class App {}
