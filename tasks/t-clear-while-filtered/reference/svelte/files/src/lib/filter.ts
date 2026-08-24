// Which rows the reader sees, given the list and the filter.
import type { State, Todo } from './store';

export function visibleTodos(state: State): Todo[] {
  if (state.filter === 'active') return state.todos.filter((t) => !t.done);
  if (state.filter === 'done') return state.todos.filter((t) => t.done);
  return state.todos;
}
