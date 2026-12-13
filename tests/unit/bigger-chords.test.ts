import { describe, expect, it } from 'vitest';
import { KEYS } from '../../src/lib/music/keys';
import {
  CHORD_KINDS,
  chordName,
  chordTones,
  triad,
  type ChordKind,
} from '../../src/lib/music/theory';

const degrees = (kind: ChordKind) => chordTones('C', kind).map((t) => t.degree);

describe('bigger chords', () => {
  it('adds the right degree to each chord', () => {
    expect(degrees('7')).toEqual(['1', '3', '5', 'b7']);
    expect(degrees('maj7')).toEqual(['1', '3', '5', '7']);
    expect(degrees('m7')).toEqual(['1', 'b3', '5', 'b7']);
    expect(degrees('6')).toEqual(['1', '3', '5', '6']);
    expect(degrees('add9')).toEqual(['1', '3', '5', '9']);
    expect(degrees('9')).toEqual(['1', '3', '5', 'b7', '9']);
    expect(degrees('sus2')).toEqual(['1', '2', '5']);
    expect(degrees('sus4')).toEqual(['1', '4', '5']);
  });

  it('spells common banjo chords', () => {
    expect(chordTones('D', '7').map((t) => t.note)).toEqual(['D', 'F#', 'A', 'C']);
    expect(chordTones('G', '6').map((t) => t.note)).toEqual(['G', 'B', 'D', 'E']);
    expect(chordName('G', 'sus4')).toBe('Gsus4');
    expect(chordName('C', 'major')).toBe('C major');
  });

  it.each(KEYS)('builds every kind on %s, and triads match', (root) => {
    for (const kind of Object.keys(CHORD_KINDS) as ChordKind[]) {
      expect(chordTones(root, kind).length).toBeGreaterThanOrEqual(3);
    }
    expect(chordTones(root, 'minor')).toEqual(triad(root, 'minor'));
  });
});
