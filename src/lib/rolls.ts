import type { StringNumber } from './music/tuning';

export type Finger = 'T' | 'I' | 'M';

export interface Roll {
  name: string;
  /** The finger for each of the 8 eighth notes in a bar of 4/4. */
  fingers: Finger[];
  /** The string for each note, over an open G chord. */
  strings: StringNumber[];
}

/** The five main Scruggs-style rolls. */
export const ROLLS = {
  forward: {
    name: 'Forward roll',
    fingers: ['T', 'I', 'M', 'T', 'I', 'M', 'T', 'M'],
    strings: [3, 2, 1, 5, 2, 1, 5, 1],
  },
  backward: {
    name: 'Backward roll',
    fingers: ['M', 'I', 'T', 'M', 'I', 'T', 'M', 'I'],
    strings: [1, 2, 5, 1, 2, 5, 1, 2],
  },
  alternating: {
    name: 'Alternating thumb roll',
    fingers: ['T', 'I', 'T', 'M', 'T', 'I', 'T', 'M'],
    strings: [3, 2, 5, 1, 4, 2, 5, 1],
  },
  'forward-reverse': {
    name: 'Forward-reverse roll',
    fingers: ['T', 'I', 'M', 'T', 'M', 'I', 'T', 'M'],
    strings: [3, 2, 1, 5, 1, 2, 3, 1],
  },
  foggy: {
    name: 'Foggy Mountain roll',
    fingers: ['I', 'M', 'T', 'M', 'T', 'I', 'M', 'T'],
    strings: [2, 1, 2, 1, 5, 2, 1, 5],
  },
} as const satisfies Record<string, Roll>;

export type RollName = keyof typeof ROLLS;

export const ROLL_NAMES = Object.keys(ROLLS) as RollName[];

/** Left-hand frets for each string, for the chords the roll trainer can play. */
export const CHORD_FRETS: Record<'G' | 'C' | 'D', Record<StringNumber, number>> = {
  G: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  C: { 1: 2, 2: 1, 3: 0, 4: 2, 5: 0 },
  D: { 1: 4, 2: 3, 3: 2, 4: 0, 5: 0 },
};

/** Which notes of the bar fall on a beat: the 1st, 3rd, 5th, and 7th eighth notes. */
export const onBeat = (index: number): boolean => index % 2 === 0;
