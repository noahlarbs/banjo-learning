/** Short public-domain melody phrases, for finding by ear. Notes are MIDI pitches. */

export interface Phrase {
  title: string;
  /** Where the words go, so the reader can sing along. */
  words: string;
  notes: number[];
  /** How long each note is, in beats. */
  beats: number[];
}

// G3 is 55: the open 3rd string. D4 is 62: the open 1st string.
export const PHRASES = {
  twinkle: {
    title: 'Twinkle, Twinkle, Little Star',
    words: 'Twin-kle, twin-kle, lit-tle star, how I won-der what you are',
    notes: [55, 55, 62, 62, 64, 64, 62, 60, 60, 59, 59, 57, 57, 55],
    beats: [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2],
  },
  susanna: {
    title: 'Oh! Susanna',
    words: 'I come from Al-a-ba-ma with my ban-jo on my knee',
    notes: [55, 57, 59, 62, 62, 64, 62, 59, 55, 57, 59, 59, 57, 55, 57],
    beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  },
  grace: {
    title: 'Amazing Grace',
    words: 'A-ma-zing grace, how sweet the sound',
    notes: [50, 55, 59, 55, 59, 57, 55, 52, 50],
    beats: [1, 2, 0.5, 0.5, 2, 1, 2, 1, 3],
  },
} as const satisfies Record<string, Phrase>;

export type PhraseName = keyof typeof PHRASES;

/** Which way the next note goes from this one: up, down, or the same. */
export const direction = (from: number, to: number): 'higher' | 'lower' | 'same' =>
  to > from ? 'higher' : to < from ? 'lower' : 'same';
