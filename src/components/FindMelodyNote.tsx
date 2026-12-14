import { useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { pitchAt, type StringNumber } from '../lib/music/tuning';

export interface Beat {
  notes: { string: number; fret: number; melody: boolean }[];
}

export interface Bar {
  /** The tab it comes from, and which bar. */
  label: string;
  beats: Beat[];
}

/** Eighth notes at 80 beats a minute. */
const STEP = 60 / 80 / 2;

const isMelody = (beat: Beat) => beat.notes.some((n) => n.melody);

/** Shows one bar of a melody tab, beat by beat. You pick the beats that carry the melody. */
export default function FindMelodyNote({ bars }: { bars: Bar[] }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const bar = bars[index % bars.length]!;
  const melody = bar.beats.flatMap((b, i) => (isMelody(b) ? [i] : []));
  const right = picked.length === melody.length && melody.every((i) => picked.includes(i));

  const play = (onlyMelody: boolean) => {
    const begin = audioNow() + 0.1;
    bar.beats.forEach((beat, i) => {
      for (const n of beat.notes) {
        if (onlyMelody && !n.melody) continue;
        pluckAt(
          pitchAt(n.string as StringNumber, n.fret),
          begin + i * STEP,
          n.melody ? 0.26 : 0.12,
        );
      }
    });
  };

  const toggle = (i: number) => {
    if (checked) return;
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  };

  const check = () => {
    setChecked(true);
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
  };

  const next = () => {
    setIndex((i) => i + 1);
    setPicked([]);
    setChecked(false);
  };

  return (
    <section class="drill" aria-label="Find the melody note">
      <h2>Find the melody note</h2>
      <p>
        One bar from a tab on this page, note by note. Listen to the melody alone, then the whole
        bar. Tap every note that carries the melody, then press Check.
      </p>
      <p data-testid="bar">{bar.label}</p>
      <p>
        <button type="button" onClick={() => play(true)}>
          Hear the melody
        </button>
        <button type="button" onClick={() => play(false)}>
          Hear the bar
        </button>
      </p>
      <ol class="melody-bar" aria-label="Notes in this bar">
        {bar.beats.map((beat, i) => {
          const on = picked.includes(i);
          const result = !checked ? '' : isMelody(beat) ? 'is-melody' : on ? 'wrong' : '';
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={on}
                class={result}
                onClick={() => toggle(i)}
                aria-label={
                  beat.notes.length === 0
                    ? `Note ${i + 1}: rest`
                    : `Note ${i + 1}: ${beat.notes
                        .map((n) => `string ${n.string}, ${n.fret ? `fret ${n.fret}` : 'open'}`)
                        .join(' and ')}`
                }
              >
                <strong>{beat.notes.map((n) => n.fret).join('+') || '·'}</strong>
                <span>{beat.notes.map((n) => n.string).join('+')}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p class="roll-key">Top: the fret. Bottom: the string.</p>
      <p aria-live="polite" data-testid="answer">
        {!checked
          ? ' '
          : right
            ? 'Yes. You found every melody note.'
            : `Not quite. The melody is in notes ${melody.map((i) => i + 1).join(', ')}, marked in red.`}
      </p>
      <p>
        {checked ? (
          <button type="button" onClick={next}>
            Next bar
          </button>
        ) : (
          <button type="button" onClick={check} disabled={picked.length === 0}>
            Check
          </button>
        )}
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
