import { useEffect, useState } from 'preact/hooks';
import { pickNext } from '../lib/drills';
import { currentKey, startKey } from '../lib/key';
import type { Key } from '../lib/music/keys';
import { positions, type Position } from '../lib/music/neck';
import { scaleTones, toneAt, type ScaleName } from '../lib/music/theory';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 12;

function Drill({ musicKey, scale }: { musicKey: Key; scale: ScaleName }) {
  const tones = scaleTones(musicKey, scale);
  const all = scaleTones(musicKey, 'major');
  // Always start on the 1, so the server and the browser draw the same page.
  const [degree, setDegree] = useState('1');
  const [picked, setPicked] = useState<Position>();
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const tone = picked && toneAt(all, pitchAt(picked.string, picked.fret));
  const solved = tone?.degree === degree;

  const pick = (position: Position) => {
    if (solved) return;
    const found = toneAt(all, pitchAt(position.string, position.fret));
    setPicked(position);
    setScore((s) => ({
      right: s.right + (found?.degree === degree ? 1 : 0),
      tries: s.tries + 1,
    }));
  };

  const next = () => {
    setDegree(
      pickNext(
        tones.map((t) => t.degree),
        degree,
      ),
    );
    setPicked(undefined);
  };

  const where =
    picked && `String ${picked.string}, ${picked.fret ? `fret ${picked.fret}` : 'open'}`;

  return (
    <>
      <p>
        Tap a place where you find the <strong data-testid="ask">{degree}</strong> in {musicKey}.
      </p>
      <p aria-live="polite" data-testid="answer">
        {!picked
          ? ' '
          : solved
            ? `Yes. ${where} is ${tone.note}, the ${degree}.`
            : `No. ${where} is ${tone ? `${tone.note}, the ${tone.degree}` : 'not in this key'}. Try again.`}
      </p>
      <Neck
        marks={picked && tone ? [{ ...picked, ...tone }] : []}
        labels="notes"
        lastFret={LAST_FRET}
        targets={positions(LAST_FRET)}
        onPick={pick}
      />
      <p>
        <button type="button" onClick={next}>
          {solved ? 'Next' : 'Skip'}
        </button>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </>
  );
}

export default function FindDegree({ scale = 'major pentatonic' }: { scale?: ScaleName }) {
  useEffect(startKey, []);
  const key = currentKey.value;
  return (
    <section class="drill" aria-label="Find the degree">
      <h2>Find the degree</h2>
      {/* A new key starts the drill again. */}
      <Drill key={key} musicKey={key} scale={scale} />
    </section>
  );
}
