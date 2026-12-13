import { useState } from 'preact/hooks';
import { KEYS, type Key } from '../lib/music/keys';
import { shapeFrets, SHAPES, type Shape } from '../lib/music/shapes';
import { toneAt, triad } from '../lib/music/theory';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 14;

/** One of the three movable major shapes, for any chord. */
export default function ShapeNeck({
  root: startRoot = 'G',
  only = ['barre', 'f', 'd'],
}: {
  root?: Key;
  /** The shapes to choose from. The F shape shows first, if it is one of them. */
  only?: Shape[];
}) {
  const [root, setRoot] = useState<Key>(startRoot);
  const [shape, setShape] = useState<Shape>(only.includes('f') ? 'f' : only[0]!);
  const tones = triad(root, 'major');
  const frets = shapeFrets(root, shape);
  const marks = frets.map((p) => ({ ...p, ...toneAt(tones, pitchAt(p.string, p.fret))! }));

  return (
    <div>
      <label>
        Chord{' '}
        <select value={root} onChange={(e) => setRoot(e.currentTarget.value as Key)}>
          {KEYS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>
      <fieldset class="choices">
        <legend>Shape</legend>
        {only.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="shape"
              checked={shape === value}
              onChange={() => setShape(value)}
            />
            <span>{SHAPES[value].name}</span>
          </label>
        ))}
      </fieldset>
      <p data-testid="shape">
        {root} chord, {SHAPES[shape].name}: frets {frets.map((p) => p.fret).join(' ')} on strings 4
        3 2 1. The root is on {SHAPES[shape].root}.
      </p>
      <Neck marks={marks} labels="degrees" lastFret={LAST_FRET} />
    </div>
  );
}
