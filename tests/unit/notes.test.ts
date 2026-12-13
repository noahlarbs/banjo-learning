import { describe, expect, it } from 'vitest';
import { ALL_NAMES, isNote, nameOf, namesOf, otherName } from '../../src/lib/music/notes';
import { positions } from '../../src/lib/music/neck';
import { pitchAt } from '../../src/lib/music/tuning';

describe('note names', () => {
  it('names the open strings, 5 to 1', () => {
    expect(([5, 4, 3, 2, 1] as const).map((s) => nameOf(pitchAt(s, 0)))).toEqual([
      'G',
      'D',
      'G',
      'B',
      'D',
    ]);
  });

  it('goes up one half step for each fret, and repeats after 12', () => {
    const fourth = Array.from({ length: 13 }, (_, fret) => nameOf(pitchAt(4, fret)));
    expect(fourth).toEqual(['D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B', 'C', 'C#', 'D']);
    expect(pitchAt(4, 12) - pitchAt(4, 0)).toBe(12);
  });

  it('has no sharp between B and C, or E and F', () => {
    expect(nameOf(pitchAt(2, 1))).toBe('C');
    expect(nameOf(pitchAt(4, 3))).toBe('F');
  });

  it('gives both names for a sharp or flat', () => {
    expect(namesOf(pitchAt(1, 4))).toBe('F# or Gb');
    expect(namesOf(pitchAt(3, 0))).toBe('G');
    expect(otherName('F#')).toBe('Gb');
    expect(otherName('Bb')).toBe('A#');
    expect(otherName('G')).toBeUndefined();
  });

  it('matches a name to a pitch in any octave and spelling', () => {
    expect(isNote('Gb', pitchAt(1, 4))).toBe(true);
    expect(isNote('F#', pitchAt(1, 16))).toBe(true);
    expect(isNote('G', pitchAt(5, 0))).toBe(true);
    expect(isNote('G', pitchAt(1, 4))).toBe(false);
  });

  it('can find every drill name on one string, and in the first 5 frets', () => {
    const onFourth = positions(12).filter((p) => p.string === 4);
    const low = positions(5).filter((p) => p.string !== 5);
    for (const name of ALL_NAMES) {
      expect(onFourth.some((p) => isNote(name, pitchAt(p.string, p.fret)))).toBe(true);
      expect(low.some((p) => isNote(name, pitchAt(p.string, p.fret)))).toBe(true);
    }
    expect(ALL_NAMES).toHaveLength(17);
  });
});
