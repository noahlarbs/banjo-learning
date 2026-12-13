import { Note } from 'tonal';
import { describe, expect, it } from 'vitest';
import { KEYS } from '../../src/lib/music/keys';
import {
  shapeFrets,
  shapePlaces,
  shapeRoots,
  SHAPES,
  type Shape,
} from '../../src/lib/music/shapes';
import { QUALITIES, triad, type Quality } from '../../src/lib/music/theory';
import { pitchAt } from '../../src/lib/music/tuning';

const steps = (root: string, quality: Quality) =>
  triad(root, quality).map((t) => (Note.chroma(t.note)! - Note.chroma(root)! + 12) % 12);

describe('triads', () => {
  it('stacks two thirds for each quality', () => {
    expect(steps('C', 'major')).toEqual([0, 4, 7]);
    expect(steps('C', 'minor')).toEqual([0, 3, 7]);
    expect(steps('C', 'diminished')).toEqual([0, 3, 6]);
    expect(steps('C', 'augmented')).toEqual([0, 4, 8]);
  });

  it('spells and numbers the notes', () => {
    expect(triad('C', 'minor')).toEqual([
      { note: 'C', degree: '1' },
      { note: 'Eb', degree: 'b3' },
      { note: 'G', degree: '5' },
    ]);
    expect(triad('B', 'diminished').map((t) => t.degree)).toEqual(['1', 'b3', 'b5']);
    expect(triad('C', 'augmented').map((t) => t.degree)).toEqual(['1', '3', '#5']);
    expect(Object.keys(QUALITIES)).toHaveLength(4);
  });
});

describe.each(KEYS)('the three shapes for %s', (root) => {
  it.each(Object.keys(SHAPES) as Shape[])('%s shape plays only the major triad', (shape) => {
    const frets = shapeFrets(root, shape);
    const chord = triad(root, 'major').map((t) => Note.chroma(t.note));
    const played = frets.map((p) => pitchAt(p.string, p.fret) % 12);
    expect(played.every((c) => chord.includes(c))).toBe(true);
    expect(new Set(played).size).toBe(3);
    expect(frets.every((p) => p.fret >= 0 && p.fret <= 14)).toBe(true);
  });
});

describe('shape places and roots', () => {
  it('finds a shape an octave away when it fits', () => {
    expect(shapePlaces('G', 'barre').map((p) => p[0]!.fret)).toEqual([0, 12]);
    expect(shapePlaces('C', 'f').map((p) => p[0]!.fret)).toEqual([10]);
  });

  it('finds the roots of each shape', () => {
    expect(shapeRoots('C', 'd')).toEqual([
      { string: 2, fret: 1 },
      { string: 2, fret: 13 },
    ]);
    expect(shapeRoots('G', 'f')).toEqual([
      { string: 4, fret: 5 },
      { string: 1, fret: 5 },
    ]);
    expect(shapeRoots('A', 'barre')).toEqual([
      { string: 3, fret: 2 },
      { string: 3, fret: 14 },
    ]);
  });
});

describe('shape frets', () => {
  it('matches the shapes players know', () => {
    const frets = (root: string, shape: Shape) => shapeFrets(root, shape).map((p) => p.fret);
    expect(frets('G', 'barre')).toEqual([0, 0, 0, 0]);
    expect(frets('G', 'f')).toEqual([5, 4, 3, 5]);
    expect(frets('G', 'd')).toEqual([9, 7, 8, 9]);
    expect(frets('C', 'd')).toEqual([2, 0, 1, 2]);
    expect(frets('D', 'd')).toEqual([4, 2, 3, 4]);
    expect(frets('F', 'f')).toEqual([3, 2, 1, 3]);
  });
});
