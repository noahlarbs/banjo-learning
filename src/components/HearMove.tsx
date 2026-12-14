import { useState } from 'preact/hooks';
import { audioNow, pluckAt, pluckBend } from '../lib/audio/pluck';
import { pickNext } from '../lib/drills';
import { pitchAt } from '../lib/music/tuning';

/** The left-hand moves, and how each one sounds. */
const MOVES = {
  slide: 'Slide',
  hammer: 'Hammer-on',
  pull: 'Pull-off',
  choke: 'Choke',
} as const;

export type Move = keyof typeof MOVES;

/** Two notes a whole step apart, on the 3rd string: A (fret 2) and B (fret 4). */
const LOW = pitchAt(3, 2);
const HIGH = pitchAt(3, 4);

/** Plays one left-hand move. */
function playMove(move: Move) {
  const at = audioNow() + 0.05;
  if (move === 'slide') {
    // A quick, smooth glide up, with no new pluck.
    pluckBend(LOW, HIGH, at, 0.18, 0.06);
  } else if (move === 'choke') {
    // A slower, wider bend: the pitch rises as the string is pushed.
    pluckBend(LOW, HIGH, at, 0.15, 0.3);
  } else if (move === 'hammer') {
    // Two separate notes, going up. The second is softer, because it is not picked.
    pluckAt(LOW, at, 0.22);
    pluckAt(HIGH, at + 0.2, 0.12);
  } else {
    // Two separate notes, going down.
    pluckAt(HIGH, at, 0.22);
    pluckAt(LOW, at + 0.2, 0.12);
  }
}

/** Plays a slide, hammer-on, pull-off, or choke. You name it. */
export default function HearMove({
  moves = ['slide', 'hammer', 'pull', 'choke'],
}: {
  moves?: Move[];
}) {
  const [asked, setAsked] = useState<Move>();
  const [guess, setGuess] = useState<Move>();
  const [score, setScore] = useState({ right: 0, tries: 0 });
  const solved = guess !== undefined && guess === asked;

  const start = () => {
    const next = pickNext(moves, asked);
    setAsked(next);
    setGuess(undefined);
    playMove(next);
  };

  const answer = (move: Move) => {
    if (solved || asked === undefined) return;
    setGuess(move);
    setScore((s) => ({ right: s.right + (move === asked ? 1 : 0), tries: s.tries + 1 }));
  };

  return (
    <section class="drill" aria-label="Hear the move">
      <h2>Hear the move</h2>
      <p>
        You hear one note change to another. How did the left hand get there? A slide glides
        quickly. A choke bends slowly. A hammer-on steps up, and a pull-off steps down.
      </p>
      <p>
        <button type="button" onClick={start}>
          {asked === undefined ? 'Start' : 'Next move'}
        </button>
        {asked !== undefined && (
          <button type="button" onClick={() => playMove(asked)}>
            Hear it again
          </button>
        )}
      </p>
      <div class="choices" role="group" aria-label="Moves">
        {moves.map((move) => (
          <button
            key={move}
            type="button"
            disabled={asked === undefined}
            onClick={() => answer(move)}
          >
            {MOVES[move]}
          </button>
        ))}
      </div>
      <p aria-live="polite" data-testid="answer">
        {guess === undefined
          ? ' '
          : solved
            ? `Yes, a ${MOVES[guess].toLowerCase()}.`
            : `No, not a ${MOVES[guess].toLowerCase()}. Listen again.`}
      </p>
      <p>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
