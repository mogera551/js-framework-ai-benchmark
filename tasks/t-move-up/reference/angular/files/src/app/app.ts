import { Component } from '@angular/core';
import { MoveUp } from './move-up';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MoveUp],
  template: `<app-move-up />`,
})
export class App {}
