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

export type DegreeNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface KeyChord {
  /** Such as Am or F#dim. */
  name: string;
  quality: Quality;
  tones: Tone[];
}

/** The triad built on a degree of a major key, using only notes of that key. */
export function chordOfDegree(key: Key, number: DegreeNumber): KeyChord {
  const scale = scaleTones(key, 'major').map((t) => t.note);
  const [root, third, fifth] = [0, 2, 4].map((i) => scale[(number - 1 + i) % 7]!);
  const up = (from: string, to: string) => (Note.chroma(to)! - Note.chroma(from)! + 12) % 12;
  const quality: Quality =
    up(root!, third!) === 4 ? 'major' : up(root!, fifth!) === 7 ? 'minor' : 'diminished';
  return { name: `${root}${QUALITIES[quality].short}`, quality, tones: triad(root!, quality) };
}

/** The sharps or flats in a major key, such as F# and C# for D. */
export function keySignature(key: Key): string[] {
  const notes = scaleTones(key, 'major').map((t) => t.note);
  const altered = notes.filter((n) => n.length > 1);
  // List them in the order they are added around the circle of fifths.
  const order = altered[0]?.endsWith('#') ? 'FCGDAEB' : 'BEADGCF';
  return altered.sort((a, b) => order.indexOf(a[0]!) - order.indexOf(b[0]!));
}

/** Which tone, if any, sounds at this pitch. Works in any octave and for any spelling. */
export function toneAt(tonesToFind: Tone[], midi: number): Tone | undefined {
  return tonesToFind.find((t) => Note.chroma(t.note) === midi % 12);
}
