import { Chord, Note } from 'tonal';
import { pitchAt, type StringNumber } from '../music/tuning';

/**
 * Melody tabs mark their melody notes with an accent: {ac} in alphaTex.
 * These helpers make the other two versions of such a tab: the melody alone, and the roll alone.
 */

export type Layer = 'all' | 'melody' | 'roll';

/** True when the note at this string and fret is in the chord, such as G or D7, in any octave. */
export function isChordNote(chord: string, string: StringNumber, fret: number): boolean {
  const chromas = Chord.get(chord).notes.map((n) => Note.chroma(n));
  if (chromas.length === 0) throw new RangeError(`Unknown chord: ${chord}`);
  return chromas.includes(pitchAt(string, fret) % 12);
}

/** Splits alphaTex into tokens, keeping a chord in brackets, and a note's {effects}, together. */
export function tokens(tex: string): string[] {
  const out: string[] = [];
  let current = '';
  let depth = 0;
  for (const char of tex) {
    if (char === '(' || char === '{') depth++;
    if (char === ')' || char === '}') depth--;
    if (/\s/.test(char) && depth === 0) {
      if (current) out.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  if (current) out.push(current);
  return out;
}

const NOTE = /^\d+\.\d(\{[^}]*\})?$/;
const isMelody = (note: string) => /\{[^}]*\bac\b[^}]*\}/.test(note);

/** One note, kept or turned into nothing, for a layer. */
const keep = (note: string, layer: Layer) =>
  layer === 'all' || (layer === 'melody') === isMelody(note);

/** The alphaTex for one layer. Removed notes become rests, so every bar keeps its length. */
export function layerTex(tex: string, layer: Layer): string {
  if (layer === 'all') return tex;
  let afterTs = 0;
  return tokens(tex)
    .map((token) => {
      // The two numbers after \ts are the time signature, not notes.
      if (afterTs > 0) {
        afterTs--;
        return token;
      }
      if (token === '\\ts') afterTs = 2;
      if (NOTE.test(token)) return keep(token, layer) ? token : 'r';
      if (token.startsWith('(') && token.endsWith(')')) {
        const kept = tokens(token.slice(1, -1)).filter((n) => keep(n, layer));
        return kept.length === 0 ? 'r' : `(${kept.join(' ')})`;
      }
      return token;
    })
    .join(' ');
}

/** Each beat of each bar, as the notes it holds, and whether each is a melody note. */
export function melodyBars(tex: string): { string: number; fret: number; melody: boolean }[][][] {
  const bars: { string: number; fret: number; melody: boolean }[][][] = [[]];
  let afterTs = 0;
  const note = (n: string) => {
    const [fret, string] = n
      .replace(/\{.*\}$/, '')
      .split('.')
      .map(Number);
    return { string: string!, fret: fret!, melody: isMelody(n) };
  };
  for (const token of tokens(tex)) {
    if (afterTs > 0) {
      afterTs--;
    } else if (token === '\\ts') {
      afterTs = 2;
    } else if (token === '|') {
      bars.push([]);
    } else if (NOTE.test(token)) {
      bars.at(-1)!.push([note(token)]);
    } else if (token.startsWith('(')) {
      bars.at(-1)!.push(tokens(token.slice(1, -1)).map(note));
    } else if (token === 'r') {
      bars.at(-1)!.push([]);
    }
  }
  return bars.filter((bar) => bar.length > 0);
}
