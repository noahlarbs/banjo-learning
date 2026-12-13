import { useState } from 'preact/hooks';
import { pickNext } from '../lib/drills';
import { positions, type Mark, type Position } from '../lib/music/neck';
import { nameOf } from '../lib/music/notes';
import { shapePlaces, shapeRoots, SHAPES, type Shape } from '../lib/music/shapes';
import { toneAt, triad } from '../lib/music/theory';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 14;

interface Ask {
  root: string;
  shape: Shape;
}

interface Props {
  roots?: string[];
  shapes?: Shape[];
  /** The first question. The server and the browser must draw the same page. */
  start?: Ask;
}

const where = (p: Position) => `String ${p.string}, ${p.fret ? `fret ${p.fret}` : 'open'}`;
const same = (a: Position, b: Position) => a.string === b.string && a.fret === b.fret;

/** Names a chord and a shape. You tap where the shape's root goes. */
export default function FindShape({
  roots = ['G', 'C', 'D', 'A', 'F', 'E'],
  shapes = ['barre', 'f', 'd'],
  start = { root: 'C', shape: 'barre' },
}: Props) {
  const [ask, setAsk] = useState<Ask>(start);
  const [picked, setPicked] = useState<Position>();
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const answers = shapeRoots(ask.root, ask.shape, LAST_FRET);
  const solved = picked !== undefined && answers.some((a) => same(a, picked));
  const name = SHAPES[ask.shape].name;

  const pick = (position: Position) => {
    if (solved) return;
    setPicked(position);
    const right = answers.some((a) => same(a, position));
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
  };

  const next = () => {
    setAsk({
      root: pickNext(roots, ask.root),
      shape: shapes[Math.floor(Math.random() * shapes.length)]!,
    });
    setPicked(undefined);
  };

  // Once solved, show the whole shape that holds the root you tapped.
  const tones = triad(ask.root, 'major');
  let marks: Mark[] = [];
  if (solved) {
    const place = shapePlaces(ask.root, ask.shape, LAST_FRET).find((p) =>
      p.some((q) => same(q, picked)),
    )!;
    marks = place.map((p) => ({ ...p, ...toneAt(tones, pitchAt(p.string, p.fret))! }));
  } else if (picked) {
    marks = [{ ...picked, note: nameOf(pitchAt(picked.string, picked.fret)), degree: '' }];
  }

  let answer = ' ';
  if (picked) {
    const pitch = pitchAt(picked.string, picked.fret);
    const isRoot = toneAt([{ note: ask.root, degree: '1' }], pitch) !== undefined;
    const home = SHAPES[ask.shape].root;
    answer = solved
      ? `Yes. ${where(picked)} is ${ask.root}, the root of the ${name}. The whole shape is marked.`
      : isRoot
        ? `${where(picked)} is ${ask.root}, but the ${name} has its root on ${home}.`
        : `No. ${where(picked)} is ${nameOf(pitch)}. The ${name} has its root on ${home}.`;
  }

  return (
    <section class="drill" aria-label="Find the shape">
      <h2>Find the shape</h2>
      <p>
        Tap the root of a <strong data-testid="ask">{`${ask.root} chord, ${name}`}</strong>.
      </p>
      <p aria-live="polite" data-testid="answer">
        {answer}
      </p>
      <Neck
        marks={marks}
        labels={solved ? 'degrees' : 'notes'}
        lastFret={LAST_FRET}
        targets={positions(LAST_FRET).filter((p) => p.string !== 5)}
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
