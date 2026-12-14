import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { melodyBars } from '../../src/lib/tabs/melody';
import { G_SCALE_WAYS, isMelodic, MELODIC_SCALES, type Way } from '../../src/lib/music/fingerings';
import { pitchAt } from '../../src/lib/music/tuning';

const pitches = (steps: { string: 1 | 2 | 3 | 4 | 5; fret: number }[]) =>
  steps.map((s) => pitchAt(s.string, s.fret));

/** G3 up to G4, in MIDI. */
const G_MAJOR = [55, 57, 59, 60, 62, 64, 66, 67];

describe.each(Object.keys(G_SCALE_WAYS) as Way[])('the G scale, %s', (way) => {
  const { steps } = G_SCALE_WAYS[way];

  it('plays G major from G3 to G4, in order', () => {
    expect(pitches(steps)).toEqual(G_MAJOR);
  });

  it('never uses one finger twice in a row', () => {
    steps.forEach((s, i) => {
      if (i > 0) expect(s.finger).not.toBe(steps[i - 1]!.finger);
    });
  });
});

describe('the three ways differ', () => {
  it('melodic never repeats a string, and the others do', () => {
    expect(isMelodic(G_SCALE_WAYS.melodic.steps)).toBe(true);
    expect(isMelodic(G_SCALE_WAYS.scruggs.steps)).toBe(false);
    expect(isMelodic(G_SCALE_WAYS.single.steps)).toBe(false);
  });

  it('single-string uses no open strings, inside a 5-fret box', () => {
    const frets = G_SCALE_WAYS.single.steps.map((s) => s.fret);
    expect(Math.min(...frets)).toBeGreaterThan(0);
    expect(Math.max(...frets) - Math.min(...frets)).toBeLessThanOrEqual(4);
  });
});

const folder = new URL('../../src/content/tabs/', import.meta.url);
const MELODIC_TABS = [
  'ways-2-melodic',
  'mel-2-g-scale',
  'mel-3-c-scale',
  'mel-4-d-scale',
  'mel-5-run-down',
  'mel-6-turn',
  'mel-7-susanna',
];

describe.each(MELODIC_TABS)('the melodic tab %s', (id) => {
  it('never puts two single notes in a row on the same string', () => {
    const tab = parse(readFileSync(new URL(`${id}.yaml`, folder), 'utf8')) as { tex: string };
    // Chords break the chain. Single notes in a row must change string.
    let last: number | undefined;
    for (const beat of melodyBars(tab.tex).flat()) {
      if (beat.length !== 1) {
        last = undefined;
        continue;
      }
      expect(beat[0]!.string).not.toBe(last);
      last = beat[0]!.string;
    }
  });
});

describe('melodic C and D scales', () => {
  it('play C major and D major, root to root, with no string twice in a row', () => {
    expect(pitches(MELODIC_SCALES.C)).toEqual([60, 62, 64, 65, 67, 69, 71, 72]);
    expect(pitches(MELODIC_SCALES.D)).toEqual([62, 64, 66, 67, 69, 71, 73, 74]);
    expect(isMelodic(MELODIC_SCALES.C)).toBe(true);
    expect(isMelodic(MELODIC_SCALES.D)).toBe(true);
  });
});
