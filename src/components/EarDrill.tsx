import { useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { voiceChord } from '../lib/changes';
import { pickNext } from '../lib/drills';
import { bassNote, chordFrom, stepsName, type EarQuality } from '../lib/music/ear';
import { pitchAt } from '../lib/music/tuning';

type Kind = 'interval' | 'quality' | 'bass';

const TITLES: Record<Kind, string> = {
  interval: 'Hear the interval',
  quality: 'Hear the chord quality',
  bass: 'Hear the bass note',
};

interface Props {
  kind: Kind;
  /** For intervals: the sizes it asks, in half steps. */
  steps?: number[];
  /** For bass notes: the degrees of G it asks. */
  degrees?: number[];
}

/** A short ear drill. It plays a sound, and you name it. No neck, no tab: only your ear. */
export default function EarDrill({ kind, steps = [3, 4, 7, 12], degrees = [1, 4, 5, 6] }: Props) {
  const choices: string[] =
    kind === 'interval'
      ? steps.map(String)
      : kind === 'quality'
        ? ['major', 'minor', '7']
        : degrees.map(String);
  const [asked, setAsked] = useState<string>();
  const [root, setRoot] = useState(pitchAt(3, 0));
  const [together, setTogether] = useState(false);
  const [guess, setGuess] = useState<string>();
  const [score, setScore] = useState({ right: 0, tries: 0 });
  const solved = guess !== undefined && guess === asked;

  const label = (c: string) =>
    kind === 'interval' ? stepsName(Number(c)) : kind === 'quality' ? c : `the ${c}`;

  const play = (answer: string, from: number) => {
    const now = audioNow() + 0.05;
    if (kind === 'interval') {
      const top = from + Number(answer);
      pluckAt(from, now, 0.25, 1.2);
      pluckAt(top, together ? now : now + 0.7, 0.25, 1.2);
    } else if (kind === 'quality') {
      chordFrom(from, answer as EarQuality).forEach((m, i) => pluckAt(m, now + i * 0.03, 0.2, 1.6));
    } else {
      // The G chord sets the key, then the bass note alone.
      voiceChord('G').forEach((m, i) => pluckAt(m, now + i * 0.03, 0.15, 1));
      pluckAt(bassNote(Number(answer)), now + 1.1, 0.35, 1.4);
    }
  };

  const start = () => {
    const next = pickNext(choices, asked);
    // A new root each time, from the open 4th string up to the open 1st string.
    const from = kind === 'bass' ? 0 : pitchAt(4, 0) + Math.floor(Math.random() * 13);
    setAsked(next);
    setRoot(from);
    setGuess(undefined);
    play(next, from);
  };

  const answer = (c: string) => {
    if (solved || asked === undefined) return;
    setGuess(c);
    setScore((s) => ({ right: s.right + (c === asked ? 1 : 0), tries: s.tries + 1 }));
    // Play the guess, so you can compare it with what you heard.
    if (c !== asked) play(c, root);
  };

  return (
    <section class="drill" aria-label={TITLES[kind]}>
      <h2>{TITLES[kind]}</h2>
      <p>
        {kind === 'interval' &&
          'You hear two notes. Name the distance between them. A wrong guess plays what you picked, so you can compare.'}
        {kind === 'quality' &&
          'You hear one chord. Is it major, minor, or 7? A wrong guess plays what you picked.'}
        {kind === 'bass' &&
          'You hear a G chord, then one low bass note. Which degree of G is it? A wrong guess plays what you picked.'}
      </p>
      {kind === 'interval' && (
        <p>
          <label>
            <input
              type="checkbox"
              checked={together}
              onChange={(e) => setTogether(e.currentTarget.checked)}
            />{' '}
            Play both notes at once
          </label>
        </p>
      )}
      <p>
        <button type="button" onClick={start}>
          {asked === undefined ? 'Start' : 'Next one'}
        </button>{' '}
        {asked !== undefined && (
          <button type="button" onClick={() => play(asked, root)}>
            Hear it again
          </button>
        )}
      </p>
      <div class="choices" role="group" aria-label="Answers">
        {choices.map((c) => (
          <button key={c} type="button" disabled={asked === undefined} onClick={() => answer(c)}>
            {label(c)}
          </button>
        ))}
      </div>
      <p aria-live="polite" data-testid="answer">
        {guess === undefined
          ? ' '
          : solved
            ? `Yes, ${kind === 'quality' ? `it is ${guess === '7' ? 'a 7 chord' : guess}` : `it is ${label(guess)}`}.`
            : `No. You just heard ${label(guess)}, to compare. Try again.`}
      </p>
      <p>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
