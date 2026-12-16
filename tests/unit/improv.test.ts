import { describe, expect, it } from 'vitest';
import { scoreBars, soloTones } from '../../src/lib/music/improv';
import { pitchAt } from '../../src/lib/music/tuning';

const show = (tones: { note: string; degree: string }[]) =>
  tones.map((t) => `${t.note}:${t.degree}`);

describe('soloTones', () => {
  it('gives the chord notes, counted from the chord root', () => {
    expect(show(soloTones('chord notes', 'C', 'G'))).toEqual(['C:1', 'E:3', 'G:5']);
    expect(show(soloTones('chord notes', 'Em', 'G'))).toEqual(['E:1', 'G:b3', 'B:5']);
  });

  it('adds the 6 of the chord', () => {
    expect(show(soloTones('chord notes and the 6', 'D', 'G'))).toEqual([
      'D:1',
      'F#:3',
      'A:5',
      'B:6',
    ]);
  });

  it('uses the major pentatonic for a major chord and the minor one for a minor chord', () => {
    expect(soloTones('pentatonic', 'C', 'G').map((t) => t.note)).toEqual(['C', 'D', 'E', 'G', 'A']);
    expect(soloTones('pentatonic', 'Em', 'G').map((t) => t.note)).toEqual([
      'E',
      'G',
      'A',
      'B',
      'D',
    ]);
  });

  it('takes the blues notes from the key, whatever the chord', () => {
    const blues = show(soloTones('blues', 'D', 'G'));
    expect(blues).toEqual(['G:1', 'A:2', 'Bb:b3', 'B:3', 'D:5', 'E:6', 'F:b7']);
    expect(soloTones('blues', 'C', 'G')).toEqual(soloTones('blues', 'D', 'G'));
  });
});

describe('scoreBars', () => {
  const chart = ['G', 'C', 'D'];

  it('marks a bar right only when every tap is a chord note', () => {
    const taps = [
      { bar: 0, midi: pitchAt(3, 0) }, // G over G
      { bar: 0, midi: pitchAt(2, 0) }, // B over G
      { bar: 1, midi: pitchAt(2, 1) }, // C over C
      { bar: 1, midi: pitchAt(3, 2) }, // A over C: a miss
    ];
    expect(scoreBars(chart, taps)).toEqual(['right', 'wrong', 'none']);
  });

  it('knows F# is in D but not in G', () => {
    const fSharp = pitchAt(1, 4);
    expect(
      scoreBars(
        ['G', 'D'],
        [
          { bar: 0, midi: fSharp },
          { bar: 1, midi: fSharp },
        ],
      ),
    ).toEqual(['wrong', 'right']);
  });
});
