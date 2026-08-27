// The starting tree of t-find-rows for react - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the four birds and their boxes, with no
// way to search. It builds, and it fails the core acceptance set.
//
// No useState import, where the reference has one. That is not tidying: this
// project's tsconfig has noUnusedLocals, so a starting tree that carried it
// would not compile, and start_builds came back false the first time it was
// measured. §4.1 asks the tree to build.
import { BIRDS } from './birds';

export function FindRows() {
  const shown = BIRDS;

  return (
    <div data-app>
      <ul>
        {shown.map((bird) => (
          <li key={bird.id} data-row>
            <span data-name>{bird.name}</span>
            <input data-pick type="checkbox" />
          </li>
        ))}
      </ul>
    </div>
  );
}
