import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { checkTab } from '../../src/lib/tabs/check';
import { planMove } from '../../src/lib/tabs/move';
import { tabSchema, type Tab } from '../../src/lib/tabs/schema';

const folder = new URL('../../src/content/tabs/', import.meta.url);

describe.each(readdirSync(folder))('%s', (file) => {
  it('passes the tab checks', () => {
    const tab = tabSchema.parse(parse(readFileSync(new URL(file, folder), 'utf8')));
    expect(checkTab(tab)).toEqual([]);
  });
});

const scale: Tab = {
  title: 'Test',
  topic: 'test',
  order: 1,
  kind: 'scale',
  key: 'G',
  moves: 'capo',
  scale: 'G major pentatonic',
  tempo: 80,
  playtested: false,
  about: '',
  tex: ':4 0.4 2.4 0.3 2.3',
};

describe('checkTab', () => {
  it('accepts a good tab', () => {
    expect(checkTab(scale)).toEqual([]);
  });

  it('finds a note outside the scale', () => {
    expect(checkTab({ ...scale, tex: ':4 0.4 1.4 0.3 2.3' })).toEqual([
      'String 4, fret 1 is Eb, which is not in G major pentatonic.',
    ]);
  });

  it('finds bars that are too short or too long', () => {
    expect(checkTab({ ...scale, tex: ':4 0.4 2.4 0.3' })).toEqual(['Bar 1 is too short.']);
    expect(checkTab({ ...scale, tex: ':4 0.4 2.4 0.3 2.3 0.2' })).toEqual(['Bar 1 is too long.']);
  });

  it('finds frets that do not exist', () => {
    expect(checkTab({ ...scale, tex: ':4 0.4 2.4 0.3 3.5' })).toEqual([
      'String 5, fret 3 does not exist.',
    ]);
  });

  it('rejects open strings in a tab that shifts', () => {
    expect(checkTab({ ...scale, moves: 'shift' })).toHaveLength(2);
  });

  it('finds a note outside the chord of its bar', () => {
    const backup = { ...scale, scale: undefined, chords: ['G'], tex: ':4 0.3 0.2 1.2 0.1' };
    expect(checkTab(backup)).toEqual(['Bar 1: string 2, fret 1 is not in the G chord.']);
    expect(checkTab({ ...backup, chords: ['G', 'C'] })).toEqual(['There are 2 chords for 1 bars.']);
  });

  it('rejects tex it cannot read', () => {
    expect(checkTab({ ...scale, tex: ':4 0.9 0.4 0.4 0.4' })[0]).toMatch(/cannot be read|exist/);
  });
});

describe('planMove', () => {
  const frets = [
    { string: 1, fret: 5 },
    { string: 3, fret: 4 },
  ];

  it('uses a capo going up, with the 5th string raised too', () => {
    const move = planMove({ key: 'G', moves: 'capo' }, 'A', frets);
    expect(move).toMatchObject({ capo: 2, shift: 0 });
    expect(move.message).toContain('5th string to fret 7');
  });

  it('keeps the key when the capo would be too high', () => {
    expect(planMove({ key: 'G', moves: 'capo' }, 'F', frets)).toEqual({
      capo: 0,
      shift: 0,
      message: 'This tab stays in G.',
    });
  });

  it('shifts the shorter way that fits on the neck', () => {
    expect(planMove({ key: 'G', moves: 'shift' }, 'F', frets).shift).toBe(-2);
    expect(planMove({ key: 'G', moves: 'shift' }, 'A', frets).shift).toBe(2);
    // Down 5 would push fret 4 past the nut, so go up 7.
    expect(planMove({ key: 'G', moves: 'shift' }, 'D', frets).shift).toBe(7);
  });

  it('does nothing in the tab key', () => {
    expect(planMove({ key: 'G', moves: 'fixed' }, 'G', frets).message).toBe('');
  });
});
