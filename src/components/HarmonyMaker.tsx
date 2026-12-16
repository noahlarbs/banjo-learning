import { useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { HARMONIES, harmonize, intervalName, noteName, type Harmony } from '../lib/music/harmony';
import { PHRASES, type PhraseName } from '../lib/music/phrases';

/** Seconds per beat: 90 beats a minute. */
const BEAT = 60 / 90;

type Part = 'melody' | 'harmony' | 'both';

interface Props {
  phrase?: PhraseName;
  start?: Harmony;
}

/** Pick a tune and a harmony. See each pair of notes, and hear the melody, the harmony, or both. */
export default function HarmonyMaker({ phrase: first = 'twinkle', start = 'third above' }: Props) {
  const [name, setName] = useState<PhraseName>(first);
  const [kind, setKind] = useState<Harmony>(start);
  const [playing, setPlaying] = useState<Part | null>(null);

  const phrase = PHRASES[name];
  const harmony = harmonize(phrase.notes, 'G', kind);

  const play = (part: Part) => {
    let at = audioNow() + 0.05;
    phrase.notes.forEach((m, i) => {
      const length = phrase.beats[i]! * BEAT;
      if (part !== 'harmony') pluckAt(m, at, 0.22, length * 0.95);
      if (part !== 'melody') pluckAt(harmony[i]!, at, 0.18, length * 0.95);
      at += length;
    });
    setPlaying(part);
  };

  return (
    <section class="drill" aria-label="Harmony maker">
      <h2>Harmony maker</h2>
      <p>
        Pick a tune and a harmony. Each melody note gets a harmony note, kept inside the key of G.
        Play the melody, then the harmony alone, then both. Try to sing one while it plays the
        other.
      </p>
      <div class="controls">
        <label>
          Tune{' '}
          <select value={name} onChange={(e) => setName(e.currentTarget.value as PhraseName)}>
            {(Object.keys(PHRASES) as PhraseName[]).map((p) => (
              <option key={p} value={p}>
                {PHRASES[p].title}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          Harmony{' '}
          <select value={kind} onChange={(e) => setKind(e.currentTarget.value as Harmony)}>
            {HARMONIES.map((h) => (
              <option key={h} value={h}>
                a {h}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p class="choices">
        <button type="button" onClick={() => play('melody')}>
          Play the melody
        </button>{' '}
        <button type="button" onClick={() => play('harmony')}>
          Play the harmony
        </button>{' '}
        <button type="button" onClick={() => play('both')}>
          Play both
        </button>
      </p>
      <table data-testid="pairs">
        <thead>
          <tr>
            <th scope="col">Melody</th>
            <th scope="col">Harmony</th>
            <th scope="col">Interval</th>
          </tr>
        </thead>
        <tbody>
          {phrase.notes.map((m, i) => (
            <tr key={i}>
              <td>{noteName(m, 'G')}</td>
              <td>{noteName(harmony[i]!, 'G')}</td>
              <td>{intervalName(Math.min(m, harmony[i]!), Math.max(m, harmony[i]!))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p aria-live="polite" data-testid="answer">
        {playing ? `Playing ${playing === 'both' ? 'both parts' : `the ${playing}`}.` : ' '}
      </p>
    </section>
  );
}
