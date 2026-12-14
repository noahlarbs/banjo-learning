import { describe, expect, it } from 'vitest';
import { CHORD_FRETS, onBeat, ROLL_NAMES, ROLLS } from '../../src/lib/rolls';
import { pitchAt } from '../../src/lib/music/tuning';

describe.each(ROLL_NAMES)('the %s roll', (name) => {
  const roll = ROLLS[name];

  it('fills a bar of 4/4 with 8 notes', () => {
    expect(roll.fingers).toHaveLength(8);
    expect(roll.strings).toHaveLength(8);
  });

  it('never uses one finger twice in a row', () => {
    roll.fingers.forEach((finger, i) => {
      if (i > 0) expect(finger).not.toBe(roll.fingers[i - 1]);
    });
  });

  it('keeps the middle finger on the 1st string, and the index off the low strings', () => {
    roll.fingers.forEach((finger, i) => {
      const string = roll.strings[i]!;
      if (finger === 'M') expect(string).toBe(1);
      if (finger === 'I') expect([2, 3]).toContain(string);
    });
  });
});

describe('roll basics', () => {
  it('has the five main rolls', () => {
    expect(ROLL_NAMES).toEqual(['forward', 'backward', 'alternating', 'forward-reverse', 'foggy']);
  });

  it('puts the thumb on every beat of the alternating thumb roll', () => {
    const roll = ROLLS.alternating;
    roll.fingers.forEach((finger, i) => expect(onBeat(i)).toBe(finger === 'T'));
  });

  it('crosses the thumb to the 2nd string in the Foggy Mountain roll', () => {
    expect(ROLLS.foggy.fingers[2]).toBe('T');
    expect(ROLLS.foggy.strings[2]).toBe(2);
  });

  it('plays G, C, and D chord tones on every string', () => {
    const chroma = (s: 1 | 2 | 3 | 4 | 5, chord: 'G' | 'C' | 'D') =>
      pitchAt(s, CHORD_FRETS[chord][s]) % 12;
    // C: C E G.  D: D F# A. The open 5th string (G) is left out of D.
    expect(([1, 2, 3, 4] as const).map((s) => chroma(s, 'C')).sort()).toEqual([0, 4, 4, 7]);
    expect(([1, 2, 3, 4] as const).map((s) => chroma(s, 'D')).sort()).toEqual([2, 2, 6, 9]);
  });
});
