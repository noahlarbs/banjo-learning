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

/** Modules 1 to 9 are theory. The rest are about playing the banjo. */
export const THEORY_MODULES: ModuleNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** The modules about playing, in the order they are shown. */
export const GROUPS: { name: string; from: ModuleNumber; to: ModuleNumber }[] = [
  { name: 'Technique and style', from: 10, to: 14 },
  { name: 'Playing with others', from: 15, to: 20 },
  { name: 'Making music', from: 21, to: 25 },
];
