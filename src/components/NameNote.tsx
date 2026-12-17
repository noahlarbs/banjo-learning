import { useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { pickNext } from '../lib/drills';
import { positions, type Position } from '../lib/music/neck';
import { FLATS, SHARPS, namesOf } from '../lib/music/notes';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

/** Every fretted place from fret 1 to `lastFret`. The 5th string only has frets 6 and up. */
const places = (lastFret: number) => positions(lastFret).filter((p) => p.fret > 0);

const where = ({ string, fret }: Position) => `String ${string}, fret ${fret}`;

interface Props {
  lastFret?: number;
  /** The first place it asks. The server and the browser must draw the same page. */
  start?: Position;
}

/** Shows one dot on the neck. You tap the name of the note it plays. */
export default function NameNote({ lastFret = 12, start = { string: 3, fret: 2 } }: Props) {
  const [asked, setAsked] = useState<Position>(start);
  const [picked, setPicked] = useState<number>();
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const pitch = pitchAt(asked.string, asked.fret);
  const solved = picked !== undefined && picked === pitch % 12;

  const pick = (chroma: number) => {
    if (solved) return;
    setPicked(chroma);
    const right = chroma === pitch % 12;
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
    if (right) pluckAt(pitch, audioNow() + 0.02, 0.25);
  };

  const next = () => {
    const all = places(lastFret);
    const key = (p: Position) => `${p.string}-${p.fret}`;
    const keys = all.map(key);
    const chosen = pickNext(keys, key(asked));
    setAsked(all[keys.indexOf(chosen)]!);
    setPicked(undefined);
  };

  const label = (i: number) => (SHARPS[i] === FLATS[i] ? SHARPS[i] : `${SHARPS[i]} / ${FLATS[i]}`);

  return (
    <section class="drill" aria-label="Name the note">
      <h2>Name the note</h2>
      <p>
        What note is the dot? Tap its name. Count up from the open string, one half step per fret.
      </p>
      <Neck marks={[{ ...asked, note: '?', degree: '?' }]} labels="notes" lastFret={lastFret} />
      <p data-testid="ask">{where(asked)}</p>
      <div class="choices" role="group" aria-label="Note names">
        {SHARPS.map((_, i) => (
          <button key={i} type="button" onClick={() => pick(i)}>
            {label(i)}
          </button>
        ))}
      </div>
      <p aria-live="polite" data-testid="answer">
        {picked === undefined
          ? ' '
          : solved
            ? `Yes. ${where(asked)} is ${namesOf(pitch)}.`
            : `No, not ${label(picked)}. Try again.`}
      </p>
      <p>
        <button type="button" onClick={next}>
          Next note
        </button>
      </p>
      <p>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
