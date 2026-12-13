import { Note } from 'tonal';
import { describe, expect, it } from 'vitest';
import { pitchAt } from '../../src/lib/music/tuning';

const name = (midi: number) => Note.fromMidi(midi);

describe('pitchAt', () => {
  it('knows the open strings', () => {
    expect(([5, 4, 3, 2, 1] as const).map((s) => name(pitchAt(s, 0)))).toEqual([
      'G4',
      'D3',
      'G3',
      'B3',
      'D4',
    ]);
  });

  it('counts 5th string frets from the main nut', () => {
    expect(name(pitchAt(5, 7))).toBe('A4');
    expect(pitchAt(5, 7)).toBe(pitchAt(1, 7));
  });

  it('rejects frets that do not exist', () => {
    expect(() => pitchAt(5, 3)).toThrow();
    expect(() => pitchAt(1, -1)).toThrow();
  });
});
