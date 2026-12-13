import { useEffect, useRef, useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { barAt, makeProgression, voiceChord } from '../lib/changes';
import { pitchAt } from '../lib/music/tuning';
import { beatLength } from '../lib/rhythm';

const BARS = 8;

type State = 'idle' | 'count-in' | 'playing' | 'done';

interface Props {
  /** The chords it can play. The first one is home: the chart starts and ends on it. */
  chords?: string[];
  perBar?: 3 | 4;
}

/** Plays a chord chart, one chord a bar. You tap the chord you hear, in each bar. */
export default function FollowChanges({ chords = ['G', 'C', 'D'], perBar = 4 }: Props) {
  const [tempo, setTempo] = useState(100);
  const [state, setState] = useState<State>('idle');
  const [chart, setChart] = useState<string[]>([]);
  const [answers, setAnswers] = useState<(string | undefined)[]>([]);
  const [bar, setBar] = useState(-1);
  const run = useRef({ start: 0, frame: 0 });

  const barLength = beatLength(tempo) * perBar;
  useEffect(() => () => cancelAnimationFrame(run.current.frame), []);

  const go = () => {
    cancelAnimationFrame(run.current.frame);
    const next = makeProgression(chords, BARS);
    const beat = beatLength(tempo);
    const begin = audioNow() + 0.3;
    // One bar of clicks to count in, then the chart.
    for (let i = 0; i < perBar; i++) {
      pluckAt(i === 0 ? pitchAt(5, 0) : pitchAt(1, 0), begin + i * beat, 0.2);
    }
    const start = begin + barLength;
    next.forEach((chord, b) => {
      const notes = voiceChord(chord);
      for (let i = 0; i < perBar; i++) {
        const at = start + b * barLength + i * beat;
        // A bass note on beat 1, then a light strum on the other beats.
        if (i === 0) pluckAt(notes[0]! - 12, at, 0.35);
        else notes.slice(1).forEach((m, n) => pluckAt(m, at + n * 0.015, 0.1));
      }
    });
    run.current.start = start;
    setChart(next);
    setAnswers([]);
    setState('count-in');
    const tick = () => {
      const now = barAt(audioNow(), start, barLength);
      if (now !== undefined && now >= BARS) {
        setState('done');
        setBar(-1);
        return;
      }
      setBar(now ?? -1);
      setState(now === undefined ? 'count-in' : 'playing');
      run.current.frame = requestAnimationFrame(tick);
    };
    run.current.frame = requestAnimationFrame(tick);
  };

  const answer = (chord: string) => {
    if (state !== 'playing') return;
    const now = barAt(audioNow(), run.current.start, barLength);
    if (now === undefined || now >= BARS) return;
    setAnswers((a) => {
      const copy = [...a];
      copy[now] = chord;
      return copy;
    });
  };

  const right = chart.filter((c, i) => answers[i] === c).length;
  const busy = state === 'count-in' || state === 'playing';

  return (
    <section class="drill" aria-label="Follow the changes" data-state={state}>
      <h2>Follow the changes</h2>
      <p>
        Press Start. After one bar of count-in, a band plays {BARS} bars, one chord a bar. It starts
        and ends on {chords[0]}. In each bar, tap the chord you hear. Listen to the bass note on
        beat 1.
      </p>
      <p>
        <label>
          Speed{' '}
          <select
            value={tempo}
            disabled={busy}
            onChange={(e) => setTempo(Number(e.currentTarget.value))}
          >
            {[80, 100, 120].map((t) => (
              <option key={t} value={t}>
                {t} beats a minute
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <button type="button" onClick={go} disabled={busy}>
          {state === 'idle' ? 'Start' : 'Again'}
        </button>
      </p>
      <div class="choices" role="group" aria-label="Chords">
        {chords.map((chord) => (
          <button
            key={chord}
            type="button"
            class="tap"
            disabled={state !== 'playing'}
            onClick={() => answer(chord)}
          >
            {chord}
          </button>
        ))}
      </div>
      <ol class="chart" aria-label="Bars">
        {Array.from({ length: BARS }, (_, i) => {
          const done = state === 'done' || i < bar;
          const mark = !done ? '' : answers[i] === chart[i] ? 'right' : 'wrong';
          return (
            <li key={i} class={[mark, i === bar ? 'now' : ''].join(' ')}>
              <span>{done ? chart[i] : i === bar ? (answers[i] ?? '?') : ''}</span>
              {done && answers[i] !== chart[i] && (
                <small>{answers[i] ? `you: ${answers[i]}` : 'no tap'}</small>
              )}
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" data-testid="answer">
        {state === 'count-in'
          ? 'Listen. Count along.'
          : state === 'playing'
            ? `Bar ${bar + 1} of ${BARS}.`
            : state === 'done'
              ? `${right} of ${BARS} bars right.`
              : ' '}
      </p>
    </section>
  );
}
