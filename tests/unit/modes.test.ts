import { describe, expect, it } from 'vitest';
import { degreesToAsk } from '../../src/lib/drills';
import type { Key } from '../../src/lib/music/keys';
import { MODES, parentScale, scaleLabel, scaleTones } from '../../src/lib/music/theory';

const degrees = (mode: (typeof MODES)[number]) => scaleTones('C', mode).map((t) => t.degree);

describe('the seven modes', () => {
  it('each change the major scale in their own way', () => {
    expect(degrees('ionian')).toEqual(['1', '2', '3', '4', '5', '6', '7']);
    expect(degrees('dorian')).toEqual(['1', '2', 'b3', '4', '5', '6', 'b7']);
    expect(degrees('phrygian')).toEqual(['1', 'b2', 'b3', '4', '5', 'b6', 'b7']);
    expect(degrees('lydian')).toEqual(['1', '2', '3', '#4', '5', '6', '7']);
    expect(degrees('mixolydian')).toEqual(['1', '2', '3', '4', '5', '6', 'b7']);
    expect(degrees('aeolian')).toEqual(['1', '2', 'b3', '4', '5', 'b6', 'b7']);
    expect(degrees('locrian')).toEqual(['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7']);
  });

  it('all use the notes of G major, started on each of its degrees', () => {
    const gMajor = scaleTones('G', 'major').map((t) => t.note);
    MODES.forEach((mode, i) => {
      const root = gMajor[i] as Key;
      const notes = scaleTones(root, mode).map((t) => t.note);
      expect([...notes].sort()).toEqual([...gMajor].sort());
      expect(notes[0]).toBe(root);
    });
  });

  it('are named for readers, and are their own full scale', () => {
    expect(scaleLabel('mixolydian')).toBe('Mixolydian');
    expect(scaleLabel('minor pentatonic')).toBe('minor pentatonic');
    expect(parentScale('dorian')).toBe('dorian');
    expect(parentScale('major pentatonic')).toBe('major');
    expect(degreesToAsk('mixolydian')).toEqual(['1', '2', '3', '4', '5', '6', 'b7']);
  });
});
