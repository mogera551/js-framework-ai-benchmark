// The reference implementation of t-member-table for react.
import { useState } from 'react';
import { MEMBERS } from './lib/members';

type Column = 'name' | 'town' | 'joined';
const COLUMNS: [Column, string][] = [['name', 'Name'], ['town', 'Town'], ['joined', 'Joined']];

export function MemberTable() {
  const [typed, setTyped] = useState('');
  const [by, setBy] = useState<Column | null>(null);
  const [down, setDown] = useState(false);

  const sort = (column: Column) => {
    setDown(column === by && !down);
    setBy(column);
  };

  const wanted = typed.trim().toLowerCase();
  const shown = MEMBERS.filter((m) => m.name.toLowerCase().includes(wanted) || m.town.toLowerCase().includes(wanted));
  if (by) shown.sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0) * (down ? -1 : 1));

  return (
    <div data-app>
      <input data-search value={typed} onChange={(e) => setTyped(e.target.value)} />
      <table>
        <thead>
          <tr>
            {COLUMNS.map(([column, title]) => (
              <th key={column}>
                <button data-heading={column} onClick={() => sort(column)}>
                  {title} <span data-way>{column !== by ? '' : down ? 'down' : 'up'}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((m) => (
            <tr key={m.id} data-member>
              <td data-name>{m.name}</td>
              <td data-town>{m.town}</td>
              <td data-joined>{m.joined}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p data-count>{`${shown.length} of ${MEMBERS.length} members`}</p>
      {shown.length === 0 && <p data-none>no member matches</p>}
    </div>
  );
}
