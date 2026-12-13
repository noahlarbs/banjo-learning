import { Note } from 'tonal';
import { describe, expect, it } from 'vitest';
import { KEYS } from '../../src/lib/music/keys';
import { markNeck, positions } from '../../src/lib/music/neck';
import { chordInKey, degreeLabel, scaleTones, type Tone } from '../../src/lib/music/theory';
import { pitchAt } from '../../src/lib/music/tuning';

/** Half steps of each tone above the key note. */
const steps = (key: string, tones: Tone[]) =>
  tones.map((t) => (Note.chroma(t.note)! - Note.chroma(key)! + 12) % 12);

describe.each(KEYS)('the key of %s', (key) => {
  it('has the right major pentatonic scale', () => {
    const tones = scaleTones(key, 'major pentatonic');
    expect(steps(key, tones)).toEqual([0, 2, 4, 7, 9]);
    expect(tones.map((t) => t.degree)).toEqual(['1', '2', '3', '5', '6']);
  });

  it('has the right major scale', () => {
    expect(steps(key, scaleTones(key, 'major'))).toEqual([0, 2, 4, 5, 7, 9, 11]);
  });

  it('has the right minor scales', () => {
    const minor = scaleTones(key, 'minor');
    expect(steps(key, minor)).toEqual([0, 2, 3, 5, 7, 8, 10]);
    expect(minor.map((t) => t.degree)).toEqual(['1', '2', 'b3', '4', '5', 'b6', 'b7']);
    const pentatonic = scaleTones(key, 'minor pentatonic');
    expect(pentatonic.map((t) => t.degree)).toEqual(['1', 'b3', '4', '5', 'b7']);
  });

  it('has the right 1, 4, and 5 chords', () => {
    expect(steps(key, chordInKey(key, 1).tones)).toEqual([0, 4, 7]);
    expect(steps(key, chordInKey(key, 4).tones)).toEqual([5, 9, 0]);
    expect(steps(key, chordInKey(key, 5).tones)).toEqual([7, 11, 2]);
  });

  it('marks every matching place on the neck, and no others', () => {
    const tones = scaleTones(key, 'major pentatonic');
    const chromas = tones.map((t) => Note.chroma(t.note));
    const expected = positions(12).filter((p) => chromas.includes(pitchAt(p.string, p.fret) % 12));
    expect(markNeck(tones, 12).map(({ string, fret }) => ({ string, fret }))).toEqual(expected);
  });
});

describe('spelling', () => {
  it('uses flats and sharps that fit the key', () => {
    expect(scaleTones('Db', 'major').map((t) => t.note)).toEqual([
      'Db',
      'Eb',
      'F',
      'Gb',
      'Ab',
      'Bb',
      'C',
    ]);
    expect(chordInKey('B', 5).name).toBe('F#');
  });

  it('names flat and sharp degrees', () => {
    expect(['1P', '3m', '4A', '5d', '7M'].map(degreeLabel)).toEqual(['1', 'b3', '#4', 'b5', '7']);
  });
});

describe('relative minor', () => {
  it('shares its notes with the major key a minor 3rd above', () => {
    const sorted = (tones: Tone[]) => tones.map((t) => t.note).sort();
    expect(sorted(scaleTones('E', 'minor'))).toEqual(sorted(scaleTones('G', 'major')));
    expect(sorted(scaleTones('E', 'minor pentatonic'))).toEqual(
      sorted(scaleTones('G', 'major pentatonic')),
    );
  });
});

describe('the neck', () => {
  it('has no 5th string frets 1 to 5', () => {
    const fifth = positions(12).filter((p) => p.string === 5);
    expect(fifth.map((p) => p.fret)).toEqual([0, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('holds the first G pentatonic shape', () => {
    const marks = markNeck(scaleTones('G', 'major pentatonic'), 4);
    const frets = (string: number) => marks.filter((m) => m.string === string).map((m) => m.fret);
    expect(frets(4)).toEqual([0, 2]);
    expect(frets(3)).toEqual([0, 2, 4]); // Fret 4 is B, the same as the open 2nd string.
    expect(frets(2)).toContain(0);
    expect(frets(1)).toEqual([0, 2]);
  });
});
