import { Chord, Note } from 'tonal';

/**
 * A random chord chart, one chord per bar. It starts and ends on the first chord, the home chord,
 * and changes chord at least twice.
 */
export function makeProgression(pool: string[], bars: number, random = Math.random): string[] {
  const home = pool[0]!;
  for (let attempt = 0; attempt < 100; attempt++) {
    const chart = [home];
    for (let bar = 1; bar < bars - 1; bar++) {
      const stay = random() < 0.4;
      chart.push(stay ? chart[bar - 1]! : pool[Math.floor(random() * pool.length)]!);
    }
    chart.push(home);
    if (changes(chart) >= 2) return chart;
  }
  // Very unlikely. A plain 1 to 4 to 5 chart.
  return Array.from(
    { length: bars },
    (_, i) => pool[Math.min(Math.floor((i * 3) / bars), pool.length - 1)]!,
  );
}

/** How many times the chord changes from one bar to the next. */
export const changes = (chart: string[]): number =>
  chart.filter((chord, i) => i > 0 && chord !== chart[i - 1]).length;

/** MIDI notes to strum for a chord, root at the bottom, rising: root, 3rd, 5th, root. */
export function voiceChord(name: string, low = 48): number[] {
  const chromas = Chord.get(name).notes.map((n) => Note.chroma(n)!);
  if (chromas.length === 0) throw new RangeError(`Unknown chord: ${name}`);
  const bass = low + ((chromas[0]! - (low % 12) + 12) % 12);
  const above = (c: number) => bass + ((c - (bass % 12) + 12) % 12);
  return [bass, ...chromas.slice(1).map(above), bass + 12];
}

/** Which bar a time falls in, from 0. Bars start at `start`. Undefined before the first bar. */
export function barAt(time: number, start: number, barLength: number): number | undefined {
  if (time < start) return undefined;
  return Math.floor((time - start) / barLength);
}
