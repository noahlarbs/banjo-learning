import { Chord, Note, Scale } from 'tonal';
import { degreeLabel, toneAt, type Tone } from './theory';

/** The sets of notes the practice room can light up. */
export const SOLO_VIEWS = ['chord notes', 'chord notes and the 6', 'pentatonic', 'blues'] as const;
export type SoloView = (typeof SOLO_VIEWS)[number];

const tones = (root: string, intervals: string[]): Tone[] =>
  intervals.map((i) => ({ note: Note.transpose(root, i), degree: degreeLabel(i) }));

/** The 1, 2, b3, 3, 5, 6, and b7 of a key: its major pentatonic, plus the two blues notes. */
const BLUES = ['1P', '2M', '3m', '3M', '5P', '6M', '7m'];

/**
 * The notes to play over a chord. Degrees count from the chord's root, except for blues, which
 * counts from the key, because the blues notes belong to the key, not the chord.
 */
export function soloTones(view: SoloView, chord: string, key: string): Tone[] {
  if (view === 'blues') return tones(key, BLUES);
  const { tonic, intervals, quality, empty } = Chord.get(chord);
  if (empty || !tonic) throw new RangeError(`Unknown chord: ${chord}`);
  if (view === 'chord notes') return tones(tonic, intervals);
  if (view === 'chord notes and the 6') return tones(tonic, [...intervals, '6M']);
  const scale = quality === 'Minor' ? 'minor pentatonic' : 'major pentatonic';
  return tones(tonic, Scale.get(`${tonic} ${scale}`).intervals);
}

export type BarResult = 'right' | 'wrong' | 'none';

/**
 * Scores the "target the chord notes" game. A bar is right when you tapped in it and every tap
 * was a note of its chord.
 */
export function scoreBars(chart: string[], taps: { bar: number; midi: number }[]): BarResult[] {
  return chart.map((chord, bar) => {
    const mine = taps.filter((t) => t.bar === bar);
    if (mine.length === 0) return 'none';
    const notes = soloTones('chord notes', chord, chord);
    return mine.every((t) => toneAt(notes, t.midi)) ? 'right' : 'wrong';
  });
}
