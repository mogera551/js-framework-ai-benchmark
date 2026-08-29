import { Component } from '@angular/core';
import { ShoutBox } from './shout-box';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ShoutBox],
  template: `<app-shout-box />`,
})
export class App {}
