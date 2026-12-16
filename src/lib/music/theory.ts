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

/** The seven modes, in order: the major scale started on each of its degrees. */
export const MODES = [
  'ionian',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'aeolian',
  'locrian',
] as const;

export type Mode = (typeof MODES)[number];

export type ScaleName = 'major pentatonic' | 'major' | 'minor' | 'minor pentatonic' | Mode;

/** A scale's name as a reader sees it: "Mixolydian", "minor pentatonic". */
export const scaleLabel = (name: ScaleName): string =>
  (MODES as readonly string[]).includes(name) ? name[0]!.toUpperCase() + name.slice(1) : name;

/** The full seven-note scale a smaller scale comes from. Seven-note scales are their own. */
export const parentScale = (name: ScaleName): Exclude<ScaleName, `${string}pentatonic`> =>
  name === 'major pentatonic' ? 'major' : name === 'minor pentatonic' ? 'minor' : name;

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

/** Every kind of chord the site teaches. `label` follows the root: "C major", "C7", "Csus4". */
export const CHORD_KINDS = {
  major: { tonal: 'M', label: ' major', about: 'A major 3rd, then a minor 3rd.' },
  minor: { tonal: 'm', label: ' minor', about: 'A minor 3rd, then a major 3rd.' },
  diminished: { tonal: 'dim', label: ' diminished', about: 'Two minor 3rds.' },
  augmented: { tonal: 'aug', label: ' augmented', about: 'Two major 3rds.' },
  '7': { tonal: '7', label: '7', about: 'A major triad, plus the b7.' },
  maj7: { tonal: 'maj7', label: 'maj7', about: 'A major triad, plus the 7.' },
  m7: { tonal: 'm7', label: 'm7', about: 'A minor triad, plus the b7.' },
  '6': { tonal: '6', label: '6', about: 'A major triad, plus the 6.' },
  add9: { tonal: 'add9', label: 'add9', about: 'A major triad, plus the 9 (the 2, an octave up).' },
  '9': { tonal: '9', label: '9', about: 'A 7 chord, plus the 9.' },
  sus2: { tonal: 'sus2', label: 'sus2', about: 'The 3 is swapped for the 2.' },
  sus4: { tonal: 'sus4', label: 'sus4', about: 'The 3 is swapped for the 4.' },
} as const;

export type ChordKind = keyof typeof CHORD_KINDS;

/** The notes of any chord the site teaches, spelled for its root. */
export function chordTones(root: string, kind: ChordKind): Tone[] {
  const chord = Chord.get(`${root}${CHORD_KINDS[kind].tonal}`);
  if (chord.empty) throw new RangeError(`Unknown chord: ${root} ${kind}`);
  return tones(chord.notes, chord.intervals);
}

/** A chord's name, such as "C major", "G7", or "Dsus4". */
export const chordName = (root: string, kind: ChordKind): string =>
  `${root}${CHORD_KINDS[kind].label}`;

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
