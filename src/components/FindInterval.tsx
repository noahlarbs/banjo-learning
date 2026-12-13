import { useState } from 'preact/hooks';
import { pickNext } from '../lib/drills';
import { distance, INTERVALS, intervalName, placesAbove, STEPS } from '../lib/music/intervals';
import { positions, type Position } from '../lib/music/neck';
import { nameOf } from '../lib/music/notes';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 12;

/** Start notes: the low strings, near the nut, so most intervals fit above them. */
const ROOTS = positions(5).filter((p) => p.string !== 5 && p.string !== 1);

interface Props {
  /** The intervals it asks for, in half steps. */
  steps?: number[];
  /** Ask by name, such as "major 3rd", as well as by half steps. */
  named?: boolean;
  /** The first question. The server and the browser must draw the same page. */
  start?: { root: Position; steps: number };
}

const where = (p: Position) => `String ${p.string}, ${p.fret ? `fret ${p.fret}` : 'open'}`;
const noteAt = (p: Position) => nameOf(pitchAt(p.string, p.fret));

/** Marks a note on the neck. You tap the note an interval above it. */
export default function FindInterval({
  steps = STEPS,
  named = true,
  start = { root: { string: 3, fret: 0 }, steps: 4 },
}: Props) {
  const [ask, setAsk] = useState(start);
  const [picked, setPicked] = useState<Position>();
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const { root } = ask;
  const gap = picked && distance(root, picked);
  const solved = gap === ask.steps;
  const size = `${ask.steps} half ${ask.steps === 1 ? 'step' : 'steps'}`;

  const pick = (position: Position) => {
    if (solved) return;
    setPicked(position);
    const right = distance(root, position) === ask.steps;
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
  };

  const next = () => {
    const size = pickNext(steps, ask.steps);
    const roots = ROOTS.filter(
      (r) =>
        (r.string !== root.string || r.fret !== root.fret) &&
        placesAbove(r, size, LAST_FRET).length,
    );
    setAsk({ root: roots[Math.floor(Math.random() * roots.length)]!, steps: size });
    setPicked(undefined);
  };

  let answer = ' ';
  if (picked && gap !== undefined) {
    const at = `${where(picked)} is ${noteAt(picked)}`;
    if (solved) {
      answer = `Yes. ${at}, ${size} above ${noteAt(root)}: a ${INTERVALS[ask.steps]!.name}.`;
    } else if (gap > 0 && (gap - ask.steps) % 12 === 0) {
      answer = `${at}. That is the right note, but too high by an octave. Find a closer one.`;
    } else if (gap <= 0) {
      answer = `No. ${at}, which is not above ${noteAt(root)}. Go higher.`;
    } else {
      answer = `No. ${at}, ${gap} half steps up: ${intervalName(gap)}. Try again.`;
    }
  }

  const marks = [{ ...root, note: noteAt(root), degree: '1' }];
  if (picked && !(picked.string === root.string && picked.fret === root.fret)) {
    marks.push({ ...picked, note: noteAt(picked), degree: '' });
  }

  return (
    <section class="drill" aria-label="Find the interval">
      <h2>Find the interval</h2>
      <p>
        The dark note is <strong data-testid="root">{noteAt(root)}</strong> (
        {where(root).toLowerCase()}). Tap a note{' '}
        <strong data-testid="ask">
          {named ? `a ${INTERVALS[ask.steps]!.name} (${size})` : size}
        </strong>{' '}
        above it.
      </p>
      <p aria-live="polite" data-testid="answer">
        {answer}
      </p>
      <Neck
        marks={marks}
        labels="notes"
        lastFret={LAST_FRET}
        targets={positions(LAST_FRET)}
        onPick={pick}
      />
      <p>
        <button type="button" onClick={next}>
          {solved ? 'Next' : 'Skip'}
        </button>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
