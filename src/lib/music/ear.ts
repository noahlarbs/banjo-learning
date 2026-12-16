import { intervalName } from './harmony';
import { pitchAt } from './tuning';

/** The chord qualities the ear drill asks about, as half steps above the root. */
export const QUALITY_STEPS = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  '7': [0, 4, 7, 10],
} as const;
export type EarQuality = keyof typeof QUALITY_STEPS;

/** The notes of a chord of this quality, from a root. */
export const chordFrom = (root: number, quality: EarQuality): number[] =>
  QUALITY_STEPS[quality].map((s) => root + s);

/** The name of an interval of this many half steps, such as "perfect 5th". */
export const stepsName = (steps: number): string =>
  steps === 12 ? 'octave' : steps === 6 ? 'tritone' : intervalName(0, steps);

/** Half steps above G for each degree of the G major scale, 1 to 7. */
const DEGREE_STEPS = [0, 2, 4, 5, 7, 9, 11];

/**
 * A bass note for a degree of G, in the octave just below the open 3rd string.
 * Degree 1 is G2, an octave below the open 3rd string. Degree 5 is D3, the open 4th string.
 */
export const bassNote = (degree: number): number => pitchAt(3, 0) - 12 + DEGREE_STEPS[degree - 1]!;
