/** Timing math for the Tap the beat drill. Times are in seconds. */

/** How close a tap must be to count as on the beat. */
export const ON_BEAT = 0.06;

export interface Tap {
  /** Which beat it was nearest, from 0. */
  beat: number;
  /** Seconds after the beat. Below 0 means early. */
  offset: number;
}

/** Finds the beat nearest a tap. Beat 0 sounds at `start`. */
export function nearestBeat(time: number, start: number, secondsPerBeat: number): Tap {
  const beat = Math.max(0, Math.round((time - start) / secondsPerBeat));
  return { beat, offset: time - (start + beat * secondsPerBeat) };
}

/** The counts you chop on when you vamp: 2 and 4 in 4/4, or 2 and 3 in 3/4. */
export const chopCounts = (perBar: 3 | 4): number[] => (perBar === 4 ? [2, 4] : [2, 3]);

/** Finds the nearest beat whose count, from 1, is in `counts`. */
export function nearestCount(
  time: number,
  start: number,
  secondsPerBeat: number,
  perBar: number,
  counts: number[],
): Tap {
  const middle = nearestBeat(time, start, secondsPerBeat).beat;
  let best: Tap | undefined;
  for (let beat = Math.max(0, middle - perBar); beat <= middle + perBar; beat++) {
    if (!counts.includes((beat % perBar) + 1)) continue;
    const offset = time - (start + beat * secondsPerBeat);
    if (!best || Math.abs(offset) < Math.abs(best.offset)) best = { beat, offset };
  }
  return best!;
}

/**
 * Finds the nearest pickup: the "and" after the last beat of a bar, half a beat before the next
 * bar starts. `beat` in the result is the bar the pickup sits in, from 0.
 */
export function nearestPickup(
  time: number,
  start: number,
  secondsPerBeat: number,
  perBar: number,
): Tap {
  const at = (bar: number) => start + (bar * perBar + perBar - 0.5) * secondsPerBeat;
  const bar = Math.max(0, Math.round((time - at(0)) / (perBar * secondsPerBeat)));
  return { beat: bar, offset: time - at(bar) };
}

/** Plain words for one tap. */
export function judge(offset: number): string {
  const ms = Math.round(Math.abs(offset) * 1000);
  if (Math.abs(offset) <= ON_BEAT) return `On the beat (${ms} ms off)`;
  return `${offset < 0 ? 'Early' : 'Late'} by ${ms} ms`;
}

/** How many taps were on the beat, in plain words. */
export function summary(taps: Tap[]): string {
  if (taps.length === 0) return 'No taps yet.';
  const on = taps.filter((t) => Math.abs(t.offset) <= ON_BEAT).length;
  return `${on} of ${taps.length} ${taps.length === 1 ? 'tap' : 'taps'} on the beat.`;
}

/** Seconds per beat at a tempo in beats a minute. */
export const beatLength = (tempo: number): number => 60 / tempo;
