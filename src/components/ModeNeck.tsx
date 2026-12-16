import { useState } from 'preact/hooks';
import type { Key } from '../lib/music/keys';
import { markNeck } from '../lib/music/neck';
import { MODES, scaleLabel, scaleTones, type Mode } from '../lib/music/theory';
import Neck, { type Labels } from './Neck';

/** G major's notes, one root per mode. */
const ROOTS = scaleTones('G', 'major').map((t) => t.note as Key);

/** The seven modes as G major started on each degree. The notes never change; the root does. */
export default function ModeNeck({ start = 'mixolydian' }: { start?: Mode }) {
  const [mode, setMode] = useState<Mode>(start);
  const [labels, setLabels] = useState<Labels>('degrees');
  const root = ROOTS[MODES.indexOf(mode)]!;
  const tones = scaleTones(root, mode);

  return (
    <section class="mode-neck" aria-label="Seven modes">
      <h2>Seven modes, one set of notes</h2>
      <fieldset class="choices">
        <legend>Mode</legend>
        {MODES.map((value, i) => (
          <label key={value}>
            <input
              type="radio"
              name="mode"
              checked={mode === value}
              onChange={() => setMode(value)}
            />
            <span>{`${ROOTS[i]} ${scaleLabel(value)}`}</span>
          </label>
        ))}
      </fieldset>
      <fieldset class="choices">
        <legend>Labels</legend>
        {(['degrees', 'notes'] as const).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="mode-labels"
              checked={labels === value}
              onChange={() => setLabels(value)}
            />
            <span>{value === 'notes' ? 'Notes' : 'Degrees'}</span>
          </label>
        ))}
      </fieldset>
      <p data-testid="mode">
        {`${root} ${scaleLabel(mode)}: ${tones.map((t) => t.note).join(' ')}. Degrees: ${tones
          .map((t) => t.degree)
          .join(' ')}. The same notes as G major, with ${root} as the root note.`}
      </p>
      <Neck marks={markNeck(tones, 12)} labels={labels} />
    </section>
  );
}
