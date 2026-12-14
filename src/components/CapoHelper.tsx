import { useState } from 'preact/hooks';
import { capoOptions } from '../lib/capo';
import { KEYS, type Key } from '../lib/music/keys';

/** Pick the song's key. It says where your capo and 5th string go, and which shapes to play. */
export default function CapoHelper({ start = 'A' }: { start?: Key }) {
  const [key, setKey] = useState<Key>(start);
  const options = capoOptions(key);

  return (
    <section class="capo-helper" aria-label="Capo helper">
      <h2>Capo helper</h2>
      <label>
        The song is in{' '}
        <select value={key} onChange={(e) => setKey(e.currentTarget.value as Key)}>
          {KEYS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>
      <ol data-testid="capo-options">
        {options.map((o, i) => (
          <li key={o.shapes}>
            <strong>{`Play ${o.shapes} shapes`}</strong>
            {o.capo === 0 ? ', no capo' : `, capo on fret ${o.capo}`}
            {`, 5th string at fret ${o.fifth}.`}
            {i === 0 && ' Easiest.'}
            {o.shapes === 'D' &&
              ' The 5th string goes 2 frets higher than the capo, so it plays A, which fits D.'}
          </li>
        ))}
      </ol>
      <p>
        Tab numbers count from the capo. The 5th string fret counts from the main nut. Fret 5 means
        the 5th string stays open.
      </p>
    </section>
  );
}
