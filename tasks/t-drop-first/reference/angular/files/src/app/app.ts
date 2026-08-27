import { Component } from '@angular/core';
import { DropFirst } from './drop-first';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DropFirst],
  template: `<app-drop-first />`,
})
export class App {}
