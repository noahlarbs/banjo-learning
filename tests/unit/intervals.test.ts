import { describe, expect, it } from 'vitest';
import {
  distance,
  intervalName,
  placesAbove,
  STEPS,
  stepsUpFrom,
} from '../../src/lib/music/intervals';

describe('intervals', () => {
  it('names every size up to an octave', () => {
    expect(STEPS).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(intervalName(3)).toBe('minor 3rd');
    expect(intervalName(4)).toBe('major 3rd');
    expect(intervalName(7)).toBe('perfect 5th');
    expect(intervalName(12)).toBe('octave');
    expect(intervalName(16)).toBe('major 3rd, plus an octave');
    expect(intervalName(0)).toBe('the same note');
  });

  it('counts half steps across open strings', () => {
    const open = (string: 1 | 2 | 3 | 4 | 5) => ({ string, fret: 0 });
    expect(distance(open(4), open(3))).toBe(5);
    expect(distance(open(3), open(2))).toBe(4);
    expect(distance(open(2), open(1))).toBe(3);
    expect(distance(open(3), open(5))).toBe(12);
    expect(distance(open(2), open(3))).toBe(-4);
  });

  it('counts up from a note name to a pitch in any octave', () => {
    const b3 = 59;
    expect(stepsUpFrom('G', b3)).toBe(4);
    expect(stepsUpFrom('G', b3 + 24)).toBe(4);
    expect(stepsUpFrom('Bb', 62)).toBe(4);
    expect(stepsUpFrom('D', 55)).toBe(5);
    expect(stepsUpFrom('G', 55)).toBe(0);
  });

  it('finds the places a major 3rd above open G', () => {
    expect(placesAbove({ string: 3, fret: 0 }, 4, 12)).toEqual([
      { string: 2, fret: 0 },
      { string: 3, fret: 4 },
      { string: 4, fret: 9 },
    ]);
  });
});
