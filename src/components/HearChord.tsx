import { useEffect, useState } from 'preact/hooks';
import { strum } from '../lib/audio/pluck';
import { pickNext } from '../lib/drills';
import { currentKey, startKey } from '../lib/key';
import type { Key } from '../lib/music/keys';
import { chordInKey, type ChordNumber } from '../lib/music/theory';
import { voicing } from '../lib/music/voicing';

const CHORDS: ChordNumber[] = [1, 4, 5];

function Drill({ musicKey }: { musicKey: Key }) {
  const [asked, setAsked] = useState<ChordNumber>();
  const [guess, setGuess] = useState<ChordNumber>();
  const [score, setScore] = useState({ right: 0, tries: 0 });
  const solved = guess !== undefined && guess === asked;

  /** The 1 chord first, to set the key in your ear, then the mystery chord. */
  const play = (chord: ChordNumber) => strum([voicing(musicKey, 1), voicing(musicKey, chord)]);

  const start = () => {
    const chord = pickNext(CHORDS, asked);
    setAsked(chord);
    setGuess(undefined);
    play(chord);
  };

  const answer = (chord: ChordNumber) => {
    if (solved) return;
    setGuess(chord);
    setScore((s) => ({ right: s.right + (chord === asked ? 1 : 0), tries: s.tries + 1 }));
  };

  return (
    <>
      <p>
        You hear the 1 chord ({musicKey}), then a second chord. Is the second one the 1, 4, or 5?
      </p>
      <p>
        <button type="button" onClick={start}>
          {asked === undefined ? 'Start' : 'Next chord'}
        </button>
        {asked !== undefined && (
          <button type="button" onClick={() => play(asked)}>
            Hear it again
          </button>
        )}
      </p>
      <p>
        {CHORDS.map((chord) => (
          <button
            key={chord}
            type="button"
            disabled={asked === undefined}
            onClick={() => answer(chord)}
          >
            {chord} ({chordInKey(musicKey, chord).name})
          </button>
        ))}
      </p>
      <p aria-live="polite" data-testid="answer">
        {guess === undefined ? ' ' : solved ? `Yes, it is the ${guess}.` : 'No. Listen again.'}
      </p>
      <p>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </>
  );
}

export default function HearChord() {
  useEffect(startKey, []);
  const key = currentKey.value;
  return (
    <section class="drill" aria-label="Hear the chord">
      <h2>Hear the chord</h2>
      <Drill key={key} musicKey={key} />
    </section>
  );
}
