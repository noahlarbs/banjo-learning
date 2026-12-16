import { Interval, Midi, Note } from 'tonal';
import type { Key } from './keys';
import { scaleTones } from './theory';

export const HARMONIES = ['third above', 'sixth below'] as const;
export type Harmony = (typeof HARMONIES)[number];

/**
 * A harmony line for a melody, kept inside the key. A third above is two scale steps up, so it is
 * sometimes a major 3rd and sometimes a minor 3rd. A sixth below is the same note an octave down.
 * A melody note outside the key gets a major 3rd.
 */
export function harmonize(melody: readonly number[], key: Key, kind: Harmony): number[] {
  const scale = scaleTones(key, 'major').map((t) => Note.chroma(t.note)!);
  return melody.map((midi) => {
    const step = scale.indexOf(midi % 12);
    let above = midi + 4;
    if (step >= 0) {
      const target = scale[(step + 2) % 7]!;
      above = midi + 1;
      while (above % 12 !== target) above += 1;
    }
    return kind === 'third above' ? above : above - 12;
  });
}

/** The interval between two notes, as musicians say it, such as "major 3rd" or "minor 6th". */
export function intervalName(low: number, high: number): string {
  const name = Interval.fromSemitones(Math.abs(high - low));
  const { num, q } = Interval.get(name);
  const quality = q === 'M' ? 'major' : q === 'm' ? 'minor' : q === 'P' ? 'perfect' : q;
  const suffix = num === 1 ? 'st' : num === 2 ? 'nd' : num === 3 ? 'rd' : 'th';
  return `${quality} ${num}${suffix}`;
}

/** A note's name for a key, such as F# in G or Bb in F. */
export function noteName(midi: number, key: Key): string {
  const flats = scaleTones(key, 'major').some((t) => t.note.endsWith('b'));
  return Note.pitchClass(Midi.midiToNoteName(midi, { sharps: !flats }));
}
