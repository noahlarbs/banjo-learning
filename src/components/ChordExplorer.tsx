import { useState } from 'preact/hooks';
import { KEYS, type Key } from '../lib/music/keys';
import { markNeck } from '../lib/music/neck';
import { QUALITIES, triad, type Quality } from '../lib/music/theory';
import Neck, { type Labels } from './Neck';

interface Props {
  root?: Key;
  quality?: Quality;
}

/** Pick a root and a kind of triad, and see its notes everywhere on the neck. */
export default function ChordExplorer({
  root: startRoot = 'C',
  quality: startQuality = 'major',
}: Props) {
  const [root, setRoot] = useState<Key>(startRoot);
  const [quality, setQuality] = useState<Quality>(startQuality);
  const [labels, setLabels] = useState<Labels>('degrees');
  const tones = triad(root, quality);

  return (
    <div>
      <label>
        Root{' '}
        <select value={root} onChange={(e) => setRoot(e.currentTarget.value as Key)}>
          {KEYS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>
      <fieldset class="choices">
        <legend>Kind</legend>
        {(Object.keys(QUALITIES) as Quality[]).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="quality"
              checked={quality === value}
              onChange={() => setQuality(value)}
            />
            <span>{value}</span>
          </label>
        ))}
      </fieldset>
      <fieldset class="choices">
        <legend>Labels</legend>
        {(['notes', 'degrees'] as const).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="chord-labels"
              checked={labels === value}
              onChange={() => setLabels(value)}
            />
            <span>{value === 'notes' ? 'Notes' : 'Degrees'}</span>
          </label>
        ))}
      </fieldset>
      <h2>
        {root} {quality}
      </h2>
      <p data-testid="tones">
        Notes: {tones.map((t) => t.note).join(' ')}. Degrees: {tones.map((t) => t.degree).join(' ')}
        . Built from a {QUALITIES[quality].thirds}.
      </p>
      <Neck marks={markNeck(tones, 12)} labels={labels} />
    </div>
  );
}
