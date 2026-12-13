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
