import { describe, expect, it } from 'vitest';
import { barAt, changes, makeProgression, voiceChord } from '../../src/lib/changes';

/** A repeatable stand-in for Math.random. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

describe('chord charts', () => {
  it('starts and ends at home, changes at least twice, and uses only the pool', () => {
    for (let seed = 1; seed < 50; seed++) {
      const chart = makeProgression(['G', 'C', 'D'], 8, seeded(seed));
      expect(chart).toHaveLength(8);
      expect(chart[0]).toBe('G');
      expect(chart[7]).toBe('G');
      expect(changes(chart)).toBeGreaterThanOrEqual(2);
      expect(chart.every((c) => ['G', 'C', 'D'].includes(c))).toBe(true);
    }
  });

  it('counts changes', () => {
    expect(changes(['G', 'G', 'C', 'G'])).toBe(2);
  });
});

describe('voiceChord', () => {
  it('stacks the chord up from its root', () => {
    expect(voiceChord('G', 48)).toEqual([55, 59, 62, 67]);
    expect(voiceChord('Em', 48)).toEqual([52, 55, 59, 64]);
    expect(voiceChord('F', 48)).toEqual([53, 57, 60, 65]);
  });
});

describe('barAt', () => {
  it('finds the bar for a time', () => {
    expect(barAt(9, 10, 2)).toBeUndefined();
    expect(barAt(10, 10, 2)).toBe(0);
    expect(barAt(13.9, 10, 2)).toBe(1);
  });
});
