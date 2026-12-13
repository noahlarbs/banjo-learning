import { Chord, Note, Scale } from 'tonal';
import type { Key } from './keys';

export interface Tone {
  /** Note name without an octave, such as F#. */
  note: string;
  /** Degree as musicians say it, such as 1, b3, or 5. */
  degree: string;
}

/** Turns a Tonal interval such as "3m" into the degree "b3". */
export function degreeLabel(interval: string): string {
  const number = Number.parseInt(interval, 10);
  const quality = interval.replace(/^\d+/, '');
  if (quality === 'P' || quality === 'M') return String(number);
  if (quality === 'm' || quality === 'd') return `b${number}`;
  if (quality === 'A') return `#${number}`;
  throw new RangeError(`Unknown interval: ${interval}`);
}

const tones = (notes: string[], intervals: string[]): Tone[] =>
  notes.map((note, i) => ({ note, degree: degreeLabel(intervals[i]!) }));

export type ScaleName = 'major pentatonic' | 'major' | 'minor' | 'minor pentatonic';

/** The full seven-note scale a smaller scale comes from. */
export const parentScale = (name: ScaleName): 'major' | 'minor' =>
  name.startsWith('minor') ? 'minor' : 'major';

export function scaleTones(key: Key, name: ScaleName): Tone[] {
  const scale = Scale.get(`${key} ${name}`);
  return tones(scale.notes, scale.intervals);
}

export type ChordNumber = 1 | 4 | 5;

/** The 1, 4, or 5 chord of a key. All three are major chords. */
export function chordInKey(key: Key, number: ChordNumber): { name: string; tones: Tone[] } {
  const root = scaleTones(key, 'major')[number - 1]!.note;
  const chord = Chord.get(`${root}M`);
  return { name: root, tones: tones(chord.notes, chord.intervals) };
}

/** The four kinds of triad, each two thirds stacked. */
export const QUALITIES = {
  major: { tonal: 'M', short: '', thirds: 'major 3rd, then minor 3rd' },
  minor: { tonal: 'm', short: 'm', thirds: 'minor 3rd, then major 3rd' },
  diminished: { tonal: 'dim', short: 'dim', thirds: 'minor 3rd, then minor 3rd' },
  augmented: { tonal: 'aug', short: 'aug', thirds: 'major 3rd, then major 3rd' },
} as const;

export type Quality = keyof typeof QUALITIES;

/** The three notes of a triad, spelled for its root, such as C Eb G for C minor. */
export function triad(root: string, quality: Quality): Tone[] {
  const chord = Chord.get(`${root}${QUALITIES[quality].tonal}`);
  if (chord.empty) throw new RangeError(`Unknown chord: ${root} ${quality}`);
  return tones(chord.notes, chord.intervals);
}

/** Which tone, if any, sounds at this pitch. Works in any octave and for any spelling. */
export function toneAt(tonesToFind: Tone[], midi: number): Tone | undefined {
  return tonesToFind.find((t) => Note.chroma(t.note) === midi % 12);
}
