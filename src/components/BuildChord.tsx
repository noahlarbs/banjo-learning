import { useState } from 'preact/hooks';
import { pickNext } from '../lib/drills';
import { positions, type Mark, type Position } from '../lib/music/neck';
import { nameOf } from '../lib/music/notes';
import { chordName, chordTones, toneAt, type ChordKind } from '../lib/music/theory';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 12;

interface Ask {
  root: string;
  quality: ChordKind;
}

interface Props {
  roots?: string[];
  /** The kinds of chord it asks for. */
  qualities?: ChordKind[];
  /** The first chord. The server and the browser must draw the same page. */
  start?: Ask;
}

const where = (p: Position) => `String ${p.string}, ${p.fret ? `fret ${p.fret}` : 'open'}`;

/** Names a chord. You tap one of each of its notes on the neck. */
export default function BuildChord({
  roots = ['C', 'D', 'E', 'F', 'G', 'A', 'Bb'],
  qualities = ['major', 'minor'],
  start = { root: 'C', quality: 'major' },
}: Props) {
  const [ask, setAsk] = useState<Ask>(start);
  const [found, setFound] = useState<Mark[]>([]);
  const [answer, setAnswer] = useState(' ');
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const tones = chordTones(ask.root, ask.quality);
  const missing = tones.filter((t) => !found.some((f) => f.degree === t.degree));
  const solved = missing.length === 0;
  const name = chordName(ask.root, ask.quality);

  const pick = (position: Position) => {
    if (solved) return;
    const pitch = pitchAt(position.string, position.fret);
    const tone = toneAt(tones, pitch);
    const right = tone !== undefined && !found.some((f) => f.degree === tone.degree);
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
    if (!tone) {
      setAnswer(`No. ${where(position)} is ${nameOf(pitch)}, which is not in ${name}.`);
    } else if (!right) {
      setAnswer(`You already have ${tone.note}, the ${tone.degree}. Find another note.`);
    } else {
      const now = [...found, { ...position, ...tone }];
      setFound(now);
      setAnswer(
        now.length === tones.length
          ? `Done. ${name} is ${tones.map((t) => t.note).join(' ')}.`
          : `Yes. ${tone.note} is the ${tone.degree}.`,
      );
    }
  };

  const next = () => {
    setAsk({
      root: pickNext(roots, ask.root),
      quality: qualities[Math.floor(Math.random() * qualities.length)]!,
    });
    setFound([]);
    setAnswer(' ');
  };

  return (
    <section class="drill" aria-label="Build the chord">
      <h2>Build the chord</h2>
      <p>
        Tap one of each note in <strong data-testid="ask">{name}</strong>: the{' '}
        {tones.map((t) => t.degree).join(', ')}. Any octave counts.
      </p>
      <p aria-live="polite" data-testid="answer">
        {answer}
      </p>
      <Neck
        marks={found}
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
