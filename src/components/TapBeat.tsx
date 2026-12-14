import { useEffect, useRef, useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { pitchAt, type StringNumber } from '../lib/music/tuning';
import {
  beatLength,
  chopCounts,
  judge,
  nearestBeat,
  nearestCount,
  nearestPickup,
  summary,
  type Tap,
} from '../lib/rhythm';

/** Bars you tap, after one bar of count-in. */
const BARS = 4;
const HIGH = pitchAt(5, 0);
const LOW = pitchAt(1, 0);

/** Forward rolls on a G chord, as strings. Eight notes fill 4/4, and six fill 3/4. */
const ROLLS: Record<3 | 4, StringNumber[]> = {
  4: [3, 2, 1, 5, 3, 2, 1, 5],
  3: [3, 2, 1, 5, 2, 1],
};

/** A low G, like a bass player, under the chops. */
const BASS = 43;

type State = 'idle' | 'count-in' | 'tapping' | 'done';

interface Props {
  /**
   * click: one note on each beat. roll: a forward roll, with the beat inside it.
   * chop: a bass note on the strong beats. You tap the off-beats in between, like a vamp.
   * pickup: a click on every beat. You tap once a bar, on the "and" after the last beat, where a
   * kickoff's pickup notes start.
   */
  sound?: 'click' | 'roll' | 'chop' | 'pickup';
  start?: 3 | 4;
}

const TITLES = { chop: 'Chop on the off-beat', pickup: 'Start on the pickup' } as const;

/** Plays a steady beat. You tap along, and it tells you how close you were. */
export default function TapBeat({ sound = 'click', start = 4 }: Props) {
  const chop = sound === 'chop';
  const pickup = sound === 'pickup';
  const title = chop || pickup ? TITLES[sound] : 'Tap the beat';
  const [perBar, setPerBar] = useState<3 | 4>(start);
  const [tempo, setTempo] = useState(80);
  const [state, setState] = useState<State>('idle');
  const [beat, setBeat] = useState(-1);
  const [taps, setTaps] = useState<Tap[]>([]);
  const [last, setLast] = useState('');
  const run = useRef({ start: 0, frame: 0 });

  const length = beatLength(tempo);
  const total = (BARS + 1) * perBar;

  useEffect(() => () => cancelAnimationFrame(run.current.frame), []);

  const go = () => {
    cancelAnimationFrame(run.current.frame);
    const begin = audioNow() + 0.3;
    run.current.start = begin;
    for (let i = 0; i < total; i++) {
      const at = begin + i * length;
      const countIn = i < perBar;
      if (sound === 'click' || pickup || countIn) {
        pluckAt(i % perBar === 0 ? HIGH : LOW, at, i % perBar === 0 ? 0.3 : 0.18);
      }
      if (chop && !countIn && !chopCounts(perBar).includes((i % perBar) + 1)) {
        pluckAt(BASS, at, 0.35);
      }
      if (sound === 'roll' && !countIn && i % perBar === 0) {
        const roll = ROLLS[perBar];
        const step = (length * perBar) / roll.length;
        roll.forEach((string, n) =>
          pluckAt(pitchAt(string, 0), at + n * step, n % 2 ? 0.14 : 0.22),
        );
      }
    }
    setTaps([]);
    setLast('');
    setState('count-in');
    const tick = () => {
      const now = audioNow();
      const current = Math.floor((now - begin) / length);
      if (current >= total + 1) {
        setState('done');
        setBeat(-1);
        return;
      }
      setBeat(current);
      setState(current < perBar ? 'count-in' : 'tapping');
      run.current.frame = requestAnimationFrame(tick);
    };
    run.current.frame = requestAnimationFrame(tick);
  };

  const tap = () => {
    if (pickup) {
      // The first pickup comes at the end of the count-in, so taps count from then on.
      if (state !== 'count-in' && state !== 'tapping') return;
      const found = nearestPickup(audioNow(), run.current.start, length, perBar);
      if (found.beat >= BARS) return;
      setTaps((t) => [...t, found]);
      setLast(judge(found.offset));
      return;
    }
    if (state !== 'tapping') return;
    const found = chop
      ? nearestCount(audioNow(), run.current.start, length, perBar, chopCounts(perBar))
      : nearestBeat(audioNow(), run.current.start, length);
    if (found.beat < perBar || found.beat >= total) return;
    setTaps((t) => [...t, found]);
    setLast(judge(found.offset));
  };

  const count = beat >= 0 ? (beat % perBar) + 1 : 0;

  return (
    <section class="drill" aria-label={title} data-state={state}>
      <h2>{title}</h2>
      {pickup ? (
        <p>
          Press Start, and count along: {perBar === 4 ? '1 2 3 4' : '1 2 3'}. Tap the big button, or
          press Space on it, on the "and" right after {perBar}, half a beat before the next 1. Do it
          once in every bar, for {BARS} bars. That is where a kickoff's pickup notes start.
        </p>
      ) : chop ? (
        <p>
          Press Start. The first bar counts you in. Then a bass note plays on{' '}
          {perBar === 4 ? '1 and 3' : '1'}. Tap the big button, or press Space on it, in the gaps:
          on {perBar === 4 ? '2 and 4' : '2 and 3'}, for {BARS} bars. That is where your vamp goes.
        </p>
      ) : (
        <p>
          Press Start. The first bar counts you in. Then tap the big button, or press Space on it,
          on every beat for {BARS} bars.
          {sound === 'roll' && ' The roll plays two notes for each beat, so tap every other note.'}
        </p>
      )}
      <fieldset class="choices">
        <legend>Beats in a bar</legend>
        {([4, 3] as const).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="beats"
              checked={perBar === value}
              disabled={state === 'count-in' || state === 'tapping'}
              onChange={() => setPerBar(value)}
            />
            <span>{value === 4 ? '4/4' : '3/4'}</span>
          </label>
        ))}
      </fieldset>
      <p>
        <label>
          Speed{' '}
          <select
            value={tempo}
            onChange={(e) => setTempo(Number(e.currentTarget.value))}
            disabled={state === 'count-in' || state === 'tapping'}
          >
            {[60, 80, 100, 120].map((t) => (
              <option key={t} value={t}>
                {t} beats a minute
              </option>
            ))}
          </select>
        </label>
      </p>
      <ol class="beats" aria-hidden="true">
        {Array.from({ length: perBar }, (_, i) => (
          <li
            key={i}
            class={[
              count === i + 1 ? 'lit' : '',
              chop && chopCounts(perBar).includes(i + 1) ? 'chop' : '',
            ].join(' ')}
          >
            {i + 1}
          </li>
        ))}
      </ol>
      <p>
        <button type="button" onClick={go} disabled={state === 'count-in' || state === 'tapping'}>
          {state === 'idle' ? 'Start' : 'Again'}
        </button>
        <button type="button" class="tap" onClick={tap} disabled={state === 'idle'}>
          Tap
        </button>
      </p>
      <p aria-live="polite" data-testid="answer">
        {state === 'count-in' && !last
          ? 'Listen. Count along.'
          : state === 'done'
            ? summary(taps)
            : last || ' '}
      </p>
    </section>
  );
}
