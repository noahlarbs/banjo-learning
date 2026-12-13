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
