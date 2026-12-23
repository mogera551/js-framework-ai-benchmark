import { Component } from '@angular/core';
import { ContactList } from './contact-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ContactList],
  template: `<app-contact-list />`,
})
export class App {}
