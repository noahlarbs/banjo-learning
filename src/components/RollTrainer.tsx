import { useEffect, useRef, useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { nameOf } from '../lib/music/notes';
import { pitchAt, type StringNumber } from '../lib/music/tuning';
import { beatLength } from '../lib/rhythm';
import { CHORD_FRETS, onBeat, ROLL_NAMES, ROLLS, type RollName } from '../lib/rolls';
import Neck from './Neck';

type Chord = keyof typeof CHORD_FRETS;

/** How far ahead to schedule notes, in seconds. */
const LOOKAHEAD = 0.12;

interface Props {
  start?: RollName;
  /** Offer G, C, and D chords. Otherwise the roll is on open strings, a G chord. */
  chords?: boolean;
}

/** The notes of a roll over a chord. Over D, the thumb moves off the 5th string, whose G clashes. */
export function rollNotes(roll: RollName, chord: Chord) {
  return ROLLS[roll].strings.map((s, i) => {
    const string = (chord === 'D' && s === 5 ? 4 : s) as StringNumber;
    return { string, fret: CHORD_FRETS[chord][string], finger: ROLLS[roll].fingers[i]! };
  });
}

/** Plays a roll in a loop and lights each note as it sounds, with the finger that plays it. */
export default function RollTrainer({ start = 'forward', chords = false }: Props) {
  const [roll, setRoll] = useState<RollName>(start);
  const [chord, setChord] = useState<Chord>('G');
  const [tempo, setTempo] = useState(80);
  const [now, setNow] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const run = useRef({ start: 0, next: 0, frame: 0 });
  const settings = useRef({ roll, chord, tempo });
  settings.current = { roll, chord, tempo };

  const notes = rollNotes(roll, chord);

  useEffect(() => () => cancelAnimationFrame(run.current.frame), []);

  const stop = () => {
    cancelAnimationFrame(run.current.frame);
    setPlaying(false);
    setNow(-1);
  };

  const play = () => {
    const begin = audioNow() + 0.15;
    run.current.start = begin;
    run.current.next = 0;
    setPlaying(true);
    const tick = () => {
      const { roll: r, chord: c, tempo: t } = settings.current;
      const step = beatLength(t) / 2;
      const time = audioNow();
      // Schedule the notes that are about to sound.
      while (begin + run.current.next * step < time + LOOKAHEAD) {
        const i = run.current.next % 8;
        const note = rollNotes(r, c)[i]!;
        pluckAt(
          pitchAt(note.string, note.fret),
          begin + run.current.next * step,
          onBeat(i) ? 0.24 : 0.14,
        );
        run.current.next++;
      }
      setNow(time < begin ? -1 : Math.floor((time - begin) / step) % 8);
      run.current.frame = requestAnimationFrame(tick);
    };
    run.current.frame = requestAnimationFrame(tick);
  };

  const current = now >= 0 ? notes[now] : undefined;

  return (
    <section
      class="roll-trainer"
      aria-label="Roll trainer"
      data-playing={playing ? 'yes' : undefined}
    >
      <h2>Roll trainer</h2>
      <fieldset class="choices">
        <legend>Roll</legend>
        {ROLL_NAMES.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="roll"
              checked={roll === value}
              onChange={() => setRoll(value)}
            />
            <span>{ROLLS[value].name.replace(' roll', '')}</span>
          </label>
        ))}
      </fieldset>
      {chords && (
        <fieldset class="choices">
          <legend>Chord</legend>
          {(Object.keys(CHORD_FRETS) as Chord[]).map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="roll-chord"
                checked={chord === value}
                onChange={() => setChord(value)}
              />
              <span>{value}</span>
            </label>
          ))}
        </fieldset>
      )}
      <p>
        <label>
          Speed{' '}
          <select value={tempo} onChange={(e) => setTempo(Number(e.currentTarget.value))}>
            {[60, 80, 100, 120].map((t) => (
              <option key={t} value={t}>
                {t} beats a minute
              </option>
            ))}
          </select>
        </label>{' '}
        <button type="button" onClick={playing ? stop : play}>
          {playing ? 'Stop' : 'Play'}
        </button>
      </p>
      <ol class="roll-strip" aria-label={`${ROLLS[roll].name} over ${chord}`}>
        {notes.map((note, i) => (
          <li
            key={i}
            class={[now === i ? 'lit' : '', onBeat(i) ? 'beat' : ''].join(' ')}
            aria-label={`${note.finger === 'T' ? 'Thumb' : note.finger === 'I' ? 'Index' : 'Middle'}, string ${note.string}`}
          >
            <strong>{note.finger}</strong>
            <span>{note.string}</span>
          </li>
        ))}
      </ol>
      <p class="roll-key">
        Top: the finger (T thumb, I index, M middle). Bottom: the string. Bold boxes fall on the
        beat.
      </p>
      <Neck
        marks={
          current
            ? [
                {
                  string: current.string,
                  fret: current.fret,
                  note: current.finger,
                  degree: onBeat(now) ? '1' : '',
                },
              ]
            : notes
                .filter((n, i, all) => all.findIndex((m) => m.string === n.string) === i)
                .map((n) => ({
                  string: n.string,
                  fret: n.fret,
                  note: nameOf(pitchAt(n.string, n.fret)),
                  degree: '',
                }))
        }
        labels="notes"
        lastFret={5}
      />
    </section>
  );
}
