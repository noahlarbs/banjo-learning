import type { Finger } from '../rolls';
import type { Position } from './neck';
import type { StringNumber } from './tuning';

export interface Step extends Position {
  finger: Finger;
}

const step = (string: StringNumber, fret: number, finger: Finger): Step => ({
  string,
  fret,
  finger,
});

/** The G major scale, G3 up to G4, played three ways. */
export const G_SCALE_WAYS = {
  scruggs: {
    name: 'Near the nut',
    about:
      'The notes Scruggs licks use: mostly open strings and the first few frets, picked inside rolls.',
    steps: [
      step(3, 0, 'T'),
      step(3, 2, 'I'),
      step(2, 0, 'T'),
      step(2, 1, 'I'),
      step(1, 0, 'M'),
      step(1, 2, 'I'),
      step(1, 4, 'M'),
      step(1, 5, 'I'),
    ],
  },
  melodic: {
    name: 'Melodic',
    about:
      'Every next note on a different string. Fretted notes move to a lower string, so open strings and fretted notes take turns and ring together.',
    steps: [
      step(3, 0, 'I'),
      step(4, 7, 'T'),
      step(2, 0, 'I'),
      step(3, 5, 'T'),
      step(1, 0, 'M'),
      step(2, 5, 'I'),
      step(1, 4, 'M'),
      step(5, 0, 'T'),
    ],
  },
  single: {
    name: 'Single-string',
    about:
      'A closed box from fret 4 to fret 8. Thumb and index take turns, often on the same string. No open strings, so the box can move to any key.',
    steps: [
      step(4, 5, 'T'),
      step(4, 7, 'I'),
      step(3, 4, 'T'),
      step(3, 5, 'I'),
      step(3, 7, 'T'),
      step(2, 5, 'I'),
      step(2, 7, 'T'),
      step(2, 8, 'I'),
    ],
  },
} as const satisfies Record<string, { name: string; about: string; steps: Step[] }>;

export type Way = keyof typeof G_SCALE_WAYS;

/** Melodic C and D major scales, one octave, root to root. */
export const MELODIC_SCALES: Record<'C' | 'D', Step[]> = {
  C: [
    step(3, 5, 'T'),
    step(1, 0, 'M'),
    step(2, 5, 'I'),
    step(1, 3, 'M'),
    step(5, 0, 'T'),
    step(1, 7, 'M'),
    step(2, 12, 'I'),
    step(1, 10, 'M'),
  ],
  D: [
    step(1, 0, 'M'),
    step(2, 5, 'I'),
    step(1, 4, 'M'),
    step(5, 0, 'T'),
    step(1, 7, 'M'),
    step(2, 12, 'I'),
    step(1, 11, 'M'),
    step(5, 12, 'T'),
  ],
};

/** True when no two notes in a row share a string, the rule of melodic style. */
export const isMelodic = (steps: Position[]): boolean =>
  steps.every((s, i) => i === 0 || s.string !== steps[i - 1]!.string);
