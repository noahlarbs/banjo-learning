/** Open G, as MIDI notes. Index 0 is string 1. */
export const OPEN_G = [62, 59, 55, 50, 67] as const;

export type StringNumber = 1 | 2 | 3 | 4 | 5;

/** The 5th string starts at this fret. */
const FIFTH_STRING_NUT = 5;

/**
 * The MIDI note for a tab position.
 * Tab counts 5th string frets from the main nut, so fret 7 is only 2 frets above the open string.
 */
export function pitchAt(string: StringNumber, fret: number): number {
  if (!Number.isInteger(fret) || fret < 0) throw new RangeError(`Bad fret: ${fret}`);
  const open = OPEN_G[string - 1];
  if (string !== 5 || fret === 0) return open + fret;
  if (fret <= FIFTH_STRING_NUT) throw new RangeError(`The 5th string has no fret ${fret}`);
  return open + fret - FIFTH_STRING_NUT;
}
