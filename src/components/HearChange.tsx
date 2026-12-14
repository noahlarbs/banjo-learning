import { useState } from 'preact/hooks';
import { strum } from '../lib/audio/pluck';
import { voiceChord } from '../lib/changes';
import { pickNext } from '../lib/drills';

const label = ([from, to]: readonly [string, string]) => `${from} to ${to}`;

interface Props {
  /** The changes it can play, each a pair of chords. */
  changes?: (readonly [string, string])[];
}

/** Plays two chords. You say which change it was. */
export default function HearChange({
  changes = [
    ['G', 'C'],
    ['G', 'D'],
    ['D', 'G'],
    ['C', 'G'],
  ],
}: Props) {
  const [asked, setAsked] = useState<string>();
  const [guess, setGuess] = useState<string>();
  const [score, setScore] = useState({ right: 0, tries: 0 });
  const solved = guess !== undefined && guess === asked;
  const names = changes.map(label);

  const play = (name: string) => {
    const pair = changes[names.indexOf(name)]!;
    strum(pair.map((chord) => voiceChord(chord)));
  };

  const start = () => {
    const next = pickNext(names, asked);
    setAsked(next);
    setGuess(undefined);
    play(next);
  };

  const answer = (name: string) => {
    if (solved || asked === undefined) return;
    setGuess(name);
    setScore((s) => ({ right: s.right + (name === asked ? 1 : 0), tries: s.tries + 1 }));
  };

  return (
    <section class="drill" aria-label="Hear the change">
      <h2>Hear the change</h2>
      <p>
        You hear two chords. Which change is it? Listen to the lowest note: it moves from one root
        to the next.
      </p>
      <p>
        <button type="button" onClick={start}>
          {asked === undefined ? 'Start' : 'Next change'}
        </button>
        {asked !== undefined && (
          <button type="button" onClick={() => play(asked)}>
            Hear it again
          </button>
        )}
      </p>
      <div class="choices" role="group" aria-label="Changes">
        {names.map((name) => (
          <button
            key={name}
            type="button"
            disabled={asked === undefined}
            onClick={() => answer(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite" data-testid="answer">
        {guess === undefined ? ' ' : solved ? `Yes, ${guess}.` : `No, not ${guess}. Listen again.`}
      </p>
      <p>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
