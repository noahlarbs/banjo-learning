import { toneAt, type Tone } from './theory';
import { pitchAt, type StringNumber } from './tuning';

export interface Position {
  string: StringNumber;
  fret: number;
}

export type Mark = Position & Tone;

export const STRINGS: readonly StringNumber[] = [1, 2, 3, 4, 5];

/** Every place a finger can go, up to `lastFret`. The 5th string has no frets 1 to 5. */
export function positions(lastFret: number): Position[] {
  return STRINGS.flatMap((string) =>
    Array.from({ length: lastFret + 1 }, (_, fret) => ({ string, fret })).filter(
      ({ fret }) => string !== 5 || fret === 0 || fret > 5,
    ),
  );
}

/** The places on the neck where any of these tones sound. */
export function markNeck(tones: Tone[], lastFret: number): Mark[] {
  return positions(lastFret).flatMap((p) => {
    const tone = toneAt(tones, pitchAt(p.string, p.fret));
    return tone ? [{ ...p, ...tone }] : [];
  });
}
