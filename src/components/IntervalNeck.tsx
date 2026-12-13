import { useState } from 'preact/hooks';
import { Note } from 'tonal';
import { INTERVALS } from '../lib/music/intervals';
import { positions, type Mark } from '../lib/music/neck';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LABELS = { steps: 'Half steps', names: 'Names' } as const;
type Label = keyof typeof LABELS;

interface Props {
  /** The note every interval is measured from. */
  root?: string;
  /** Only show these intervals, in half steps. Leave out to show all. */
  only?: number[];
  start?: Label;
}

/** The neck, with each note labeled by how far it is above the root note. */
export default function IntervalNeck({ root = 'G', only, start = 'steps' }: Props) {
  const [label, setLabel] = useState<Label>(start);
  const chroma = Note.chroma(root)!;
  const marks: Mark[] = positions(12).flatMap((p) => {
    const steps = (((pitchAt(p.string, p.fret) - chroma) % 12) + 12) % 12;
    if (only && steps !== 0 && !only.includes(steps)) return [];
    const text = steps === 0 ? root : label === 'steps' ? String(steps) : INTERVALS[steps]!.short;
    return [{ ...p, note: text, degree: steps === 0 ? '1' : '' }];
  });

  return (
    <div>
      <fieldset class="choices">
        <legend>Label each note by</legend>
        {(Object.keys(LABELS) as Label[]).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="interval-labels"
              checked={label === value}
              onChange={() => setLabel(value)}
            />
            <span>{LABELS[value]}</span>
          </label>
        ))}
      </fieldset>
      <p>
        The dark notes are {root}. Every other note shows how far it is above the nearest {root}{' '}
        below it.
      </p>
      <Neck marks={marks} labels="notes" />
    </div>
  );
}
