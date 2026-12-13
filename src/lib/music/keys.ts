/** The 12 major keys, each spelled the way that needs the fewest sharps or flats. */
export const KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

export type Key = (typeof KEYS)[number];

export const isKey = (value: unknown): value is Key => (KEYS as readonly unknown[]).includes(value);
