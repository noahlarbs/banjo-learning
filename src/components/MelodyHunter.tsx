import { useState } from 'preact/hooks';
import { audioNow, pluckAt } from '../lib/audio/pluck';
import { positions, type Position } from '../lib/music/neck';
import { nameOf } from '../lib/music/notes';
import { direction, PHRASES, type PhraseName } from '../lib/music/phrases';
import { pitchAt } from '../lib/music/tuning';
import Neck from './Neck';

const LAST_FRET = 7;
/** Seconds per beat when the phrase plays: 90 beats a minute. */
const BEAT = 60 / 90;

const where = (p: Position) => `String ${p.string}, ${p.fret ? `fret ${p.fret}` : 'open'}`;

/** Finds the lowest-fret place for a pitch, near the nut, to mark the first note. */
const placeFor = (pitch: number): Position =>
  positions(LAST_FRET)
    .filter((p) => pitchAt(p.string, p.fret) === pitch)
    .sort((a, b) => a.fret - b.fret)[0]!;

/**
 * Plays a short phrase of a tune. The first note is marked. You find each next note on the neck by
 * ear, one at a time. Every tap plays its note.
 */
export default function MelodyHunter({ phrase: name = 'twinkle' }: { phrase?: PhraseName }) {
  const phrase = PHRASES[name];
  const [found, setFound] = useState<Position[]>([placeFor(phrase.notes[0]!)]);
  const [answer, setAnswer] = useState(' ');
  const [tries, setTries] = useState(0);

  const done = found.length === phrase.notes.length;
  const wanted = phrase.notes[found.length];
  const last = phrase.notes[found.length - 1]!;

  const play = (pitches: readonly number[], beats: readonly number[]) => {
    let at = audioNow() + 0.1;
    pitches.forEach((pitch, i) => {
      pluckAt(pitch, at, 0.24, beats[i]! * BEAT * 0.95);
      at += beats[i]! * BEAT;
    });
  };

  const pick = (p: Position) => {
    if (done || wanted === undefined) return;
    const pitch = pitchAt(p.string, p.fret);
    pluckAt(pitch, audioNow() + 0.02, 0.24);
    setTries((t) => t + 1);
    if (pitch === wanted) {
      const now = [...found, p];
      setFound(now);
      if (now.length === phrase.notes.length) {
        setAnswer(`You found the whole phrase. Here it is again.`);
        play(phrase.notes, phrase.beats);
      } else {
        setAnswer(`Yes, ${nameOf(pitch)}.`);
      }
    } else {
      setAnswer(
        `Not that one: ${where(p)} is ${nameOf(pitch)}. The next note is ${direction(pitch, wanted) === 'higher' ? 'higher' : 'lower'} than that.`,
      );
    }
  };

  const again = () => {
    setFound([placeFor(phrase.notes[0]!)]);
    setAnswer(' ');
    setTries(0);
  };

  return (
    <section class="drill" aria-label="Melody hunter">
      <h2>Melody hunter</h2>
      <p>
        <strong data-testid="phrase">{phrase.title}</strong>: "{phrase.words}". Listen to the
        phrase. The first note is marked. Find each next note on the neck, one at a time. Every tap
        plays.
      </p>
      <p>
        <button type="button" onClick={() => play(phrase.notes, phrase.beats)}>
          Hear the phrase
        </button>
        <button
          type="button"
          disabled={done}
          onClick={() => play(phrase.notes.slice(found.length - 1, found.length + 1), [1, 1])}
        >
          Hear the next step
        </button>
      </p>
      <p data-testid="progress">
        {done
          ? `All ${phrase.notes.length} notes found.`
          : `Note ${found.length + 1} of ${phrase.notes.length}. The last note was ${nameOf(last)}.`}
      </p>
      <p aria-live="polite" data-testid="answer">
        {answer}
      </p>
      <Neck
        marks={found
          .map((p, i) => ({ ...p, note: String(i + 1), degree: i === 0 ? '1' : '' }))
          // Several notes can share a place. Show the latest number there.
          .filter(
            (m, i, all) =>
              all.findLastIndex((n) => n.string === m.string && n.fret === m.fret) === i,
          )}
        labels="notes"
        lastFret={LAST_FRET}
        targets={positions(LAST_FRET)}
        onPick={pick}
      />
      {done && (
        <p data-testid="tab">
          In tab: {found.map((p) => `${p.fret} on string ${p.string}`).join(', ')}.
        </p>
      )}
      <p>
        <button type="button" onClick={again}>
          Start again
        </button>
        {tries} {tries === 1 ? 'tap' : 'taps'}
      </p>
    </section>
  );
}
