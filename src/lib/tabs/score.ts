import { Settings, importer, type model } from '@coderline/alphatab';
import type { Tab } from './schema';

const HEADER = '\\tuning (D4 B3 G3 D3 G4) \\instrument banjo';

/** Reads a tab's alphaTex into an alphaTab score. Throws if the alphaTex is wrong. */
export function readScore(tab: Pick<Tab, 'tex' | 'tempo'>): model.Score {
  const reader = new importer.AlphaTexImporter();
  reader.initFromString(`${HEADER} \\tempo ${tab.tempo}\n.\n${tab.tex}`, new Settings());
  return reader.readScore();
}

export const bars = (score: model.Score): model.Bar[] => score.tracks[0]!.staves[0]!.bars;

export const notes = (score: model.Score): model.Note[] =>
  bars(score).flatMap((bar) => bar.voices.flatMap((v) => v.beats.flatMap((beat) => beat.notes)));

/** The banjo string of a note. alphaTab counts from the 5th string, so this turns it around. */
export const banjoString = (note: model.Note) => (6 - note.string) as 1 | 2 | 3 | 4 | 5;
