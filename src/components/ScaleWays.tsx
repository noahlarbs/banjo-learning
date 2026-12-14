import { useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { G_SCALE_WAYS, type Way } from '../lib/music/fingerings';
import { nameOf } from '../lib/music/notes';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 9;
/** Eighth notes at 90 beats a minute. */
const STEP = 60 / 90 / 2;

/** The same G scale three ways: the neck draws each one as a numbered path, and plays it. */
export default function ScaleWays({ start = 'melodic' }: { start?: Way }) {
  const [way, setWay] = useState<Way>(start);
  const [ring, setRing] = useState(true);
  const { steps, about } = G_SCALE_WAYS[way];

  const play = () => {
    const begin = audioNow() + 0.1;
    steps.forEach((s, i) =>
      pluckAt(pitchAt(s.string, s.fret), begin + i * STEP, 0.22, ring ? undefined : STEP * 0.9),
    );
  };

  return (
    <section class="scale-ways" aria-label="One scale, three ways">
      <h2>One scale, three ways</h2>
      <fieldset class="choices">
        <legend>Style</legend>
        {(Object.keys(G_SCALE_WAYS) as Way[]).map((value) => (
          <label key={value}>
            <input type="radio" name="way" checked={way === value} onChange={() => setWay(value)} />
            <span>{G_SCALE_WAYS[value].name}</span>
          </label>
        ))}
      </fieldset>
      <p data-testid="way">{about}</p>
      <p>
        <button type="button" onClick={play}>
          Play it
        </button>{' '}
        <label>
          <input type="checkbox" checked={ring} onChange={() => setRing(!ring)} /> Let it ring
        </label>
      </p>
      <Neck
        marks={steps.map((s, i) => ({
          string: s.string,
          fret: s.fret,
          note: String(i + 1),
          degree: i === 0 || i === steps.length - 1 ? '1' : '',
        }))}
        labels="notes"
        lastFret={LAST_FRET}
      />
      <ol class="roll-strip" aria-label={`${G_SCALE_WAYS[way].name}: the notes in order`}>
        {steps.map((s, i) => (
          <li
            key={i}
            aria-label={`${i + 1}: ${nameOf(pitchAt(s.string, s.fret))}, string ${s.string}`}
          >
            <strong>{s.finger}</strong>
            <span>
              {s.fret}/{s.string}
            </span>
          </li>
        ))}
      </ol>
      <p class="roll-key">
        The numbers on the neck are the order you play the notes. In the strip, the top is the
        finger, and the bottom is fret/string.
      </p>
    </section>
  );
}
