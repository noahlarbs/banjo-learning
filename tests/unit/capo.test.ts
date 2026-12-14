import { describe, expect, it } from 'vitest';
import { capoOptions } from '../../src/lib/capo';
import { KEYS } from '../../src/lib/music/keys';

describe('capoOptions', () => {
  it('uses G shapes with capo 2 for A, and capo 4 for B', () => {
    expect(capoOptions('A')[0]).toEqual({ shapes: 'G', capo: 2, fifth: 7 });
    expect(capoOptions('B')).toEqual([{ shapes: 'G', capo: 4, fifth: 9 }]);
  });

  it('needs no capo in G, C, or D', () => {
    expect(capoOptions('G')[0]).toEqual({ shapes: 'G', capo: 0, fifth: 5 });
    expect(capoOptions('C')[0]).toEqual({ shapes: 'C', capo: 0, fifth: 5 });
    // In D shapes, the 5th string goes up to A.
    expect(capoOptions('D')[0]).toEqual({ shapes: 'D', capo: 0, fifth: 7 });
  });

  it('offers D or C shapes for E', () => {
    expect(capoOptions('E')).toEqual([
      { shapes: 'D', capo: 2, fifth: 9 },
      { shapes: 'C', capo: 4, fifth: 9 },
    ]);
  });

  it('always has a way to play, with the capo at fret 7 or lower', () => {
    for (const key of KEYS) {
      const options = capoOptions(key);
      expect(options.length).toBeGreaterThan(0);
      expect(options.every((o) => o.capo <= 7)).toBe(true);
    }
  });
});
