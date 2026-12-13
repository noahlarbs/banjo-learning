import { Note } from 'tonal';
import { describe, expect, it } from 'vitest';
import { pickNext } from '../../src/lib/drills';
import { KEYS } from '../../src/lib/music/keys';
import { chordInKey } from '../../src/lib/music/theory';
import { voicing } from '../../src/lib/music/voicing';

describe('pickNext', () => {
  it('never repeats the last pick', () => {
    for (const random of [0, 0.5, 0.999]) {
      expect(pickNext([1, 4, 5], 4, () => random)).not.toBe(4);
    }
  });
});

describe.each(KEYS)('chords to hear in %s', (key) => {
  it('strums the right notes, rising from the root', () => {
    for (const number of [1, 4, 5] as const) {
      const notes = voicing(key, number);
      const tones = chordInKey(key, number).tones.map((t) => Note.chroma(t.note));
      expect(notes.map((n) => n % 12)).toEqual([...tones, tones[0]]);
      expect([...notes].sort((a, b) => a - b)).toEqual(notes);
      expect(notes[0]).toBeGreaterThanOrEqual(voicing(key, 1)[0]!);
    }
  });
});
