import { describe, expect, it } from 'vitest';
import { positions } from '../../src/lib/music/neck';
import { direction, PHRASES, type PhraseName } from '../../src/lib/music/phrases';
import { isChordNote } from '../../src/lib/tabs/melody';
import { pitchAt } from '../../src/lib/music/tuning';

const G_MAJOR = [0, 2, 4, 5, 7, 9, 11].map((c) => (c + 7) % 12);

describe.each(Object.keys(PHRASES) as PhraseName[])('the phrase %s', (name) => {
  const phrase = PHRASES[name];

  it('has a length for every note, and stays in G major', () => {
    expect(phrase.beats).toHaveLength(phrase.notes.length);
    for (const note of phrase.notes) expect(G_MAJOR).toContain(note % 12);
  });

  it('can be played near the nut, frets 0 to 7', () => {
    const near = positions(7).map((p) => pitchAt(p.string, p.fret));
    for (const note of phrase.notes) expect(near).toContain(note);
  });
});

describe('melody helpers', () => {
  it('says which way the next note goes', () => {
    expect(direction(55, 57)).toBe('higher');
    expect(direction(57, 55)).toBe('lower');
    expect(direction(55, 55)).toBe('same');
  });

  it('knows chord notes from passing notes', () => {
    // B (open 2nd string) is in G. E (1st string, fret 2) is not.
    expect(isChordNote('G', 2, 0)).toBe(true);
    expect(isChordNote('G', 1, 2)).toBe(false);
    expect(isChordNote('D', 3, 2)).toBe(true);
    expect(() => isChordNote('Xyz', 3, 0)).toThrow();
  });
});
