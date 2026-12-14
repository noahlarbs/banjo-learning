import { describe, expect, it } from 'vitest';
import {
  beatLength,
  chopCounts,
  judge,
  nearestBeat,
  nearestCount,
  nearestPickup,
  summary,
} from '../../src/lib/rhythm';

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

  it('finds the nearest chop beat, skipping the others', () => {
    expect(chopCounts(4)).toEqual([2, 4]);
    expect(chopCounts(3)).toEqual([2, 3]);
    // Beat 4 (count 1 of bar 2) is not a chop, so a tap on it is 1 beat from a chop.
    const onOne = nearestCount(10 + 4 * 0.5, 10, 0.5, 4, [2, 4]);
    expect(Math.abs(onOne.offset)).toBeCloseTo(0.5);
    // A tap on count 2 of bar 2 is on time.
    expect(nearestCount(10 + 5 * 0.5 + 0.02, 10, 0.5, 4, [2, 4])).toEqual({
      beat: 5,
      offset: expect.closeTo(0.02),
    });
    expect(nearestCount(10 + 3 * 0.5, 10, 0.5, 3, [2, 3]).beat).toBe(2);
  });

  it('finds the pickup, half a beat before each bar', () => {
    // 4/4 at 0.5 s a beat: the first pickup is at 3.5 beats, 1.75 s after the start.
    expect(nearestPickup(10 + 1.75, 10, 0.5, 4)).toEqual({ beat: 0, offset: 0 });
    expect(nearestPickup(10 + 3.8, 10, 0.5, 4)).toEqual({ beat: 1, offset: expect.closeTo(0.05) });
    expect(nearestPickup(10 + 1.6, 10, 0.5, 4).offset).toBeCloseTo(-0.15);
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
