import { useState } from 'preact/hooks';
import { pickNext } from '../lib/drills';
import type { Key } from '../lib/music/keys';
import { chordOfDegree, type DegreeNumber } from '../lib/music/theory';

const ALL: DegreeNumber[] = [1, 2, 3, 4, 5, 6, 7];

interface Ask {
  key: Key;
  number: DegreeNumber;
}

interface Props {
  keys?: Key[];
  /** The chord numbers it asks about. */
  numbers?: DegreeNumber[];
  /** The first question. The server and the browser must draw the same page. */
  start?: Ask;
}

/** Names a key and a chord. You say which number the chord is in that key. */
export default function NameChord({
  keys = ['G', 'C', 'D', 'A', 'F'],
  numbers = [1, 2, 4, 5, 6],
  start = { key: 'G', number: 4 },
}: Props) {
  const [ask, setAsk] = useState<Ask>(start);
  const [guess, setGuess] = useState<DegreeNumber>();
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const chord = chordOfDegree(ask.key, ask.number);
  const solved = guess === ask.number;

  const answer = (number: DegreeNumber) => {
    if (solved) return;
    setGuess(number);
    setScore((s) => ({ right: s.right + (number === ask.number ? 1 : 0), tries: s.tries + 1 }));
  };

  const next = () => {
    const number = pickNext(numbers, ask.number);
    setAsk({ key: keys[Math.floor(Math.random() * keys.length)]!, number });
    setGuess(undefined);
  };

  let text = ' ';
  if (guess !== undefined) {
    text = solved
      ? `Yes. In ${ask.key}, ${chord.name} is the ${ask.number} chord.`
      : `No. In ${ask.key}, the ${guess} chord is ${chordOfDegree(ask.key, guess).name}. Try again.`;
  }

  return (
    <section class="drill" aria-label="Name the chord number">
      <h2>Name the chord number</h2>
      <p>
        In the key of <strong data-testid="key">{ask.key}</strong>, which number is the{' '}
        <strong data-testid="ask">{chord.name}</strong> chord?
      </p>
      <div class="choices" role="group" aria-label="Chord numbers">
        {ALL.map((number) => (
          <button key={number} type="button" onClick={() => answer(number)}>
            {number}
          </button>
        ))}
      </div>
      <p aria-live="polite" data-testid="answer">
        {text}
      </p>
      <p>
        <button type="button" onClick={next}>
          {solved ? 'Next' : 'Skip'}
        </button>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
