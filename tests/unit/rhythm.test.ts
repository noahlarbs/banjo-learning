import { describe, expect, it } from 'vitest';
import { beatLength, judge, nearestBeat, summary } from '../../src/lib/rhythm';

describe('tap timing', () => {
  it('finds the nearest beat, early or late', () => {
    const beat = beatLength(120);
    expect(beat).toBe(0.5);
    expect(nearestBeat(10 + 1.04, 10, beat)).toEqual({ beat: 2, offset: expect.closeTo(0.04) });
    expect(nearestBeat(10 + 1.4, 10, beat)).toEqual({ beat: 3, offset: expect.closeTo(-0.1) });
  });

  it('never finds a beat before the first', () => {
    expect(nearestBeat(9.9, 10, 0.5).beat).toBe(0);
  });

  it('says how close a tap was', () => {
    expect(judge(0.03)).toBe('On the beat (30 ms off)');
    expect(judge(-0.1)).toBe('Early by 100 ms');
    expect(judge(0.2)).toBe('Late by 200 ms');
  });

  it('counts the taps on the beat', () => {
    expect(summary([])).toBe('No taps yet.');
    expect(
      summary([
        { beat: 4, offset: 0.01 },
        { beat: 5, offset: -0.2 },
      ]),
    ).toBe('1 of 2 taps on the beat.');
  });
});
