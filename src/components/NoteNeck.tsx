import { useState } from 'preact/hooks';
import { positions, type Mark } from '../lib/music/neck';
import { nameOf, NATURALS } from '../lib/music/notes';
import { pitchAt, type StringNumber } from '../lib/music/tuning';
import Neck from './Neck';

const SHOW = { naturals: 'Letters only', sharps: 'With sharps', flats: 'With flats' } as const;
type Show = keyof typeof SHOW;

interface Props {
  /** Only these strings get names. */
  strings?: StringNumber[];
  lastFret?: number;
  start?: Show;
}

/** The neck with the name of every note on it. */
export default function NoteNeck({
  strings = [1, 2, 3, 4, 5],
  lastFret = 12,
  start = 'sharps',
}: Props) {
  const [show, setShow] = useState<Show>(start);
  const marks: Mark[] = positions(lastFret)
    .filter((p) => strings.includes(p.string))
    .map((p) => {
      const note = nameOf(pitchAt(p.string, p.fret), show === 'flats' ? 'flats' : 'sharps');
      return { ...p, note, degree: '' };
    })
    .filter((m) => show !== 'naturals' || (NATURALS as readonly string[]).includes(m.note));

  return (
    <div>
      <fieldset class="choices">
        <legend>Note names</legend>
        {(Object.keys(SHOW) as Show[]).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="note-names"
              checked={show === value}
              onChange={() => setShow(value)}
            />
            <span>{SHOW[value]}</span>
          </label>
        ))}
      </fieldset>
      <Neck marks={marks} labels="notes" lastFret={lastFret} />
    </div>
  );
}
