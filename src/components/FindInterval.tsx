import { useState } from 'preact/hooks';
import { pickNext } from '../lib/drills';
import { INTERVALS, STEPS, stepsUpFrom } from '../lib/music/intervals';
import { positions, type Position } from '../lib/music/neck';
import { namesOf, NATURALS } from '../lib/music/notes';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 12;

interface Props {
  /** The intervals it asks for, in half steps. */
  steps?: number[];
  /** The first question. The server and the browser must draw the same page. */
  start?: { root: string; steps: number };
}

const where = (p: Position) => `String ${p.string}, ${p.fret ? `fret ${p.fret}` : 'open'}`;
const nameOf = (steps: number) => INTERVALS[steps]!.name;
const withA = (name: string) => `${name === 'octave' ? 'an' : 'a'} ${name}`;

/**
 * Names a note and an interval. You tap any note that far above it, on any string. The hint says
 * how many half steps the interval is.
 */
export default function FindInterval({ steps = STEPS, start = { root: 'G', steps: 4 } }: Props) {
  const [ask, setAsk] = useState(start);
  const [picked, setPicked] = useState<Position>();
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const interval = nameOf(ask.steps);
  const up = (p: Position) => stepsUpFrom(ask.root, pitchAt(p.string, p.fret));
  const solved = picked !== undefined && up(picked) === ask.steps % 12;

  const pick = (position: Position) => {
    if (solved) return;
    setPicked(position);
    const right = up(position) === ask.steps % 12;
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
  };

  const next = () => {
    const roots = NATURALS.filter((n) => n !== ask.root);
    setAsk({
      root: roots[Math.floor(Math.random() * roots.length)]!,
      steps: pickNext(steps, ask.steps),
    });
    setPicked(undefined);
    setHint(false);
  };

  let answer = ' ';
  if (picked) {
    const at = `${where(picked)} is ${namesOf(pitchAt(picked.string, picked.fret))}`;
    const gap = up(picked);
    if (solved) answer = `Yes. ${at}, ${withA(interval)} above ${ask.root}.`;
    else if (gap === 0) answer = `No. ${at}, the same note as ${ask.root}. Try again.`;
    else answer = `No. ${at}, ${withA(nameOf(gap))} above ${ask.root}. Try again.`;
  }

  const marks = picked
    ? [{ ...picked, note: namesOf(pitchAt(picked.string, picked.fret)), degree: '' }]
    : [];

  return (
    <section class="drill" aria-label="Find the interval">
      <h2>Find the interval</h2>
      <p>
        Tap the note that is {interval === 'octave' ? 'an' : 'a'}{' '}
        <strong data-testid="ask">{interval}</strong> above{' '}
        <strong data-testid="root">{ask.root}</strong>. Any string works.
      </p>
      <p>
        <button type="button" onClick={() => setHint(true)} disabled={hint}>
          Hint
        </button>{' '}
        <span data-testid="hint">
          {hint && `${interval === 'octave' ? 'An' : 'A'} ${interval} is ${ask.steps} half steps.`}
        </span>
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
