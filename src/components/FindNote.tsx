import { useState } from 'preact/hooks';
import { pickNext } from '../lib/drills';
import { positions, type Position } from '../lib/music/neck';
import { ALL_NAMES, isNote, nameOf, namesOf, otherName } from '../lib/music/notes';
import { pitchAt, type StringNumber } from '../lib/music/tuning';
import Neck from './Neck';

/** Tab has one line for each string, with the 1st string on top. */
const LINE = ['', 'top line', '2nd line', '3rd line', '4th line', 'bottom line'];

interface Props {
  /** The strings you may tap. */
  strings?: StringNumber[];
  lastFret?: number;
  /** The lowest fret you may tap. Above 0, open strings are left out, as in a closed box. */
  firstFret?: number;
  /** The names it asks for. */
  names?: readonly string[];
  /** The first name it asks. The server and the browser must draw the same page. */
  start?: string;
}

/** Shows a note name. You tap a place on the neck where it sounds. */
export default function FindNote({
  strings = [1, 2, 3, 4, 5],
  lastFret = 12,
  firstFret = 0,
  names = ALL_NAMES,
  start = 'G',
}: Props) {
  const [asked, setAsked] = useState(start);
  const [picked, setPicked] = useState<Position>();
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const pitch = picked && pitchAt(picked.string, picked.fret);
  const solved = pitch !== undefined && isNote(asked, pitch);

  const pick = (position: Position) => {
    if (solved) return;
    setPicked(position);
    const right = isNote(asked, pitchAt(position.string, position.fret));
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
  };

  const next = () => {
    setAsked(pickNext(names, asked));
    setPicked(undefined);
  };

  const where =
    picked && `String ${picked.string}, ${picked.fret ? `fret ${picked.fret}` : 'open'}`;
  const tab = picked && `In tab, that is a ${picked.fret} on the ${LINE[picked.string]}.`;
  const twin = otherName(asked);
  const other = twin ? ` ${asked} and ${twin} are two names for one note.` : '';

  return (
    <section class="drill" aria-label="Find the note">
      <h2>Find the note</h2>
      <p>
        Tap a place where you find <strong data-testid="ask">{asked}</strong>.
      </p>
      <p aria-live="polite" data-testid="answer">
        {pitch === undefined
          ? ' '
          : solved
            ? `Yes. ${where} is ${asked}.${other} ${tab}`
            : `No. ${where} is ${namesOf(pitch)}. Try again.`}
      </p>
      <Neck
        marks={
          picked && pitch !== undefined
            ? [{ ...picked, note: solved ? asked : nameOf(pitch), degree: '' }]
            : []
        }
        labels="notes"
        lastFret={lastFret}
        targets={positions(lastFret).filter(
          (p) => strings.includes(p.string) && p.fret >= firstFret,
        )}
        onPick={pick}
      />
      <p>
        <button type="button" onClick={next}>
          {solved ? 'Next' : 'Skip'}
        </button>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
