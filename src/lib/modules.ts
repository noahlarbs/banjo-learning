/** The modules of the catalog, by number. Each topic page belongs to one. */
export const MODULES = {
  1: 'Notes and neck',
  2: 'Rhythm',
  3: 'Intervals',
  4: 'Major scale',
  5: 'Minor scale',
  6: 'Triads',
  7: 'Keys and chords',
  8: 'Bigger chords',
  9: 'Modes',
  10: 'Rolls',
  11: 'Left hand',
  12: 'Scruggs style',
  13: 'Melodic style',
  14: 'Single-string style',
  15: 'Vamping',
  16: 'Rolling backup',
  17: 'Up-the-neck backup',
  18: 'Fills and transitions',
  19: 'Starts and endings',
  20: 'Jam skills',
  21: 'Melody',
  22: 'Building solos',
  23: 'Improvising',
  24: 'Harmony and arranging',
  25: 'Ear training',
} as const;

export type ModuleNumber = keyof typeof MODULES;

export const isModule = (value: number): value is ModuleNumber => value in MODULES;

/** What each theory module is about, in a line or two. */
export const THEORY: Partial<Record<ModuleNumber, string>> = {
  1: 'There are 12 notes, and one fret is one half step. Learn their names and where they sit.',
  2: 'Notes happen on a steady beat. Count it, split it, and fill it with rolls.',
  3: 'An interval is the distance between two notes. On banjo, you can count it in frets.',
  4: 'Start on a root note and climb in a set pattern. The numbers 1 to 7 are degrees.',
  5: 'Change the pattern from the root note, and the sound turns darker.',
  6: 'Play degrees 1, 3, and 5 together and you have a chord.',
  7: 'Which chords belong together, and why each key has its sharps or flats.',
  8: 'Add one more note to a triad for a new color.',
};

/** The modules after the theory. */
export const GROUPS: { name: string; from: ModuleNumber; to: ModuleNumber; about: string }[] = [
  {
    name: 'Technique and style',
    from: 9,
    to: 14,
    about: 'Modes, rolls, left hand, Scruggs, melodic, and single-string playing.',
  },
  {
    name: 'Playing with others',
    from: 15,
    to: 20,
    about: 'Vamping, backup, fills, kickoffs, endings, and jam skills.',
  },
  {
    name: 'Making music',
    from: 21,
    to: 25,
    about: 'Find a melody, build a solo, improvise, and write harmony.',
  },
];
