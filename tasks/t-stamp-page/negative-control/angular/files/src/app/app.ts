import { Component } from '@angular/core';
import { Stamp } from './stamp';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Stamp],
  template: `<app-stamp />`,
})
export class App {}
