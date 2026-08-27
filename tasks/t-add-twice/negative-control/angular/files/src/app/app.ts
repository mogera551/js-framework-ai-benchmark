import { Component } from '@angular/core';
import { AddTwice } from './add-twice';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AddTwice],
  template: `<app-add-twice />`,
})
export class App {}
