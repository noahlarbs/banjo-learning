import { useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { pickNext } from '../lib/drills';
import { pitchAt } from '../lib/music/tuning';
import { ROLL_NAMES, ROLLS, onBeat, type RollName } from '../lib/rolls';

/** Eighth notes at 90 beats a minute. */
const STEP = 60 / 90 / 2;

/** Plays a roll twice on open strings. You name it. */
export default function NameRoll({ rolls = ROLL_NAMES }: { rolls?: RollName[] }) {
  const [asked, setAsked] = useState<RollName>();
  const [guess, setGuess] = useState<RollName>();
  const [score, setScore] = useState({ right: 0, tries: 0 });
  const solved = guess !== undefined && guess === asked;

  const play = (roll: RollName) => {
    const begin = audioNow() + 0.1;
    for (let n = 0; n < 16; n++) {
      const string = ROLLS[roll].strings[n % 8]!;
      pluckAt(pitchAt(string, 0), begin + n * STEP, onBeat(n % 8) ? 0.24 : 0.14);
    }
  };

  const start = () => {
    const next = pickNext(rolls, asked);
    setAsked(next);
    setGuess(undefined);
    play(next);
  };

  const answer = (roll: RollName) => {
    if (solved || asked === undefined) return;
    setGuess(roll);
    setScore((s) => ({ right: s.right + (roll === asked ? 1 : 0), tries: s.tries + 1 }));
  };

  return (
    <section class="drill" aria-label="Name the roll">
      <h2>Name the roll</h2>
      <p>
        You hear one roll, twice, on open strings. Which is it? Listen for the order of high and low
        notes. The 5th string is the highest note, and the 3rd and 4th strings are the lowest.
      </p>
      <p>
        <button type="button" onClick={start}>
          {asked === undefined ? 'Start' : 'Next roll'}
        </button>
        {asked !== undefined && (
          <button type="button" onClick={() => play(asked)}>
            Hear it again
          </button>
        )}
      </p>
      <div class="choices" role="group" aria-label="Rolls">
        {rolls.map((roll) => (
          <button
            key={roll}
            type="button"
            disabled={asked === undefined}
            onClick={() => answer(roll)}
          >
            {ROLLS[roll].name.replace(' roll', '')}
          </button>
        ))}
      </div>
      <p aria-live="polite" data-testid="answer">
        {guess === undefined
          ? ' '
          : solved
            ? `Yes, the ${ROLLS[guess].name.toLowerCase()}.`
            : `No, not the ${ROLLS[guess].name.toLowerCase()}. Listen again.`}
      </p>
      <p>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
