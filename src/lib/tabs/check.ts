import { Chord, Note, Scale } from 'tonal';
import { pitchAt } from '../music/tuning';
import { banjoString, bars, notes, readScore } from './score';
import type { Tab } from './schema';

const HIGHEST_FRET = 22;

/** Problems a computer can find in a tab. It cannot tell whether a tab feels good to play. */
export function checkTab(tab: Tab): string[] {
  if (tab.tex.includes('\\tuning')) return ['Leave \\tuning out of tex. It is added for you.'];

  let score;
  try {
    score = readScore(tab);
  } catch (error) {
    return [`The tex cannot be read: ${(error as Error).message}`];
  }

  const problems: string[] = [];
  for (const [i, bar] of bars(score).entries()) {
    if (bar.masterBar.isAnacrusis) continue;
    const length = bar.voices[0]!.beats.reduce((sum, beat) => sum + beat.playbackDuration, 0);
    if (length !== bar.masterBar.calculateDuration()) {
      problems.push(
        `Bar ${i + 1} is too ${length < bar.masterBar.calculateDuration() ? 'short' : 'long'}.`,
      );
    }
  }

  const scale = tab.scale ? Scale.get(tab.scale).notes.map((n) => Note.chroma(n)) : undefined;
  if (scale?.length === 0) problems.push(`Unknown scale: ${tab.scale}`);

  for (const note of notes(score)) {
    const string = banjoString(note);
    const where = `String ${string}, fret ${note.fret}`;
    let pitch: number;
    try {
      if (note.fret > HIGHEST_FRET) throw new RangeError('too high');
      pitch = pitchAt(string, note.fret);
    } catch {
      problems.push(`${where} does not exist.`);
      continue;
    }
    if (scale?.length && !scale.includes(pitch % 12)) {
      problems.push(
        `${where} is ${Note.pitchClass(Note.fromMidi(pitch))}, which is not in ${tab.scale}.`,
      );
    }
    if (tab.moves === 'shift' && note.fret === 0) {
      problems.push(`${where} is open, so this tab cannot use moves: shift.`);
    }
  }
  if (tab.chords) problems.push(...checkChords(tab.chords, bars(score)));
  if (tab.chart) {
    if (!tab.melody) problems.push('A chart is only for melody tabs.');
    if (tab.chart.length !== bars(score).length) {
      problems.push(`There are ${tab.chart.length} chart chords for ${bars(score).length} bars.`);
    }
    for (const name of tab.chart) {
      if (Chord.get(name).empty) problems.push(`Unknown chord: ${name}`);
    }
  }
  return problems;
}

function checkChords(names: string[], all: ReturnType<typeof bars>): string[] {
  if (names.length !== all.length) {
    return [`There are ${names.length} chords for ${all.length} bars.`];
  }
  return all.flatMap((bar, i) => {
    const chord = Chord.get(names[i]!);
    if (chord.empty) return [`Unknown chord: ${names[i]}`];
    const tones = chord.notes.map((n) => Note.chroma(n));
    const wrong = bar.voices[0]!.beats.flatMap((beat) => beat.notes).filter((note) => {
      try {
        return !tones.includes(pitchAt(banjoString(note), note.fret) % 12);
      } catch {
        return false; // A fret that does not exist is reported above.
      }
    });
    return wrong.map(
      (note) =>
        `Bar ${i + 1}: string ${banjoString(note)}, fret ${note.fret} is not in the ${names[i]} chord.`,
    );
  });
}
