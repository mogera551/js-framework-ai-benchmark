// The canary. Not a candidate: this exists so a reading that says "the two
// versions agree about everything" has to first show it can tell them apart.
// If the two workspaces ever load the same Angular, every candidate agrees for
// a reason that has nothing to do with the framework. That has happened five
// times in this audit under other names, so it is checked rather than trusted.
//
// VERSION is exported from @angular/core and carries the full version string,
// so this reads the runtime THIS COMPONENT loaded rather than the one the test
// file loaded.
import { Component, VERSION } from '@angular/core';

@Component({
  selector: 'aoi-c00',
  standalone: true,
  template: `<span data-out>{{ major }}</span>`,
})
export class Candidate {
  protected readonly major = VERSION.major + '.x';
}
