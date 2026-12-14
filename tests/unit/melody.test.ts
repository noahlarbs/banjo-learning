import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { checkTab } from '../../src/lib/tabs/check';
import { layerTex, melodyBars, tokens } from '../../src/lib/tabs/melody';
import { tabSchema } from '../../src/lib/tabs/schema';

const tex = '\\ac :8 0.3{ac} 0.1 | 0.2{ac} 0.5 2.3{sl} 4.3{ac} (0.5 0.1{ac}) :4 (0.3 0.2)';

describe('tokens', () => {
  it('keeps chords and effects together', () => {
    expect(tokens(tex)).toEqual([
      '\\ac',
      ':8',
      '0.3{ac}',
      '0.1',
      '|',
      '0.2{ac}',
      '0.5',
      '2.3{sl}',
      '4.3{ac}',
      '(0.5 0.1{ac})',
      ':4',
      '(0.3 0.2)',
    ]);
  });
});

describe('layerTex', () => {
  it('keeps only the melody, with rests in the gaps', () => {
    expect(layerTex(tex, 'melody')).toBe('\\ac :8 0.3{ac} r | 0.2{ac} r r 4.3{ac} (0.1{ac}) :4 r');
  });

  it('keeps only the roll', () => {
    expect(layerTex(tex, 'roll')).toBe('\\ac :8 r 0.1 | r 0.5 2.3{sl} r (0.5) :4 (0.3 0.2)');
  });

  it('leaves the time signature alone', () => {
    expect(layerTex('\\ts 3 4 :8 0.3{ac} 0.2', 'roll')).toBe('\\ts 3 4 :8 r 0.2');
  });

  it('changes nothing for the whole tab', () => {
    expect(layerTex(tex, 'all')).toBe(tex);
  });
});

describe('melodyBars', () => {
  it('lists each beat and its melody notes, bar by bar', () => {
    const bars = melodyBars(tex);
    expect(bars).toHaveLength(2);
    expect(bars[0]).toEqual([
      [{ string: 3, fret: 0, melody: true }],
      [{ string: 1, fret: 0, melody: false }],
    ]);
    expect(bars[1]![4]).toEqual([
      { string: 5, fret: 0, melody: false },
      { string: 1, fret: 0, melody: true },
    ]);
  });
});

const folder = new URL('../../src/content/tabs/', import.meta.url);
const melodyTabs = readdirSync(folder)
  .map((file) => ({
    file,
    tab: tabSchema.parse(parse(readFileSync(new URL(file, folder), 'utf8'))),
  }))
  .filter(({ tab }) => tab.melody);

describe.each(melodyTabs)('melody tab $file', ({ tab }) => {
  it('has melody notes, and both layers still pass the tab checks', () => {
    expect(tab.tex).toContain('{ac}');
    for (const layer of ['melody', 'roll'] as const) {
      expect(checkTab({ ...tab, tex: layerTex(tab.tex, layer) })).toEqual([]);
    }
  });
});
