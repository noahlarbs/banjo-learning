import { useState } from 'preact/hooks';
import { audioNow, pluckAt, strum } from '../lib/audio/pluck';
import { voiceChord } from '../lib/changes';
import { pickNext } from '../lib/drills';
import type { Key } from '../lib/music/keys';
import { positions, type Position } from '../lib/music/neck';
import { isNote, nameOf } from '../lib/music/notes';
import { chordInKey } from '../lib/music/theory';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 12;

const where = (p: Position) => `String ${p.string}, ${p.fret ? `fret ${p.fret}` : 'open'}`;

/**
 * Plays 1 4 5 1 in a key you are not told. You tap notes on the neck, and each one sounds. Find the
 * one that sounds like home.
 */
export default function FindKey({ keys = ['G', 'A', 'B', 'C', 'D', 'E', 'F'] }: { keys?: Key[] }) {
  const [key, setKey] = useState<Key>();
  const [picked, setPicked] = useState<Position>();
  const [found, setFound] = useState(false);
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const play = (k: Key) =>
    strum(([1, 4, 5, 1] as const).map((n) => voiceChord(chordInKey(k, n).name)));

  const start = () => {
    const next = pickNext(keys, key);
    setKey(next);
    setPicked(undefined);
    setFound(false);
    play(next);
  };

  const pick = (p: Position) => {
    if (!key || found) return;
    const pitch = pitchAt(p.string, p.fret);
    pluckAt(pitch, audioNow() + 0.02, 0.3);
    setPicked(p);
    const right = isNote(key, pitch);
    setFound(right);
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
  };

  let answer = ' ';
  if (picked && key) {
    const note = nameOf(pitchAt(picked.string, picked.fret));
    answer = found
      ? `Yes. ${where(picked)} is ${key}. The song is in ${key}.`
      : `${where(picked)} is ${note}. Does it sound like home? Not yet. Try another note.`;
  }

  return (
    <section class="drill" aria-label="Find the key">
      <h2>Find the key</h2>
      <p>
        You hear four chords: 1, 4, 5, and back to 1. The key is a secret. Tap notes on the neck.
        Each one plays. Find the note that sounds like home, the note the song rests on.
      </p>
      <p>
        <button type="button" onClick={start}>
          {key === undefined ? 'Start' : 'Next song'}
        </button>
        {key !== undefined && (
          <button type="button" onClick={() => play(key)}>
            Hear it again
          </button>
        )}
      </p>
      <p aria-live="polite" data-testid="answer">
        {answer}
      </p>
      <Neck
        marks={
          picked && key
            ? [
                {
                  ...picked,
                  note: nameOf(pitchAt(picked.string, picked.fret)),
                  degree: found ? '1' : '',
                },
              ]
            : []
        }
        labels="notes"
        lastFret={LAST_FRET}
        targets={positions(LAST_FRET)}
        onPick={pick}
      />
      <p>
        {score.right} found in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
