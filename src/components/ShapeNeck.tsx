import { useState } from 'preact/hooks';
import { KEYS, type Key } from '../lib/music/keys';
import { shapeFrets, shapePlaces, SHAPES, type Shape } from '../lib/music/shapes';
import { toneAt, triad } from '../lib/music/theory';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 14;

type View = Shape | 'all';

/** One of the three movable major shapes, for any chord. Or all three at once. */
export default function ShapeNeck({
  root: startRoot = 'G',
  only = ['barre', 'f', 'd'],
  all = false,
}: {
  root?: Key;
  /** The shapes to choose from. The F shape shows first, if it is one of them. */
  only?: Shape[];
  /** Offer an "All three" view, which starts first. */
  all?: boolean;
}) {
  const [root, setRoot] = useState<Key>(startRoot);
  const [view, setView] = useState<View>(all ? 'all' : only.includes('f') ? 'f' : only[0]!);
  const tones = triad(root, 'major');
  const places =
    view === 'all'
      ? only
          .flatMap((s) => shapePlaces(root, s, LAST_FRET).flat())
          .filter(
            (p, i, all) => all.findIndex((q) => q.string === p.string && q.fret === p.fret) === i,
          )
      : shapeFrets(root, view);
  const marks = places.map((p) => ({ ...p, ...toneAt(tones, pitchAt(p.string, p.fret))! }));
  const views: View[] = all ? ['all', ...only] : only;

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
        {views.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="shape"
              checked={view === value}
              onChange={() => setView(value)}
            />
            <span>{value === 'all' ? 'All three' : SHAPES[value].name}</span>
          </label>
        ))}
      </fieldset>
      <p data-testid="shape">
        {view === 'all'
          ? `${root} chord, every shape that fits up to fret ${LAST_FRET}. Each one connects to the next.`
          : `${root} chord, ${SHAPES[view].name}: frets ${places.map((p) => p.fret).join(' ')} on strings 4 3 2 1. The root is on ${SHAPES[view].root}.`}
      </p>
      <Neck marks={marks} labels="degrees" lastFret={LAST_FRET} />
    </div>
  );
}
