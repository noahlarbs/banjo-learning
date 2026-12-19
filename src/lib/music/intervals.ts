import { Note } from 'tonal';
import { positions, type Position } from './neck';
import { pitchAt } from './tuning';

/** Each interval up to an octave, by its size in half steps. */
export const INTERVALS: Record<number, { name: string; short: string }> = {
  1: { name: 'minor 2nd', short: 'm2' },
  2: { name: 'major 2nd', short: 'M2' },
  3: { name: 'minor 3rd', short: 'm3' },
  4: { name: 'major 3rd', short: 'M3' },
  5: { name: 'perfect 4th', short: 'P4' },
  6: { name: 'tritone', short: 'TT' },
  7: { name: 'perfect 5th', short: 'P5' },
  8: { name: 'minor 6th', short: 'm6' },
  9: { name: 'major 6th', short: 'M6' },
  10: { name: 'minor 7th', short: 'm7' },
  11: { name: 'major 7th', short: 'M7' },
  12: { name: 'octave', short: '8va' },
};

export const STEPS = Object.keys(INTERVALS).map(Number);

/** The name of an interval, such as "major 3rd". Bigger than an octave adds "and an octave". */
export function intervalName(steps: number): string {
  if (steps === 0) return 'the same note';
  if (steps < 0) throw new RangeError(`Bad interval: ${steps}`);
  const octaves = Math.floor((steps - 1) / 12);
  const name = INTERVALS[steps - octaves * 12]!.name;
  return octaves === 0
    ? name
    : `${name}, plus ${octaves === 1 ? 'an octave' : `${octaves} octaves`}`;
}

/** Half steps up from a note name, such as G, to a pitch in any octave: 0 to 11. */
export function stepsUpFrom(root: string, midi: number): number {
  const chroma = Note.chroma(root);
  if (chroma === undefined || Number.isNaN(chroma)) throw new RangeError(`Bad note: ${root}`);
  return (((midi - chroma) % 12) + 12) % 12;
}

/** Half steps from one place on the neck to another. Below 0 means the second is lower. */
export const distance = (from: Position, to: Position): number =>
  pitchAt(to.string, to.fret) - pitchAt(from.string, from.fret);

/** Every place on the neck that is this many half steps above `from`. */
export function placesAbove(from: Position, steps: number, lastFret: number): Position[] {
  return positions(lastFret).filter((p) => distance(from, p) === steps);
}
