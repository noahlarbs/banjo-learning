import { useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { positions, type Position } from '../lib/music/neck';
import { nameOf } from '../lib/music/notes';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 9;

/** G major, G3 up to G4. */
const SCALE = [55, 57, 59, 60, 62, 64, 66, 67];

const where = (p: Position) => `String ${p.string}, ${p.fret ? `fret ${p.fret}` : 'open'}`;

/**
 * Climbs the G scale, melodic style. Each next note must go on a different string from the last.
 * The first note, the open 3rd string, is given.
 */
export default function MelodicPath() {
  const [path, setPath] = useState<Position[]>([{ string: 3, fret: 0 }]);
  const [answer, setAnswer] = useState(' ');
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const done = path.length === SCALE.length;
  const wanted = SCALE[path.length];
  const last = path.at(-1)!;

  const pick = (p: Position) => {
    if (done || wanted === undefined) return;
    const pitch = pitchAt(p.string, p.fret);
    pluckAt(pitch, audioNow() + 0.02, 0.22);
    const right = pitch === wanted && p.string !== last.string;
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
    if (pitch !== wanted) {
      setAnswer(
        `No. ${where(p)} is ${nameOf(pitch)}${pitch % 12 === wanted % 12 ? ', but in the wrong octave' : ''}. Find ${nameOf(wanted)}.`,
      );
    } else if (p.string === last.string) {
      setAnswer(
        `That is ${nameOf(wanted)}, but on the same string as the last note. Find it on another string.`,
      );
    } else {
      const now = [...path, p];
      setPath(now);
      setAnswer(
        now.length === SCALE.length
          ? 'Done. That is the G scale, melodic style. Every note on a new string.'
          : `Yes. ${where(p)} is ${nameOf(wanted)}.`,
      );
    }
  };

  const again = () => {
    setPath([{ string: 3, fret: 0 }]);
    setAnswer(' ');
  };

  return (
    <section class="drill" aria-label="Melodic fingering">
      <h2>Melodic fingering</h2>
      <p>
        Climb the G scale from the open 3rd string, one note at a time. Each next note must be on a{' '}
        <strong>different string</strong> from the last one.
      </p>
      <p>
        {done ? (
          'The whole scale is marked.'
        ) : (
          <>
            Next note: <strong data-testid="ask">{nameOf(wanted!)}</strong>, not on string{' '}
            {last.string}.
          </>
        )}
      </p>
      <p aria-live="polite" data-testid="answer">
        {answer}
      </p>
      <Neck
        marks={path.map((p, i) => ({
          ...p,
          note: String(i + 1),
          degree: i === 0 ? '1' : '',
        }))}
        labels="notes"
        lastFret={LAST_FRET}
        targets={positions(LAST_FRET)}
        onPick={pick}
      />
      <p>
        <button type="button" onClick={again}>
          Start again
        </button>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
