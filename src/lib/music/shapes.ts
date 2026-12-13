import { Note } from 'tonal';
import type { Position } from './neck';
import { pitchAt } from './tuning';

/** The three movable major chord shapes on strings 4, 3, 2, and 1. */
export const SHAPES = {
  barre: { name: 'Barre shape', root: 'the 3rd string' },
  f: { name: 'F shape', root: 'the 4th and 1st strings' },
  d: { name: 'D shape', root: 'the 2nd string' },
} as const;

export type Shape = keyof typeof SHAPES;

/** Frets above an open string, from 0 to 11. */
const above = (root: string, open: string) => (Note.chroma(root)! - Note.chroma(open)! + 12) % 12;

/**
 * Where to put each finger for a major chord, on strings 4, 3, 2, 1.
 * Barre: every string at one fret. F shape: like an F chord, root on the 4th string.
 * D shape: like a D chord, root on the 2nd string.
 */
export function shapeFrets(root: string, shape: Shape): Position[] {
  let frets: number[];
  if (shape === 'barre') {
    const b = above(root, 'G');
    frets = [b, b, b, b];
  } else if (shape === 'f') {
    let f = above(root, 'D');
    if (f < 2) f += 12;
    frets = [f, f - 1, f - 2, f];
  } else {
    let d = above(root, 'B');
    if (d < 1) d += 12;
    frets = [d + 1, d - 1, d, d + 1];
  }
  return frets.map((fret, i) => ({ string: (4 - i) as 4 | 3 | 2 | 1, fret }));
}

/** Every place a shape fits on the neck, up to `lastFret`: its usual spot, and an octave away. */
export function shapePlaces(root: string, shape: Shape, lastFret = 14): Position[][] {
  const base = shapeFrets(root, shape);
  return [-12, 0, 12]
    .map((by) => base.map((p) => ({ ...p, fret: p.fret + by })))
    .filter((place) => place.every((p) => p.fret >= 0 && p.fret <= lastFret));
}

/** The strings and frets in a shape where the chord's root sounds. */
export function shapeRoots(root: string, shape: Shape, lastFret = 14): Position[] {
  return shapePlaces(root, shape, lastFret)
    .flat()
    .filter((p) => pitchAt(p.string, p.fret) % 12 === Note.chroma(root));
}
