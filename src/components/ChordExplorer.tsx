import { useState } from 'preact/hooks';
import { KEYS, type Key } from '../lib/music/keys';
import { markNeck } from '../lib/music/neck';
import { CHORD_KINDS, chordName, chordTones, type ChordKind } from '../lib/music/theory';
import Neck, { type Labels } from './Neck';

interface Props {
  root?: Key;
  /** The kinds of chord to choose from. The first one shows first. */
  kinds?: ChordKind[];
}

/** Pick a root and a kind of chord, and see its notes everywhere on the neck. */
export default function ChordExplorer({
  root: startRoot = 'C',
  kinds = ['major', 'minor', 'diminished', 'augmented'],
}: Props) {
  const [root, setRoot] = useState<Key>(startRoot);
  const [kind, setKind] = useState<ChordKind>(kinds[0]!);
  const [labels, setLabels] = useState<Labels>('degrees');
  const tones = chordTones(root, kind);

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
        {kinds.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="quality"
              checked={kind === value}
              onChange={() => setKind(value)}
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
      <h2>{chordName(root, kind)}</h2>
      <p data-testid="tones">
        {`Notes: ${tones.map((t) => t.note).join(' ')}. Degrees: ${tones.map((t) => t.degree).join(' ')}. ${CHORD_KINDS[kind].about}`}
      </p>
      <Neck marks={markNeck(tones, 12)} labels={labels} />
    </div>
  );
}
