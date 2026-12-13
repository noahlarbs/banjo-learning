import { describe, expect, it } from 'vitest';
import { KEYS } from '../../src/lib/music/keys';
import {
  chordInKey,
  chordOfDegree,
  keySignature,
  type DegreeNumber,
} from '../../src/lib/music/theory';

const NUMBERS: DegreeNumber[] = [1, 2, 3, 4, 5, 6, 7];

describe('chords in a key', () => {
  it('builds G Am Bm C D Em F#dim in G', () => {
    expect(NUMBERS.map((n) => chordOfDegree('G', n).name)).toEqual([
      'G',
      'Am',
      'Bm',
      'C',
      'D',
      'Em',
      'F#dim',
    ]);
  });

  it.each(KEYS)('has major 1 4 5, minor 2 3 6, and a diminished 7 in %s', (key) => {
    expect(NUMBERS.map((n) => chordOfDegree(key, n).quality)).toEqual([
      'major',
      'minor',
      'minor',
      'major',
      'major',
      'minor',
      'diminished',
    ]);
    for (const n of [1, 4, 5] as const) {
      expect(chordOfDegree(key, n).tones).toEqual(chordInKey(key, n).tones);
    }
  });
});

describe('key signatures', () => {
  it('adds one sharp for each step up a 5th', () => {
    expect(keySignature('C')).toEqual([]);
    expect(keySignature('G')).toEqual(['F#']);
    expect(keySignature('D')).toEqual(['F#', 'C#']);
    expect(keySignature('A')).toEqual(['F#', 'C#', 'G#']);
    expect(keySignature('E')).toEqual(['F#', 'C#', 'G#', 'D#']);
  });

  it('adds one flat for each step up a 4th', () => {
    expect(keySignature('F')).toEqual(['Bb']);
    expect(keySignature('Bb')).toEqual(['Bb', 'Eb']);
    expect(keySignature('Eb')).toEqual(['Bb', 'Eb', 'Ab']);
  });
});
