import { Note } from 'tonal';

/** The 12 notes from C, with sharps. Index is the pitch class: C is 0. */
export const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

/** The same 12 notes, with flats. */
export const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

/** The 7 notes with only a letter. */
export const NATURALS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

/** Every name a Find the note drill can ask: naturals, sharps, and flats. */
export const ALL_NAMES: readonly string[] = [...new Set([...SHARPS, ...FLATS])];

export type Spelling = 'sharps' | 'flats';

/** The name of a pitch, such as F# or Gb. Works for any octave. */
export function nameOf(midi: number, spelling: Spelling = 'sharps'): string {
  return (spelling === 'sharps' ? SHARPS : FLATS)[((midi % 12) + 12) % 12]!;
}

/** Every name for a pitch, such as "F# or Gb", or just "G". */
export function namesOf(midi: number): string {
  const sharp = nameOf(midi, 'sharps');
  const flat = nameOf(midi, 'flats');
  return sharp === flat ? sharp : `${sharp} or ${flat}`;
}

/** The other name for a sharp or flat, such as Gb for F#. Letters alone have none. */
export function otherName(name: string): string | undefined {
  const sharp = SHARPS.indexOf(name as (typeof SHARPS)[number]);
  if (sharp >= 0) return FLATS[sharp] === name ? undefined : FLATS[sharp];
  const flat = FLATS.indexOf(name as (typeof FLATS)[number]);
  if (flat >= 0) return SHARPS[flat];
  throw new RangeError(`Bad note: ${name}`);
}

/** True when this name, such as Gb, sounds at this pitch in any octave. */
export function isNote(name: string, midi: number): boolean {
  const chroma = Note.chroma(name);
  if (chroma === undefined || Number.isNaN(chroma)) throw new RangeError(`Bad note: ${name}`);
  return chroma === ((midi % 12) + 12) % 12;
}
