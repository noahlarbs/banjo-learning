import { describe, expect, it } from 'vitest';
import { bassNote, chordFrom, stepsName } from '../../src/lib/music/ear';
import { pitchAt } from '../../src/lib/music/tuning';

describe('ear drill notes', () => {
  it('builds major, minor, and 7 chords from a root', () => {
    const g = pitchAt(3, 0);
    expect(chordFrom(g, 'major')).toEqual([g, g + 4, g + 7]);
    expect(chordFrom(g, 'minor')).toEqual([g, g + 3, g + 7]);
    expect(chordFrom(g, '7')).toEqual([g, g + 4, g + 7, g + 10]);
  });

  it('names intervals the way the site does', () => {
    expect([3, 4, 5, 7, 12].map(stepsName)).toEqual([
      'minor 3rd',
      'major 3rd',
      'perfect 4th',
      'perfect 5th',
      'octave',
    ]);
  });

  it('puts the 5 of G on the open 4th string', () => {
    expect(bassNote(5)).toBe(pitchAt(4, 0));
    expect(bassNote(1)).toBe(pitchAt(3, 0) - 12);
  });
});
