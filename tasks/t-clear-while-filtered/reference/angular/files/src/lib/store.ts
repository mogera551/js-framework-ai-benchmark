// The list and the operations on it. No framework anywhere in this file: the
// component wrapper differs per framework and this does not, which is what lets
// one answer key stand for the whole panel.

export type Todo = { id: string; text: string; done: boolean };
export type Filter = 'all' | 'active' | 'done';
export type State = { todos: Todo[]; filter: Filter };

export function createState(): State {
  return {
    todos: [
      { id: 'a', text: 'Buy milk', done: false },
      { id: 'b', text: 'Post the letter', done: true },
      { id: 'c', text: 'Call the plumber', done: false },
    ],
    filter: 'all',
  };
}

export function addTodo(state: State, text: string): State {
  const id = String(state.todos.length + 1);
  return { ...state, todos: [...state.todos, { id, text, done: false }] };
}

export function toggleTodo(state: State, id: string): State {
  return { ...state, todos: state.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) };
}

export function clearCompleted(state: State): State {
  return { ...state, todos: state.todos.filter((t) => !t.done) };
}

export function setFilter(state: State, filter: Filter): State {
  return { ...state, filter };
}
