import { Component } from '@angular/core';
import { UndoRename } from './undo-rename';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [UndoRename],
  template: `<app-undo-rename />`,
})
export class App {}
