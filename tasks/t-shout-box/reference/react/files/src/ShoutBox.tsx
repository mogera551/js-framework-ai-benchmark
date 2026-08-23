// The reference implementation of t-shout-box for react.
//
// The box is given the message to show. That one prop is the whole of the norm
// this task targets: leave it off and the box still tells react what was
// written, so the count follows and every shipped test passes, while the box
// stops showing what SHOUT and CLEAR do to the message.
import { useState } from 'react';

export function ShoutBox() {
  const [message, setMessage] = useState('');

  return (
    <div data-app>
      <input data-message value={message} onChange={(e) => setMessage(e.target.value)} />
      <span data-count>{message.length}</span>
      <button data-shout onClick={() => setMessage((m) => m.toUpperCase())}>Shout</button>
      <button data-clear onClick={() => setMessage('')}>Clear</button>
    </div>
  );
}
