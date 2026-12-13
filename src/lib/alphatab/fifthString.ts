import { model } from '@coderline/alphatab';

/** The 5th string starts at this fret. */
const FIFTH_STRING_NUT = 5;

let patched = false;

/**
 * alphaTab thinks the 5th string starts at the main nut, so it plays fretted 5th string notes
 * 5 semitones too high. This lowers the string's tuning for those notes only.
 * The open 5th string is written 0 and needs no change, with or without a capo.
 */
export function fixFifthString(): void {
  if (patched) return;
  patched = true;

  const proto = model.Note.prototype;
  const original = Object.getOwnPropertyDescriptor(proto, 'stringTuning')?.get;
  if (!original) throw new Error('alphaTab changed: Note.stringTuning is gone');

  Object.defineProperty(proto, 'stringTuning', {
    configurable: true,
    get(this: model.Note): number {
      const value: number = original.call(this);
      const tuning = this.beat.voice.bar.staff.tuning;
      // A banjo tuning has five strings, and the last one is higher than the one next to it.
      const isBanjo = tuning.length === 5 && tuning[4]! > tuning[3]!;
      // In alphaTab, string 1 of a note is the last entry of the tuning.
      const fretted = this.string === 1 && this.fret >= FIFTH_STRING_NUT;
      return isBanjo && fretted ? value - FIFTH_STRING_NUT : value;
    },
  });
}
