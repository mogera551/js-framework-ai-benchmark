import { Component } from '@angular/core';
import { FullName } from './full-name';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FullName],
  template: `<app-full-name />`,
})
export class App {}
