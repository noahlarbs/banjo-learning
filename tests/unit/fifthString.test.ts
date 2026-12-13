import { Settings, importer, midi, model } from '@coderline/alphatab';
import { describe, expect, it } from 'vitest';
import { fixFifthString } from '../../src/lib/alphatab/fifthString';
import { pitchAt, type StringNumber } from '../../src/lib/music/tuning';

fixFifthString();

/** The notes alphaTab would play for some alphaTex, as MIDI numbers in order. */
function played(notes: string, header = '\\tuning (D4 B3 G3 D3 G4)'): number[] {
  const settings = new Settings();
  const reader = new importer.AlphaTexImporter();
  reader.initFromString(`${header}\n.\n${notes}`, settings);
  const file = new midi.MidiFile();
  const handler = new midi.AlphaSynthMidiFileHandler(file);
  new midi.MidiFileGenerator(reader.readScore(), settings, handler).generate();
  return file.events.flatMap((e) => (e instanceof midi.NoteOnEvent ? [e.noteKey] : []));
}

/** alphaTab plays each note on more than one channel, so compare without repeats in a row. */
const unique = (keys: number[]) => keys.filter((k, i) => k !== keys[i - 1]);

describe('fixFifthString', () => {
  it('agrees with pitchAt on every string', () => {
    const positions: [StringNumber, number][] = [
      [5, 0],
      [5, 7],
      [5, 9],
      [4, 2],
      [3, 0],
      [2, 1],
      [1, 7],
    ];
    const tex = positions.map(([string, fret]) => `${fret}.${string}`).join(' ');
    expect(unique(played(tex))).toEqual(positions.map(([s, f]) => pitchAt(s, f)));
  });

  it('works with a capo, where the open 5th string is still 0', () => {
    expect(unique(played('0.5 0.1', '\\tuning (D4 B3 G3 D3 G4) \\capo 2'))).toEqual([69, 64]);
  });

  it('leaves six string instruments alone', () => {
    expect(unique(played('7.6', '\\tuning (E4 B3 G3 D3 A2 E2)'))).toEqual([47]);
  });

  it('still finds the alphaTab value it patches', () => {
    expect(
      Object.getOwnPropertyDescriptor(model.Note.prototype, 'stringTuning')?.get,
    ).toBeDefined();
  });
});
