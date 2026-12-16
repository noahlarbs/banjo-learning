import { useEffect, useState } from 'preact/hooks';
import { currentKey, startKey } from '../lib/key';
import type { Key } from '../lib/music/keys';
import { markNeck } from '../lib/music/neck';
import {
  chordOfDegree,
  scaleLabel,
  scaleTones,
  type DegreeNumber,
  type ScaleName,
} from '../lib/music/theory';
import Neck, { type Labels } from './Neck';

const VIEWS = {
  'major pentatonic': 'Major pentatonic',
  major: 'Major scale',
  minor: 'Minor scale',
  'minor pentatonic': 'Minor pentatonic',
  mixolydian: 'Mixolydian mode',
  dorian: 'Dorian mode',
  '1': '1 chord',
  '2': '2 chord (minor)',
  '3': '3 chord (minor)',
  '4': '4 chord',
  '5': '5 chord',
  '6': '6 chord (minor)',
} as const;

const CHORD_VIEWS = ['1', '2', '3', '4', '5', '6'];

export type View = keyof typeof VIEWS;

interface Props {
  start?: View;
  /** A fixed root note. Without it, the neck follows the page's key. */
  root?: Key;
}

export default function NeckExplorer({ start = 'major pentatonic', root }: Props) {
  const [view, setView] = useState<View>(start);
  const [labels, setLabels] = useState<Labels>('notes');
  useEffect(startKey, []);

  const key = root ?? currentKey.value;
  const chord = CHORD_VIEWS.includes(view);
  const shown = chord
    ? chordOfDegree(key, Number(view) as DegreeNumber)
    : { name: key, tones: scaleTones(key, view as ScaleName) };
  const title = chord
    ? `${shown.name} chord, the ${view} chord in ${key}`
    : `${key} ${view === 'major' ? 'major scale' : view === 'minor' ? 'minor scale' : scaleLabel(view as ScaleName)}`;

  return (
    <div>
      <label>
        Show{' '}
        <select value={view} onChange={(e) => setView(e.currentTarget.value as View)}>
          {Object.entries(VIEWS).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <fieldset class="choices">
        <legend>Labels</legend>
        {(['notes', 'degrees'] as const).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="labels"
              checked={labels === value}
              onChange={() => setLabels(value)}
            />
            <span>{value === 'notes' ? 'Notes' : 'Degrees'}</span>
          </label>
        ))}
      </fieldset>
      <h2>{title}</h2>
      <p data-testid="tones">
        Notes: {shown.tones.map((t) => t.note).join(' ')}. Degrees:{' '}
        {shown.tones.map((t) => t.degree).join(' ')}.
      </p>
      <Neck marks={markNeck(shown.tones, 12)} labels={labels} />
    </div>
  );
}
