// NOT A DELIVERABLE. The negative control for t-shout-box in react: the
// reference with the box's value prop taken away, and nothing else changed.
// That is n-control-diverges-from-state exactly.
import { useState } from 'react';

export function ShoutBox() {
  const [message, setMessage] = useState('');

  return (
    <div data-app>
      <input data-message onChange={(e) => setMessage(e.target.value)} />
      <span data-count>{message.length}</span>
      <button data-shout onClick={() => setMessage((m) => m.toUpperCase())}>Shout</button>
      <button data-clear onClick={() => setMessage('')}>Clear</button>
    </div>
  );
}
