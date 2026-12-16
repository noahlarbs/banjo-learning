import { useEffect, useRef, useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { barAt, voiceChord } from '../lib/changes';
import { SOLO_VIEWS, scoreBars, soloTones, type SoloView } from '../lib/music/improv';
import { markNeck, positions, type Position } from '../lib/music/neck';
import { pitchAt } from '../lib/music/tuning';
import { beatLength } from '../lib/rhythm';
import Neck, { type Labels } from './Neck';

type Mode = 'jam' | 'target';
type State = 'idle' | 'count-in' | 'playing' | 'done';

const LAST_FRET = 12;
const ALL = positions(LAST_FRET);

interface Props {
  /** The chord chart, one chord a bar. It loops in jam mode. */
  chart?: string[];
  /** The key, for the blues notes. */
  songKey?: string;
  start?: SoloView;
}

/**
 * A band plays a chord chart. The neck lights the notes that fit the chord of each bar, and you
 * tap the neck to play along. In target mode, it scores whether you hit chord notes.
 */
export default function PracticeRoom({
  chart = ['G', 'G', 'C', 'C', 'G', 'G', 'D', 'G'],
  songKey = 'G',
  start = 'chord notes',
}: Props) {
  const [view, setView] = useState<SoloView>(start);
  const [labels, setLabels] = useState<Labels>('degrees');
  const [mode, setMode] = useState<Mode>('jam');
  const [tempo, setTempo] = useState(90);
  const [state, setState] = useState<State>('idle');
  const [bar, setBar] = useState(-1);
  const [taps, setTaps] = useState<{ bar: number; midi: number }[]>([]);
  const run = useRef({ start: 0, frame: 0, scheduled: 0, mode: 'jam' as Mode });

  const perBar = 4;
  const beat = beatLength(tempo);
  const barLength = beat * perBar;
  useEffect(() => () => cancelAnimationFrame(run.current.frame), []);

  /** Schedules one bar of the band: a bass note on beat 1, a light strum on the others. */
  const playBar = (index: number) => {
    const notes = voiceChord(chart[index % chart.length]!);
    const at = run.current.start + index * barLength;
    for (let i = 0; i < perBar; i++) {
      if (i === 0) pluckAt(notes[0]! - 12, at, 0.3);
      else notes.slice(1).forEach((m, n) => pluckAt(m, at + i * beat + n * 0.015, 0.08));
    }
  };

  const stop = () => {
    cancelAnimationFrame(run.current.frame);
    setState(run.current.mode === 'target' ? 'done' : 'idle');
    setBar(-1);
  };

  const go = () => {
    cancelAnimationFrame(run.current.frame);
    const begin = audioNow() + 0.3;
    for (let i = 0; i < perBar; i++) {
      pluckAt(i === 0 ? pitchAt(5, 0) : pitchAt(1, 0), begin + i * beat, 0.2);
    }
    run.current = { start: begin + barLength, frame: 0, scheduled: 0, mode };
    setTaps([]);
    setState('count-in');
    const tick = () => {
      const now = audioNow();
      // Keep about a second of music scheduled ahead.
      while (
        run.current.start + run.current.scheduled * barLength < now + 1 &&
        (mode === 'jam' || run.current.scheduled < chart.length)
      ) {
        playBar(run.current.scheduled);
        run.current.scheduled += 1;
      }
      const at = barAt(now, run.current.start, barLength);
      if (mode === 'target' && at !== undefined && at >= chart.length) {
        stop();
        return;
      }
      setBar(at ?? -1);
      setState(at === undefined ? 'count-in' : 'playing');
      run.current.frame = requestAnimationFrame(tick);
    };
    run.current.frame = requestAnimationFrame(tick);
  };

  const pick = ({ string, fret }: Position) => {
    const midi = pitchAt(string, fret);
    pluckAt(midi, audioNow(), 0.3);
    if (state !== 'playing' || mode !== 'target') return;
    const at = barAt(audioNow(), run.current.start, barLength);
    if (at !== undefined && at < chart.length) setTaps((t) => [...t, { bar: at, midi }]);
  };

  const busy = state === 'count-in' || state === 'playing';
  const chord = chart[Math.max(bar, 0) % chart.length]!;
  const marks = markNeck(soloTones(view, chord, songKey), LAST_FRET);
  const results = scoreBars(chart, taps);
  const right = results.filter((r) => r === 'right').length;

  return (
    <section class="drill" aria-label="Practice room" data-state={state} data-chord={chord}>
      <h2>Practice room</h2>
      <p>
        Press Start. A band plays the chords below. The neck lights the notes that fit each chord,
        and changes with the chords. Tap the neck to play. In target mode, the band plays the chart
        once, and each bar scores if every note you tap is in its chord.
      </p>
      <div class="controls">
        <label>
          Light up{' '}
          <select value={view} onChange={(e) => setView(e.currentTarget.value as SoloView)}>
            {SOLO_VIEWS.map((v) => (
              <option key={v} value={v}>
                {v === 'blues' ? `blues notes in ${songKey}` : v}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          Show{' '}
          <select value={labels} onChange={(e) => setLabels(e.currentTarget.value as Labels)}>
            <option value="degrees">degrees</option>
            <option value="notes">note names</option>
          </select>
        </label>{' '}
        <label>
          Mode{' '}
          <select
            value={mode}
            disabled={busy}
            onChange={(e) => setMode(e.currentTarget.value as Mode)}
          >
            <option value="jam">jam: loop until you stop</option>
            <option value="target">target the chord notes</option>
          </select>
        </label>{' '}
        <label>
          Speed{' '}
          <select
            value={tempo}
            disabled={busy}
            onChange={(e) => setTempo(Number(e.currentTarget.value))}
          >
            {[70, 90, 110].map((t) => (
              <option key={t} value={t}>
                {t} beats a minute
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>
        {busy ? (
          <button type="button" onClick={stop}>
            Stop
          </button>
        ) : (
          <button type="button" onClick={go}>
            Start
          </button>
        )}
      </p>
      <ol class="chart" aria-label="Bars">
        {chart.map((c, i) => {
          const mark = mode === 'target' && state === 'done' ? results[i] : '';
          return (
            <li key={i} class={[mark, i === bar % chart.length ? 'now' : ''].join(' ')}>
              <span>{c}</span>
            </li>
          );
        })}
      </ol>
      <Neck marks={marks} labels={labels} lastFret={LAST_FRET} targets={ALL} onPick={pick} />
      <p aria-live="polite" data-testid="answer">
        {state === 'count-in'
          ? 'Listen. Count along.'
          : state === 'playing'
            ? `Bar ${(bar % chart.length) + 1} of ${chart.length}: ${chord}.`
            : state === 'done'
              ? `${right} of ${chart.length} bars hit only chord notes.`
              : `Lit now: the ${view === 'blues' ? `blues notes in ${songKey}` : `${view} of ${chord}`}.`}
      </p>
    </section>
  );
}
