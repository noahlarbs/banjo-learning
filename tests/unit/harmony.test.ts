import { describe, expect, it } from 'vitest';
import { harmonize, intervalName, noteName } from '../../src/lib/music/harmony';
import { PHRASES } from '../../src/lib/music/phrases';

const names = (notes: number[]) => notes.map((m) => noteName(m, 'G'));

describe('harmonize', () => {
  it('puts a third above each note, inside the key', () => {
    // G A B C D E F# up a third: B C D E F# G A.
    const scale = [55, 57, 59, 60, 62, 64, 66];
    expect(names(harmonize(scale, 'G', 'third above'))).toEqual([
      'B',
      'C',
      'D',
      'E',
      'F#',
      'G',
      'A',
    ]);
  });

  it('mixes major and minor 3rds, as the key needs', () => {
    const melody = [55, 57];
    const [b, c] = harmonize(melody, 'G', 'third above');
    expect(intervalName(55, b!)).toBe('major 3rd');
    expect(intervalName(57, c!)).toBe('minor 3rd');
  });

  it('puts a sixth below as the same notes an octave down', () => {
    const melody = PHRASES.twinkle.notes;
    const above = harmonize(melody, 'G', 'third above');
    const below = harmonize(melody, 'G', 'sixth below');
    expect(below).toEqual(above.map((m) => m - 12));
    expect(intervalName(below[0]!, melody[0]!)).toBe('minor 6th');
  });

  it('works in a flat key and gives a major 3rd to a note outside the key', () => {
    // In F: F up to A, and Bb up to D. B natural is not in F.
    expect(harmonize([53, 58, 59], 'F', 'third above')).toEqual([57, 62, 63]);
    expect(noteName(58, 'F')).toBe('Bb');
  });
});
